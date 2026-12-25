import { z } from "zod";
import { eq } from "drizzle-orm";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { claimRequests } from "@/lib/db/schema";
import { cancelOwnershipClaim, regenerateDomainClaim, serializeClaim, verifyOwnershipProof } from "@/lib/claims";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("verify"), token: z.string().trim().min(8).max(80) }),
  z.object({ action: z.literal("cancel") }),
  z.object({ action: z.literal("regenerate_domain") }),
]);

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to view this ownership request.", 401);
    const { id } = await params;
    const [claim] = await db.select().from(claimRequests).where(eq(claimRequests.id, id)).limit(1);
    if (!claim || (claim.userId !== user.id && user.role !== "ADMIN")) return apiError("Ownership request not found.", 404);
    return apiOk({ claim: serializeClaim(claim), notes: user.role === "ADMIN" ? claim.notes : undefined });
  } catch (error) { return handleApiError(error); }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to verify this ownership request.", 401);
    const limiter = rateLimit(`claim-proof:${user.id}:${clientIp(request)}`, 12, 60_000);
    if (!limiter.allowed) return apiError("Too many proof attempts. Try again in one minute.", 429);
    const { id } = await params;
    const input = schema.parse(await request.json());
    if (input.action === "cancel") {
      await cancelOwnershipClaim(id, user.id);
      return apiOk({ status: "CANCELLED", message: "Ownership request cancelled. You may start a new request." });
    }
    if (input.action === "regenerate_domain") {
      return apiOk({ verification: await regenerateDomainClaim(id, user.id), message: "New domain proof generated. Replace the old TXT value with this one." });
    }
    const result = await verifyOwnershipProof(id, user.id, input.token);
    return apiOk({ status: result.status, message: "Ownership control verified. Your request is now awaiting admin approval." });
  } catch (error) {
    if (error instanceof Error) return apiError(error.message, 422);
    return handleApiError(error);
  }
}
