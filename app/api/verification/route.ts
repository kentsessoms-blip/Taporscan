import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, verificationRecords } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { verificationSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to manage verification.", 401) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
    return { error: apiError("You do not have access to this business.", 403) };
  }
  return { user };
}

export async function GET(request: Request) {
  try {
    const businessId = new URL(request.url).searchParams.get("businessId");
    if (!businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(businessId);
    if (auth.error) return auth.error;
    const records = await db
      .select()
      .from(verificationRecords)
      .where(eq(verificationRecords.businessId, businessId))
      .orderBy(desc(verificationRecords.createdAt));
    return apiOk({ records });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { businessId?: string };
    if (!body.businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(body.businessId);
    if (auth.error) return auth.error;
    const input = verificationSchema.parse(body);
    const [record] = await db
      .insert(verificationRecords)
      .values({
        businessId: body.businessId,
        type: input.type,
        status: "PENDING",
        referenceNumber: input.referenceNumber,
        issuer: input.issuer,
        issuedAt: input.issuedAt || null,
        expiresAt: input.expiresAt || null,
        evidenceUrl: input.evidenceUrl,
        notes: input.notes,
      })
      .$returningId();
    await db.insert(auditLogs).values({
      userId: auth.user!.id,
      action: "verification.submitted",
      entity: "verification",
      entityId: record.id,
      details: { businessId: body.businessId, type: input.type },
    });
    return apiOk({ id: record.id, message: "Verification submitted. We will review it shortly." }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
