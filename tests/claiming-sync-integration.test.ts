import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
const integration = process.env.RUN_DATABASE_TESTS === "true";
test("claiming and Google temporary-cache integration", { skip: !integration, timeout: 120_000 }, async () => {
  const { eq, inArray } = await import("drizzle-orm");
  const { db, closeDb } = await import("../lib/db");
  const s = await import("../lib/db/schema");
  const { newId } = await import("../lib/ids");
  const { getClaimEligibility, getClaimForUser, createOwnershipClaim, verifyOwnershipProof, approveOwnershipClaim, rejectOwnershipClaim, regenerateDomainClaim, cancelOwnershipClaim } = await import("../lib/claims");
  const { encryptSecret } = await import("../lib/crypto");
  const { issueClaimToken, normalizeClaimToken } = await import("../lib/claim-proof");
  const { syncGoogleReviews, getGoogleReviewCache, purgeExpiredGoogleReviews, revokeGoogleConnection, getGoogleConnection } = await import("../lib/google-sync");
  const prefix = `zz-tos-e2e-${randomBytes(6).toString("hex")}`;
  const now = Date.now();
  const ids = { cities: [newId(), newId(), newId()], categories: [newId(), newId(), newId()], users: [newId(), newId(), newId(), newId()], businesses: [newId(), newId(), newId(), newId()], claims: [] as string[], googleConnections: [] as string[] };
  process.env.GOOGLE_CLIENT_ID = "integration-test-client";
  process.env.GOOGLE_CLIENT_SECRET = "integration-test-secret";
  process.env.INTEGRATION_ENCRYPTION_KEY = randomBytes(32).toString("hex");
  process.env.GOOGLE_REVIEW_SYNC_ENABLED = "true";
  try {
    await db.insert(s.users).values(ids.users.map((id, index) => ({ id, name: `Test User ${index}`, email: `${prefix}-${index}@example.com`, passwordHash: "integration-only-not-a-login", isDemo: false })));
    await db.insert(s.categories).values(ids.categories.map((id, index) => ({ id, name: `${prefix} Category ${index}`, slug: `${prefix}-category-${index}`, description: "Temporary integration-test category", icon: "Building2", sortOrder: -9999 })));
    await db.insert(s.cities).values(ids.cities.map((id, index) => ({ id, name: `${prefix} City ${index}`, slug: `${prefix}-city-${index}`, state: "California", stateCode: "CA", country: "United States", countryCode: "US", status: "ACTIVE" as const, postalCode: "92101" })));
    await db.insert(s.businesses).values(ids.businesses.map((id, index) => ({ id, name: `${prefix} Business ${index}`, slug: `${prefix}-business-${index}`, description: "Temporary integration-test business. Never public.", categoryId: ids.categories[index === 3 ? 0 : index], cityId: ids.cities[index === 3 ? 0 : index], address: "123 Integration Test Street", postalCode: "92101", email: `${prefix}-${index}@example.com`, phone: "6195550123", website: "https://taporscan-ownership-test.com", status: "DRAFT" as const, plan: "FREE" as const, isDemo: index === 2 })));
    const [businessId, manualBusinessId, demoBusinessId, concurrentBusinessId] = ids.businesses;
    const [claimantId, otherUserId, adminId] = ids.users;
    const eligibility = await getClaimEligibility(businessId);
    assert.equal(eligibility.error, undefined);
    assert.match(await getClaimEligibility(demoBusinessId).then((row) => row.error ?? ""), /demonstration/);
    await assert.rejects(createOwnershipClaim({ businessId: demoBusinessId, userId: claimantId, channel: "DOMAIN", tokenHash: "a".repeat(64), tokenExpiresAt: new Date(now + 60_000) }), /cannot be claimed|Demonstration/);
    const initial = issueClaimToken();
    const created = await createOwnershipClaim({ businessId, userId: claimantId, channel: "DOMAIN", tokenHash: initial.tokenHash, tokenExpiresAt: initial.expiresAt });
    ids.claims.push(created.id);
    const [stored] = await db.select().from(s.claimRequests).where(eq(s.claimRequests.id, created.id));
    assert.notEqual(stored.tokenHash, initial.token);
    assert.ok(!JSON.stringify(stored).includes(normalizeClaimToken(initial.token)));
    assert.equal(stored.proofValue, "taporscan-ownership-test.com");
    await assert.rejects(verifyOwnershipProof(created.id, claimantId, "WRONG-CODE", async () => []), /did not match/);
    const [afterWrong] = await db.select().from(s.claimRequests).where(eq(s.claimRequests.id, created.id));
    assert.equal(afterWrong.attempts, 1); assert.equal(afterWrong.status, "PENDING");
    await assert.rejects(approveOwnershipClaim({ claimId: created.id, adminId }), /Verify the ownership proof/);
    const fresh = await regenerateDomainClaim(created.id, claimantId);
    await verifyOwnershipProof(created.id, claimantId, fresh.token, async (host) => {
      assert.equal(host, "_taporscan-claim.taporscan-ownership-test.com");
      return [[fresh.txtValue]];
    });
    const [verified] = await db.select().from(s.claimRequests).where(eq(s.claimRequests.id, created.id));
    assert.equal(verified.status, "VERIFIED"); assert.equal(verified.tokenHash, null);
    await assert.rejects(verifyOwnershipProof(created.id, claimantId, fresh.token, async () => []), /already verified|expired/);
    const approved = await approveOwnershipClaim({ claimId: created.id, adminId });
    assert.equal(approved.businessId, businessId);
    const members = await db.select().from(s.businessMembers).where(eq(s.businessMembers.businessId, businessId));
    assert.equal(members.length, 1); assert.equal(members[0].userId, claimantId); assert.equal(members[0].role, "OWNER");
    const [claimedBusiness] = await db.select().from(s.businesses).where(eq(s.businesses.id, businessId));
    assert.equal(claimedBusiness.verified, true); assert.equal(claimedBusiness.verificationLevel, "BASIC"); assert.ok(claimedBusiness.claimedAt);
    assert.match(await getClaimEligibility(businessId).then((row) => row.error ?? ""), /already managed/);
    await assert.rejects(approveOwnershipClaim({ claimId: created.id, adminId }), /pending/);
    const proofRecords = await db.select().from(s.verificationRecords).where(eq(s.verificationRecords.businessId, businessId));
    assert.equal(proofRecords.length, 1); assert.equal(proofRecords[0].status, "VERIFIED"); assert.equal(proofRecords[0].type, "ADDRESS");

    const manualProof = issueClaimToken();
    const manual = await createOwnershipClaim({ businessId: manualBusinessId, userId: otherUserId, channel: "DOMAIN", tokenHash: manualProof.tokenHash, tokenExpiresAt: manualProof.expiresAt });
    ids.claims.push(manual.id);
    await assert.rejects(approveOwnershipClaim({ claimId: manual.id, adminId, manual: true }), /10 characters/);
    await rejectOwnershipClaim(manual.id, adminId, "Proof did not match in integration test.");
    const [rejected] = await db.select().from(s.claimRequests).where(eq(s.claimRequests.id, manual.id));
    assert.equal(rejected.status, "REJECTED"); assert.equal(rejected.tokenHash, null);
    const secondProof = issueClaimToken();
    const secondManual = await createOwnershipClaim({ businessId: manualBusinessId, userId: otherUserId, channel: "DOMAIN", tokenHash: secondProof.tokenHash, tokenExpiresAt: secondProof.expiresAt });
    ids.claims.push(secondManual.id);
    await approveOwnershipClaim({ claimId: secondManual.id, adminId, manual: true, notes: "Independently checked the business contact during integration test." });
    assert.equal((await db.select().from(s.businessMembers).where(eq(s.businessMembers.businessId, manualBusinessId))).length, 1);

    const concurrency = await Promise.allSettled([claimantId, otherUserId].map(async (userId) => {
      const proof = issueClaimToken();
      const row = await createOwnershipClaim({ businessId: concurrentBusinessId, userId, channel: "DOMAIN", tokenHash: proof.tokenHash, tokenExpiresAt: proof.expiresAt });
      ids.claims.push(row.id);
      return { row, userId };
    }));
    assert.equal(concurrency.filter((row) => row.status === "fulfilled").length, 1);
    assert.equal((await db.select().from(s.claimRequests).where(eq(s.claimRequests.businessId, concurrentBusinessId))).length, 1);
    assert.ok(concurrency.filter((row) => row.status === "rejected").every((row) => /already in progress/.test(row.status === "rejected" ? String(row.reason.message) : "")));

    // Re-open the request for a repeated race; the durable singleton lock row
    // must protect every attempt, not just the first set of transactions.
    const winner = concurrency.find((row) => row.status === "fulfilled");
    assert.ok(winner?.status === "fulfilled");
    await cancelOwnershipClaim(winner.value.row.id, winner.value.userId);
    for (let round = 0; round < 5; round += 1) {
      const race = await Promise.allSettled(ids.users.slice(0, 3).map(async (userId) => {
        const proof = issueClaimToken();
        const row = await createOwnershipClaim({ businessId: concurrentBusinessId, userId, channel: "DOMAIN", tokenHash: proof.tokenHash, tokenExpiresAt: proof.expiresAt });
        ids.claims.push(row.id);
        return { row, userId };
      }));
      assert.equal(race.filter((row) => row.status === "fulfilled").length, 1);
      assert.ok(race.filter((row) => row.status === "rejected").every((row) => /already in progress/.test(row.status === "rejected" ? String(row.reason.message) : "")));
      const current = race.find((row) => row.status === "fulfilled");
      assert.ok(current?.status === "fulfilled");
      await cancelOwnershipClaim(current.value.row.id, current.value.userId);
    }
    assert.equal((await db.select().from(s.claimRequests).where(eq(s.claimRequests.businessId, concurrentBusinessId))).length, 6);

    // Expiry is derived consistently and does not trap a business indefinitely
    // behind a dead PENDING row or let an administrator approve expired proof.
    const expiredProof = issueClaimToken();
    const expiredClaim = await createOwnershipClaim({ businessId: concurrentBusinessId, userId: claimantId, channel: "DOMAIN", tokenHash: expiredProof.tokenHash, tokenExpiresAt: new Date(now - 1000) });
    ids.claims.push(expiredClaim.id);
    assert.equal((await getClaimEligibility(concurrentBusinessId)).error, undefined);
    await assert.rejects(approveOwnershipClaim({ claimId: expiredClaim.id, adminId }), /expired/);
    const freshProof = issueClaimToken();
    const freshClaim = await createOwnershipClaim({ businessId: concurrentBusinessId, userId: otherUserId, channel: "DOMAIN", tokenHash: freshProof.tokenHash, tokenExpiresAt: new Date(now + 60_000) });
    ids.claims.push(freshClaim.id);
    const [expiredStored] = await db.select().from(s.claimRequests).where(eq(s.claimRequests.id, expiredClaim.id));
    assert.equal(expiredStored.status, "EXPIRED");
    // Force the same timestamp for every claim for this business.
    await db.update(s.claimRequests).set({ createdAt: new Date(now) }).where(eq(s.claimRequests.businessId, concurrentBusinessId));
    const latest = await getClaimForUser(concurrentBusinessId, otherUserId);
    assert.equal(latest?.status, "PENDING");
    assert.equal(latest?.id, freshClaim.id);

    const review = (suffix: string, comment: string, rating = "FIVE") => ({ name: `accounts/123/locations/456/reviews/${suffix}`, reviewId: suffix, reviewer: { displayName: "Integration Reviewer", isAnonymous: false }, starRating: rating, comment, createTime: `2026-12-01T12:${suffix === "one" ? "00" : suffix === "two" ? "01" : "02"}:00Z`, updateTime: `2026-12-01T12:${suffix === "one" ? "00" : suffix === "two" ? "01" : "02"}:00Z` });
    let calls = 0;
    const fetchImpl = (async (url: URL | RequestInfo) => {
      calls += 1; assert.ok(url.toString().startsWith("https://mybusiness.googleapis.com/v4/"));
      return new Response(JSON.stringify(calls % 2 === 1 ? { reviews: [review("one", "Original comment"), review("two", "Second comment", "FOUR")], averageRating: 4.5, totalReviewCount: 2, nextPageToken: "next" } : { reviews: [review("three", "Third comment")], averageRating: 4, totalReviewCount: 3 }), { status: 200, headers: { "Content-Type": "application/json" } });
    }) as typeof fetch;
    const [connection] = await db.insert(s.googleBusinessConnections).values({ businessId, connectedBy: claimantId, status: "CONNECTED", accountResource: "accounts/123", accountName: "Integration account", locationResource: "accounts/123/locations/456", locationTitle: "Integration HQ", accessTokenEnc: encryptSecret("integration-access-token"), refreshTokenEnc: encryptSecret("integration-refresh-token"), tokenExpiresAt: new Date(now + 3_600_000), scopes: "https://www.googleapis.com/auth/business.manage" }).$returningId();
    ids.googleConnections.push(connection.id);
    const synced = await syncGoogleReviews(businessId, fetchImpl);
    assert.deepEqual({ fetched: synced.fetched, complete: synced.complete }, { fetched: 3, complete: true });
    const cached = await getGoogleReviewCache(businessId); assert.equal(cached?.reviews.length, 3); assert.equal(cached?.averageRating, 4);
    assert.equal(cached?.reviews[0].comment, "Third comment");
    const rawCache = await db.select().from(s.googleReviewCache).where(eq(s.googleReviewCache.connectionId, connection.id));
    assert.ok(rawCache.every((row) => !row.payloadEnc.includes("Original comment") && row.payloadEnc.startsWith("v1.")));
    assert.ok(rawCache.every((row) => row.expiresAt.getTime() - row.fetchedAt.getTime() < 30 * 86_400_000));
    assert.equal((await db.select().from(s.reviews).where(eq(s.reviews.businessId, businessId))).length, 0);
    const firstSyncTime = (await getGoogleConnection(businessId))!.lastSyncedAt!.getTime();
    calls = 1;
    const refetch = (async () => new Response(JSON.stringify({ reviews: [review("one", "Updated original text")], averageRating: 5, totalReviewCount: 1 }), { status: 200 })) as typeof fetch;
    await new Promise((resolve) => setTimeout(resolve, 20));
    const repeat = await syncGoogleReviews(businessId, refetch); assert.equal(repeat.complete, true);
    const updated = await getGoogleReviewCache(businessId);
    assert.equal(updated?.reviews.length, 1); assert.equal(updated?.reviews[0].comment, "Updated original text");
    assert.ok((await getGoogleConnection(businessId))!.lastSyncedAt!.getTime() >= firstSyncTime);
    assert.equal((await db.select().from(s.googleReviewCache).where(eq(s.googleReviewCache.connectionId, connection.id))).length, 1);
    await db.update(s.googleReviewCache).set({ expiresAt: new Date(now - 1000) }).where(eq(s.googleReviewCache.connectionId, connection.id));
    assert.equal(await getGoogleReviewCache(businessId).then((row) => row?.reviews.length ?? 0), 0);
    assert.equal(await purgeExpiredGoogleReviews(), 1);
    await revokeGoogleConnection(businessId, claimantId);
    assert.equal(await getGoogleConnection(businessId), null);
    assert.equal((await db.select().from(s.googleReviewCache).where(eq(s.googleReviewCache.connectionId, connection.id))).length, 0);
    console.log(`Integration assertions passed for ${prefix}; encrypted cache contained no plaintext review content.`);
  } finally {
    const logRows = await db.select({ id: s.auditLogs.id }).from(s.auditLogs).where(inArray(s.auditLogs.userId, ids.users));
    await db.delete(s.auditLogs).where(inArray(s.auditLogs.entityId, [...ids.claims, ...ids.businesses]));
    if (logRows.length) await db.delete(s.auditLogs).where(inArray(s.auditLogs.id, logRows.map((row) => row.id)));
    if (ids.googleConnections.length) await db.delete(s.googleReviewCache).where(inArray(s.googleReviewCache.connectionId, ids.googleConnections));
    await db.delete(s.googleBusinessConnections).where(inArray(s.googleBusinessConnections.businessId, ids.businesses));
    await db.delete(s.notifications).where(inArray(s.notifications.businessId, ids.businesses));
    await db.delete(s.claimRequests).where(inArray(s.claimRequests.businessId, ids.businesses));
    await db.delete(s.claimBusinessLocks).where(inArray(s.claimBusinessLocks.businessId, ids.businesses));
    await db.delete(s.verificationRecords).where(inArray(s.verificationRecords.businessId, ids.businesses));
    await db.delete(s.businessMembers).where(inArray(s.businessMembers.businessId, ids.businesses));
    await db.delete(s.businesses).where(inArray(s.businesses.id, ids.businesses));
    await db.delete(s.users).where(inArray(s.users.id, ids.users));
    await db.delete(s.cities).where(inArray(s.cities.id, ids.cities));
    await db.delete(s.categories).where(inArray(s.categories.id, ids.categories));
    await closeDb?.();
    for (const key of ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "INTEGRATION_ENCRYPTION_KEY", "GOOGLE_REVIEW_SYNC_ENABLED"]) delete process.env[key];
  }
});
