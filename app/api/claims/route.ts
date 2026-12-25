import { z } from "zod";
import { eq } from "drizzle-orm";
import { apiError, apiOk, handleApiError, clientIp, rateLimit } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { businesses, claimRequests } from "@/lib/db/schema";
import { claimTxtRecord, CLAIM_TOKEN_MINUTES, issueClaimToken } from "@/lib/claim-proof";
import { createOwnershipClaim, getClaimEligibility, getClaimForUser, serializeClaim } from "@/lib/claims";
import { deliverNotification } from "@/lib/notifications";

const schema = z.object({ businessId: z.string().min(1).max(32), channel: z.enum(["EMAIL", "PHONE", "DOMAIN"]) });

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to claim this business.", 401);
    const businessId = new URL(request.url).searchParams.get("businessId") ?? "";
    if (!businessId || businessId.length > 32) return apiError("businessId is required.", 400);
    const [business] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
    if (!business) return apiError("Business not found.", 404);
    const currentClaim = await getClaimForUser(businessId, user.id);
    if (currentClaim) return apiOk({
      business: { id: business.id, slug: business.slug, name: business.name },
      claim: serializeClaim(currentClaim), emailAvailable: Boolean(business.email), phoneAvailable: Boolean(business.phone), websiteAvailable: Boolean(business.website),
    });
    const eligibility = await getClaimEligibility(businessId);
    if (eligibility.error !== undefined) return apiError(eligibility.error, eligibility.status);
    return apiOk({
      business: { id: eligibility.business.id, slug: eligibility.business.slug, name: eligibility.business.name },
      claim: null,
      emailAvailable: Boolean(eligibility.business.email), phoneAvailable: Boolean(eligibility.business.phone),
      websiteAvailable: Boolean(eligibility.business.website),
    });
  } catch (error) { return handleApiError(error); }
}

export async function POST(request: Request) {
  let claimedId: string | null = null;
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to claim this business.", 401);
    const limiter = rateLimit(`claim:${user.id}:${clientIp(request)}`, 5, 60 * 60_000);
    if (!limiter.allowed) return apiError("Too many ownership requests. Try again in one hour.", 429);
    const input = schema.parse(await request.json());
    const eligibility = await getClaimEligibility(input.businessId);
    if (eligibility.error !== undefined) return apiError(eligibility.error, eligibility.status);
    const proof = issueClaimToken();
    const result = await createOwnershipClaim({ ...input, userId: user.id, tokenHash: proof.tokenHash, tokenExpiresAt: proof.expiresAt });
    claimedId = result.id;
    let message = "One-time ownership code generated. Add the DNS record shown below, wait for propagation, then verify.";
    if (input.channel !== "DOMAIN") {
      const recipient = result.proofValue;
      const delivery = await deliverNotification({
        businessId: eligibility.business.id, userId: user.id,
        channel: input.channel === "PHONE" ? "SMS" : "EMAIL", kind: "INVITATION", recipient,
        subject: "Verify control of your TapOrScan business listing",
        body: `A TapOrScan ownership claim was requested for ${eligibility.business.name}. Use code ${proof.token} within ${CLAIM_TOKEN_MINUTES} minutes. If you did not request this, ignore this message. Never share this code.`,
      }).catch(() => null);
      const sent = Boolean(delivery?.ok);
      await db.update(claimRequests).set({ deliveryStatus: sent ? "SENT" : "FAILED" }).where(eq(claimRequests.id, result.id));
      message = sent
        ? `A one-time code was sent to the business ${input.channel === "EMAIL" ? "email address" : "phone number"} on file. Enter it below.`
        : `The code could not be delivered because ${input.channel === "EMAIL" ? "email" : "SMS"} delivery is unavailable. Contact support for a manual ownership review. Your request remains unverified.`;
      if (!sent) return apiOk({ claimId: result.id, deliveryStatus: "FAILED", message }, 201);
    }
    return apiOk({
      claimId: result.id, deliveryStatus: input.channel === "DOMAIN" ? "NOT_REQUIRED" : "SENT",
      verification: input.channel === "DOMAIN" ? { token: proof.token, txtName: `_taporscan-claim.${result.proofValue}`, txtValue: claimTxtRecord(proof.token), expiresAt: proof.expiresAt.toISOString() } : null,
      expiresAt: proof.expiresAt.toISOString(), message,
    }, 201);
  } catch (error) {
    if (claimedId && error instanceof Error) {
      // Provider or DB failures leave the record explicitly unverified; do not expose the token or bypass proof.
      return apiError(error.message.includes("demonstration") ? error.message : "The ownership request could not be completed. Please try again or contact support.", 409);
    }
    if (error instanceof Error && /(owned|managed|claim|pending|demonstration|phone|email|domain|website)/i.test(error.message)) return apiError(error.message, 409);
    return handleApiError(error);
  }
}
