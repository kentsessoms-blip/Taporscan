import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, businessMembers, claimRequests } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { approveOwnershipClaim, rejectOwnershipClaim, serializeClaim } from "@/lib/claims";

const schema = z.object({
  action: z.enum(["approve", "reject"]),
  manual: z.boolean().default(false),
  notes: z.string().trim().max(1000).optional(),
});

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const { id } = await params;
    const [claim] = await db.select().from(claimRequests).where(eq(claimRequests.id, id)).limit(1);
    if (!claim) return apiError("Ownership request not found.", 404);
    const history = await db.select().from(auditLogs).where(eq(auditLogs.entityId, id)).orderBy(desc(auditLogs.createdAt)).limit(30);
    return apiOk({ claim: serializeClaim(claim), notes: claim.notes, history: history.map(({ userId, action, createdAt }) => ({ userId, action, createdAt })) });
  } catch (error) { return handleApiError(error); }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const input = schema.parse(await request.json());
    const { id } = await params;
    if (input.action === "reject") {
      await rejectOwnershipClaim(id, user.id, input.notes || "Ownership evidence could not be confirmed.");
      return apiOk({ message: "Ownership request rejected. The claimant can submit a new request." });
    }
    const result = await approveOwnershipClaim({ claimId: id, adminId: user.id, manual: input.manual, notes: input.notes });
    return apiOk({ ...result, message: "Ownership approved. The claimant now has owner access to this business." });
  } catch (error) {
    if (error instanceof Error) return apiError(error.message, 409);
    return handleApiError(error);
  }
}
