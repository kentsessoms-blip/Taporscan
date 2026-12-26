import { and, desc, eq, gt, inArray, lt, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { isDuplicateKeyError } from "@/lib/api";
import {
  auditLogs,
  businessMembers,
  businesses,
  claimBusinessLocks,
  claimRequests,
  verificationRecords,
} from "@/lib/db/schema";
import { claimDomain, normalizeClaimEmail, normalizeClaimPhone, type ClaimChannel } from "@/lib/claim-proof";

type ClaimRequest = typeof claimRequests.$inferSelect;

export type ClaimSummary = {
  id: string;
  businessId: string;
  channel: ClaimChannel;
  status: ClaimRequest["status"];
  deliveryStatus: ClaimRequest["deliveryStatus"];
  attempts: number;
  createdAt: string;
  tokenExpiresAt: string | null;
  proofVerifiedAt: string | null;
  reviewedAt: string | null;
};

export function serializeClaim(claim: ClaimRequest, now = new Date()): ClaimSummary {
  return {
    id: claim.id,
    businessId: claim.businessId,
    channel: claim.channel,
    status: effectiveClaimStatus(claim, now),
    deliveryStatus: claim.deliveryStatus,
    attempts: claim.attempts,
    createdAt: claim.createdAt.toISOString(),
    tokenExpiresAt: claim.tokenExpiresAt?.toISOString() ?? null,
    proofVerifiedAt: claim.proofVerifiedAt?.toISOString() ?? null,
    reviewedAt: claim.reviewedAt?.toISOString() ?? null,
  };
}

export function effectiveClaimStatus(claim: ClaimRequest, now = new Date()): ClaimRequest["status"] {
  return claim.status === "PENDING" && claim.tokenExpiresAt && claim.tokenExpiresAt <= now
    ? "EXPIRED"
    : claim.status;
}

export async function getClaimForUser(businessId: string, userId: string) {
  const [claim] = await db
    .select()
    .from(claimRequests)
    .where(and(eq(claimRequests.businessId, businessId), eq(claimRequests.userId, userId)))
    // MySQL stores createdAt to the second. Prefer the active request when
    // a cancellation and a replacement were recorded in the same second.
    .orderBy(desc(claimRequests.createdAt), desc(inArray(claimRequests.status, ["PENDING", "VERIFIED"])), desc(claimRequests.id))
    .limit(1);
  return claim ?? null;
}

export async function getClaimsForUser(userId: string) {
  return db.select().from(claimRequests).where(eq(claimRequests.userId, userId)).orderBy(desc(claimRequests.createdAt));
}

export async function getClaimEligibility(businessId: string) {
  const [business] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
  if (!business) return { error: "Business not found.", status: 404 as const };
  if (business.isDemo) {
    return { error: "This is a demonstration listing and is not available for claiming. Create your own free business profile instead.", status: 409 as const };
  }
  const [member] = await db.select({ id: businessMembers.id }).from(businessMembers).where(eq(businessMembers.businessId, businessId)).limit(1);
  if (member || business.claimedAt) return { error: "This business is already managed. Contact support if you believe this is a mistake.", status: 409 as const };
  if (business.status === "SUSPENDED") return { error: "Suspended listings cannot be claimed.", status: 409 as const };
  const [active] = await db
    .select({ id: claimRequests.id })
    .from(claimRequests)
    .where(and(
      eq(claimRequests.businessId, businessId),
      or(
        eq(claimRequests.status, "VERIFIED"),
        and(eq(claimRequests.status, "PENDING"), gt(claimRequests.tokenExpiresAt, new Date())),
      ),
    ))
    .limit(1);
  if (active) return { error: "An ownership request is already in progress. Contact support if you need help.", status: 409 as const };
  return { business };
}

export async function createOwnershipClaim(input: {
  businessId: string;
  userId: string;
  channel: ClaimChannel;
  tokenHash: string;
  tokenExpiresAt: Date;
}) {
  try {
    return await db.transaction(async (tx) => {
      const [existingBusiness] = await tx.select({ id: businesses.id }).from(businesses).where(eq(businesses.id, input.businessId)).limit(1);
      if (!existingBusiness) throw new Error("Business not found.");
      // INSERT ... ON DUPLICATE KEY UPDATE acquires the singleton row lock.
      // All racing transactions wait here before checking active claims.
      await tx.insert(claimBusinessLocks).values({ businessId: input.businessId }).onDuplicateKeyUpdate({
        set: { businessId: input.businessId },
      });
      const [business] = await tx.select().from(businesses).where(eq(businesses.id, input.businessId)).for("update").limit(1);
      if (!business) throw new Error("Business not found.");
      if (business.isDemo) throw new Error("Demonstration listings cannot be claimed.");
      if (business.claimedAt || business.status === "SUSPENDED") throw new Error("This business cannot be claimed.");
      const [member] = await tx.select({ id: businessMembers.id }).from(businessMembers).where(eq(businessMembers.businessId, business.id)).for("update").limit(1);
      if (member) throw new Error("This business is already managed.");
      await tx.update(claimRequests).set({ status: "EXPIRED", tokenHash: null }).where(and(
        eq(claimRequests.businessId, business.id),
        eq(claimRequests.status, "PENDING"),
        lt(claimRequests.tokenExpiresAt, new Date()),
      ));
      const active = await tx.select({ id: claimRequests.id }).from(claimRequests).where(and(
        eq(claimRequests.businessId, business.id), inArray(claimRequests.status, ["PENDING", "VERIFIED"]),
      )).for("update").limit(1);
      if (active.length) throw new Error("Another ownership request is already in progress.");
      let proofValue: string;
      if (input.channel === "EMAIL") proofValue = normalizeClaimEmail(business.email ?? "");
      else if (input.channel === "PHONE") proofValue = normalizeClaimPhone(business.phone ?? "");
      else proofValue = claimDomain(business.website ?? "");
      const [record] = await tx.insert(claimRequests).values({
        businessId: business.id,
        userId: input.userId,
        channel: input.channel,
        proofValue,
        tokenHash: input.tokenHash,
        tokenExpiresAt: input.tokenExpiresAt,
        status: "PENDING",
        deliveryStatus: input.channel === "DOMAIN" ? "NOT_REQUIRED" : "NOT_SENT",
      }).$returningId();
      await tx.insert(auditLogs).values({
        userId: input.userId,
        action: "claim.requested",
        entity: "business_claim",
        entityId: record.id,
        details: { businessId: business.id, channel: input.channel },
      });
      return { id: record.id, proofValue, businessName: business.name };
    });
  } catch (error) {
    // A database conflict must become a safe ownership message, never a raw
    // SQL error or a grant of access. No verification token is exposed here.
    if (isDuplicateKeyError(error)) throw new Error("Another ownership request is already in progress.");
    throw error;
  }
}

export async function approveOwnershipClaim(input: {
  claimId: string;
  adminId: string;
  manual?: boolean;
  notes?: string;
}) {
  if (input.manual && (!input.notes || input.notes.trim().length < 10)) {
    throw new Error("Manual approval requires at least 10 characters explaining the proof reviewed.");
  }
  return db.transaction(async (tx) => {
    const [claim] = await tx.select().from(claimRequests).where(eq(claimRequests.id, input.claimId)).for("update").limit(1);
    if (!claim) throw new Error("Ownership request not found.");
    if (!["PENDING", "VERIFIED"].includes(claim.status)) throw new Error("Only pending ownership requests can be approved.");
    if (!input.manual && effectiveClaimStatus(claim) === "EXPIRED") throw new Error("The ownership proof has expired. The claimant must start a new request.");
    if (!input.manual && !claim.proofVerifiedAt) throw new Error("Verify the ownership proof before approval, or record a reviewed manual proof.");
    const [business] = await tx.select().from(businesses).where(eq(businesses.id, claim.businessId)).for("update").limit(1);
    if (!business || business.isDemo) throw new Error("This business cannot be claimed.");
    const [member] = await tx.select({ id: businessMembers.id }).from(businessMembers).where(eq(businessMembers.businessId, business.id)).for("update").limit(1);
    if (member || business.claimedAt) throw new Error("This business is already owned. Use team access to add a manager.");
    await tx.insert(businessMembers).values({ businessId: business.id, userId: claim.userId, role: "OWNER" });
    await tx.update(businesses).set({
      claimedAt: new Date(),
      verified: true,
      verificationLevel: business.verificationLevel === "NONE" ? "BASIC" : business.verificationLevel,
    }).where(eq(businesses.id, business.id));
    await tx.insert(verificationRecords).values({
      businessId: business.id,
      type: claim.channel === "DOMAIN" ? "ADDRESS" : claim.channel,
      status: "VERIFIED",
      verifiedAt: new Date(),
      verifiedBy: input.adminId,
      notes: input.manual ? `Ownership manually reviewed: ${input.notes!.trim()}` : "Ownership control confirmed through one-time proof. Contact details are not published.",
    });
    const now = new Date();
    await tx.update(claimRequests).set({
      status: "APPROVED", reviewedAt: now, reviewedBy: input.adminId, notes: input.notes?.trim() ?? claim.notes, tokenHash: null,
    }).where(eq(claimRequests.id, claim.id));
    await tx.update(claimRequests).set({ status: "REJECTED", reviewedAt: now, tokenHash: null, notes: "Listing assigned to another verified owner." })
      .where(and(eq(claimRequests.businessId, business.id), inArray(claimRequests.status, ["PENDING", "VERIFIED"])));
    await tx.insert(auditLogs).values({
      userId: input.adminId, action: "claim.approved", entity: "business_claim", entityId: claim.id,
      details: { businessId: business.id, claimantId: claim.userId, manual: Boolean(input.manual), notes: input.notes ?? null },
    });
    return { businessId: business.id, businessSlug: business.slug };
  });
}

export async function rejectOwnershipClaim(claimId: string, adminId: string, notes: string) {
  return db.transaction(async (tx) => {
    const [claim] = await tx.select().from(claimRequests).where(eq(claimRequests.id, claimId)).for("update").limit(1);
    if (!claim) throw new Error("Ownership request not found.");
    if (!["PENDING", "VERIFIED"].includes(claim.status)) throw new Error("Only pending requests can be rejected.");
    await tx.update(claimRequests).set({ status: "REJECTED", reviewedAt: new Date(), reviewedBy: adminId, tokenHash: null, notes }).where(eq(claimRequests.id, claimId));
    await tx.insert(auditLogs).values({ userId: adminId, action: "claim.rejected", entity: "business_claim", entityId: claimId, details: { businessId: claim.businessId, notes } });
  });
}

export async function verifyOwnershipProof(claimId: string, userId: string, token: string, resolver?: (name: string) => Promise<readonly string[][]>) {
  const { claimTokenMatches, verifyClaimDomain, CLAIM_MAX_ATTEMPTS } = await import("@/lib/claim-proof");
  const [claim] = await db.select().from(claimRequests).where(and(eq(claimRequests.id, claimId), eq(claimRequests.userId, userId))).limit(1);
  if (!claim) throw new Error("Ownership request not found.");
  if (claim.status !== "PENDING" || !claim.tokenHash || !claim.tokenExpiresAt || claim.tokenExpiresAt <= new Date()) {
    throw new Error("This proof has expired or was already verified. Start a new request.");
  }
  if (claim.attempts >= CLAIM_MAX_ATTEMPTS) throw new Error("Too many attempts. Start a new ownership request.");
  let valid = false;
  if (claim.channel === "DOMAIN") {
    try {
      valid = await verifyClaimDomain(claim.proofValue, token, 5_000, resolver);
    } catch (error) {
      if (error instanceof Error && error.message.includes("timed out")) throw error;
      // NXDOMAIN, missing records, and resolver failures do not verify ownership.
      valid = false;
    }
  } else {
    valid = claimTokenMatches(token, claim.tokenHash);
  }
  const result = await db.transaction(async (tx) => {
    const [locked] = await tx.select().from(claimRequests).where(eq(claimRequests.id, claimId)).for("update").limit(1);
    if (!locked || locked.userId !== userId || locked.status !== "PENDING" || !locked.tokenExpiresAt || locked.tokenExpiresAt <= new Date() || locked.attempts >= CLAIM_MAX_ATTEMPTS) {
      throw new Error("This proof has expired or was already verified. Start a new request.");
    }
    const attempts = locked.attempts + 1;
    if (!valid) {
      await tx.update(claimRequests).set({
        attempts,
        tokenHash: attempts >= CLAIM_MAX_ATTEMPTS ? null : locked.tokenHash,
        status: locked.tokenExpiresAt <= new Date() ? "EXPIRED" : "PENDING",
      }).where(eq(claimRequests.id, claimId));
      await tx.insert(auditLogs).values({ userId, action: "claim.proof_failed", entity: "business_claim", entityId: claimId, details: { businessId: locked.businessId, attempts } });
      return { verified: false };
    }
    const now = new Date();
    await tx.update(claimRequests).set({ status: "VERIFIED", proofVerifiedAt: now, tokenHash: null, attempts }).where(eq(claimRequests.id, claimId));
    await tx.insert(auditLogs).values({ userId, action: "claim.proof_verified", entity: "business_claim", entityId: claimId, details: { businessId: locked.businessId, channel: locked.channel } });
    return { verified: true };
  });
  if (!result.verified) throw new Error("Ownership proof did not match. Check the code or DNS record and try again.");
  return { status: "VERIFIED" as const };
}

export async function cancelOwnershipClaim(claimId: string, userId: string) {
    const [claim] = await db.select().from(claimRequests).where(and(eq(claimRequests.id, claimId), eq(claimRequests.userId, userId))).limit(1);
    if (!claim) throw new Error("Ownership request not found.");
    if (!["PENDING", "VERIFIED"].includes(claim.status)) throw new Error("Only pending claims can be cancelled.");
    if (effectiveClaimStatus(claim) === "EXPIRED") throw new Error("This ownership request has expired.");
    await db.transaction(async (tx) => {
      const [locked] = await tx.select().from(claimRequests).where(eq(claimRequests.id, claimId)).for("update").limit(1);
      if (!locked || locked.userId !== userId || !["PENDING", "VERIFIED"].includes(locked.status) || effectiveClaimStatus(locked) === "EXPIRED") throw new Error("This request is no longer pending.");
      await tx.update(claimRequests).set({ status: "CANCELLED", tokenHash: null, reviewedAt: new Date() }).where(eq(claimRequests.id, claimId));
      await tx.insert(auditLogs).values({ userId, action: "claim.cancelled", entity: "business_claim", entityId: claimId, details: { businessId: locked.businessId } });
    });
}

export async function regenerateDomainClaim(claimId: string, userId: string) {
  const { issueClaimToken } = await import("@/lib/claim-proof");
  const proof = issueClaimToken();
  const result = await db.transaction(async (tx) => {
    const [claim] = await tx.select().from(claimRequests).where(eq(claimRequests.id, claimId)).for("update").limit(1);
    if (!claim || claim.userId !== userId) throw new Error("Ownership request not found.");
    if (claim.status !== "PENDING" || claim.channel !== "DOMAIN" || effectiveClaimStatus(claim) === "EXPIRED") throw new Error("Only a pending, unexpired domain proof can be refreshed.");
    await tx.update(claimRequests).set({ tokenHash: proof.tokenHash, tokenExpiresAt: proof.expiresAt, attempts: 0, status: "PENDING" }).where(eq(claimRequests.id, claimId));
    await tx.insert(auditLogs).values({ userId, action: "claim.domain_token_rotated", entity: "business_claim", entityId: claimId, details: { businessId: claim.businessId } });
    return { domain: claim.proofValue };
  });
  return { token: proof.token, txtName: `_taporscan-claim.${result.domain}`, txtValue: `taporscan-claim=${proof.token.replace(/-/g, "")}`, expiresAt: proof.expiresAt.toISOString() };
}
