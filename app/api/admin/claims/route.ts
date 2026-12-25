import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, claimRequests, users } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { effectiveClaimStatus, serializeClaim } from "@/lib/claims";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const rows = await db.select({ claim: claimRequests, business: businesses, claimant: users })
      .from(claimRequests)
      .innerJoin(businesses, eq(claimRequests.businessId, businesses.id))
      .innerJoin(users, eq(claimRequests.userId, users.id))
      .where(inArray(claimRequests.status, ["PENDING", "VERIFIED", "APPROVED", "REJECTED", "EXPIRED", "CANCELLED"]))
      .orderBy(desc(claimRequests.createdAt)).limit(150);
    return apiOk({ claims: rows.map((row) => ({
      claim: { ...serializeClaim(row.claim), status: effectiveClaimStatus(row.claim) }, notes: row.claim.notes,
      business: { id: row.business.id, slug: row.business.slug, name: row.business.name },
      claimant: { id: row.claimant.id, name: row.claimant.name, email: row.claimant.email },
    })) });
  } catch (error) { return handleApiError(error); }
}
