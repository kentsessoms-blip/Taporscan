import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, businesses, verificationRecords } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

const schema = z.object({
  action: z.enum(["approve", "reject"]),
  notes: z.string().trim().max(1000).optional(),
});

const LEVELS = ["NONE", "BASIC", "LICENSED", "INSURED", "FULL"] as const;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const { id } = await params;
    const [record] = await db.select().from(verificationRecords).where(eq(verificationRecords.id, id)).limit(1);
    if (!record) return apiError("Verification record not found.", 404);
    const input = schema.parse(await request.json());
    const approved = input.action === "approve";
    await db
      .update(verificationRecords)
      .set({ status: approved ? "VERIFIED" : "REJECTED", verifiedAt: approved ? new Date() : null, verifiedBy: user.id, notes: input.notes ?? record.notes })
      .where(eq(verificationRecords.id, id));

    if (approved) {
      const [business] = await db.select().from(businesses).where(eq(businesses.id, record.businessId)).limit(1);
      if (business) {
        const verified = await db
          .select({ type: verificationRecords.type })
          .from(verificationRecords)
          .where(and(eq(verificationRecords.businessId, business.id), eq(verificationRecords.status, "VERIFIED")));
        const hasLicense = verified.some((row) => row.type === "LICENSE");
        const hasInsurance = verified.some((row) => row.type === "INSURANCE");
        const level: (typeof LEVELS)[number] = hasLicense && hasInsurance ? "FULL" : hasInsurance ? "INSURED" : hasLicense ? "LICENSED" : "BASIC";
        await db.update(businesses).set({ verified: true, verificationLevel: level }).where(eq(businesses.id, business.id));
      }
    }

    await db.insert(auditLogs).values({ userId: user.id, action: `verification.${input.action}`, entity: "verification", entityId: id, details: { notes: input.notes ?? null, businessId: record.businessId } });
    return apiOk({ message: approved ? "Verification approved." : "Verification rejected." });
  } catch (error) {
    return handleApiError(error);
  }
}
