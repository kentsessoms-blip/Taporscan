import { and, asc, desc, eq, gt, inArray, isNotNull, isNull, lt, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, businesses, googleBusinessConnections, googleReviewCache } from "@/lib/db/schema";
import { decryptSecret, encryptSecret, encryptionConfigured } from "@/lib/crypto";
import {
  GOOGLE_CACHE_DAYS, GoogleRequestError, exchangeGoogleCode, googleOAuthConfigured, googleReviewSyncEnabled,
  listGoogleAccounts, listGoogleLocations, listGoogleReviews, parseGoogleReviewPage,
  refreshGoogleAccessToken, verifyGoogleOAuthState, type GoogleReview, type GoogleTokens,
} from "@/lib/google-provider";

const LOCK_MS = 10 * 60_000;

export async function getGoogleConnection(businessId: string) {
  const [connection] = await db.select().from(googleBusinessConnections).where(eq(googleBusinessConnections.businessId, businessId)).limit(1);
  return connection ?? null;
}
export function publicGoogleConnection(connection: Awaited<ReturnType<typeof getGoogleConnection>>) {
  if (!connection) return null;
  return {
    status: connection.status, accountResource: connection.accountResource, accountName: connection.accountName,
    locationResource: connection.locationResource, locationTitle: connection.locationTitle,
    lastSyncedAt: connection.lastSyncedAt?.toISOString() ?? null, syncError: connection.syncError,
    reviewCount: connection.reviewCount, averageRating: connection.averageRating === null ? null : Number(connection.averageRating),
    isSyncing: Boolean(connection.syncStartedAt && connection.syncStartedAt.getTime() > Date.now() - LOCK_MS),
  };
}
export async function saveGoogleAuthorization(input: { businessId: string; userId: string; tokens: GoogleTokens }) {
  if (!encryptionConfigured() || !input.tokens.accessToken) throw new Error("Encrypted integration storage is not configured.");
  const values = {
    connectedBy: input.userId, status: "AUTHORIZED" as const,
    accessTokenEnc: encryptSecret(input.tokens.accessToken),
    refreshTokenEnc: input.tokens.refreshToken ? encryptSecret(input.tokens.refreshToken) : null,
    tokenExpiresAt: input.tokens.expiresAt, scopes: input.tokens.scopes || "business.manage",
    accountResource: null, accountName: null, locationResource: null, locationTitle: null,
    lastSyncedAt: null, syncError: null, reviewCount: 0, averageRating: null, syncStartedAt: null, lastAttemptAt: null, syncCursorEnc: null,
  };
  await db.transaction(async (tx) => {
    const [existing] = await tx.select().from(googleBusinessConnections).where(eq(googleBusinessConnections.businessId, input.businessId)).for("update").limit(1);
    if (existing) {
      await tx.delete(googleReviewCache).where(eq(googleReviewCache.connectionId, existing.id));
      await tx.update(googleBusinessConnections).set(values).where(eq(googleBusinessConnections.id, existing.id));
    } else await tx.insert(googleBusinessConnections).values({ businessId: input.businessId, ...values });
    await tx.insert(auditLogs).values({ userId: input.userId, action: "google.authorized", entity: "business", entityId: input.businessId, details: { scope: "business.manage" } });
  });
}
export async function completeGoogleOAuthCallback(state: string, code: string, activeUser: { id: string; role: string }, isOwner: (userId: string, businessId: string) => Promise<boolean>) {
  const verified = await verifyGoogleOAuthState(state);
  if (!verified || verified.userId !== activeUser.id) throw new Error("Google authorization state is invalid or expired. Start again.");
  if (activeUser.role !== "ADMIN" && !(await isOwner(activeUser.id, verified.businessId))) throw new Error("You no longer have access to this business.");
  const tokens = await exchangeGoogleCode(code);
  await saveGoogleAuthorization({ businessId: verified.businessId, userId: activeUser.id, tokens });
  return verified.businessId;
}
export async function revokeGoogleConnection(businessId: string, userId: string) {
  await db.transaction(async (tx) => {
    const [connection] = await tx.select().from(googleBusinessConnections).where(eq(googleBusinessConnections.businessId, businessId)).for("update").limit(1);
    if (connection) {
      await tx.delete(googleReviewCache).where(eq(googleReviewCache.connectionId, connection.id));
      await tx.delete(googleBusinessConnections).where(eq(googleBusinessConnections.id, connection.id));
    }
    await tx.insert(auditLogs).values({ userId, action: "google.disconnected", entity: "business", entityId: businessId, details: { tokensDeleted: Boolean(connection) } });
  });
}
export async function getGoogleAccessToken(connection: NonNullable<Awaited<ReturnType<typeof getGoogleConnection>>>, fetchImpl: typeof fetch = fetch) {
  if (!googleOAuthConfigured()) throw new Error("Google OAuth is not configured.");
  if (connection.status === "DISCONNECTED") throw new Error("Google is disconnected.");
  if (connection.tokenExpiresAt.getTime() > Date.now() + 120_000) {
    const token = decryptSecret(connection.accessTokenEnc);
    if (token) return token;
  }
  const refresh = decryptSecret(connection.refreshTokenEnc);
  if (!refresh) throw new Error("Google refresh token is missing or cannot be decrypted. Reconnect the business.");
  try {
    const tokens = await refreshGoogleAccessToken(refresh, fetchImpl);
    const [updated] = await db.update(googleBusinessConnections).set({
      accessTokenEnc: encryptSecret(tokens.accessToken), refreshTokenEnc: encryptSecret(tokens.refreshToken ?? refresh),
      tokenExpiresAt: tokens.expiresAt, scopes: tokens.scopes || connection.scopes,
    }).where(and(eq(googleBusinessConnections.id, connection.id), eq(googleBusinessConnections.accessTokenEnc, connection.accessTokenEnc)));
    if (!updated.affectedRows) throw new Error("Google authorization changed. Try again.");
    return tokens.accessToken;
  } catch (error) {
    await db.update(googleBusinessConnections).set({ status: "ERROR", syncError: error instanceof Error ? error.message.slice(0, 500) : "Google token refresh failed. Reconnect." }).where(and(eq(googleBusinessConnections.id, connection.id), eq(googleBusinessConnections.accessTokenEnc, connection.accessTokenEnc)));
    throw error;
  }
}
export async function selectGoogleLocation(input: { businessId: string; userId: string; accountResource: string; locationResource: string; fetchImpl?: typeof fetch }) {
  if (!googleOAuthConfigured()) throw new Error("Google OAuth is not configured.");
  const connection = await getGoogleConnection(input.businessId);
  if (!connection || connection.status === "DISCONNECTED") throw new Error("Connect Google Business Profile first.");
  const accessToken = await getGoogleAccessToken(connection, input.fetchImpl);
  const accounts = await listGoogleAccounts(accessToken, input.fetchImpl);
  const account = accounts.find((row) => row.resource === input.accountResource);
  if (!account) throw new Error("That Google account is not authorized for this connection.");
  const locations = await listGoogleLocations(accessToken, account.resource, input.fetchImpl);
  const location = locations.find((row) => row.resource === input.locationResource);
  if (!location) throw new Error("That location is not accessible with the authorized Google account.");
  await db.transaction(async tx => {
    const [active] = await tx.select().from(googleBusinessConnections).where(eq(googleBusinessConnections.id, connection.id)).for("update").limit(1);
    if (!active || active.status === "DISCONNECTED" || active.connectedBy !== connection.connectedBy) throw new Error("Reconnect Google to select this location.");
    const changed = active.locationResource !== location.resource;
    if (changed) await tx.delete(googleReviewCache).where(eq(googleReviewCache.connectionId, active.id));
    await tx.update(googleBusinessConnections).set({
      accountResource: account.resource, accountName: account.name.slice(0, 200), locationResource: location.resource,
      locationTitle: location.title.slice(0, 200), status: "CONNECTED", syncError: null,
      ...(changed ? { lastSyncedAt: null, syncStartedAt: null, syncCursorEnc: null, lastAttemptAt: null, averageRating: null, reviewCount: 0 } : {}),
    }).where(eq(googleBusinessConnections.id, active.id));
  });
  await db.insert(auditLogs).values({ userId: input.userId, action: "google.location_selected", entity: "business", entityId: input.businessId, details: { locationResource: location.resource } });
}
export async function getGoogleDirectory(businessId: string, fetchImpl?: typeof fetch) {
  if (!googleOAuthConfigured()) throw new Error("Google OAuth is not configured.");
  const connection = await getGoogleConnection(businessId);
  if (!connection || connection.status === "DISCONNECTED") throw new Error("Connect Google Business Profile first.");
  const accessToken = await getGoogleAccessToken(connection, fetchImpl);
  const accounts = await listGoogleAccounts(accessToken, fetchImpl);
  const groups = await Promise.all(accounts.map(async (account) => ({
    ...account, locations: await listGoogleLocations(accessToken, account.resource, fetchImpl),
  })));
  return { accounts: groups, selectedLocation: connection.locationResource };
}
export async function nextGoogleSyncBatch() {
  const c = googleBusinessConnections;
  // MySQL orders NULL first. Failed attempts also go to the back of the line.
  return db.select({ businessId: c.businessId }).from(c)
    .innerJoin(businesses, eq(c.businessId, businesses.id))
    .where(and(inArray(c.status, ["CONNECTED", "ERROR"]), eq(businesses.isDemo, false),
      isNotNull(c.accountResource), isNotNull(c.locationResource),
      or(isNull(c.syncStartedAt), lt(c.syncStartedAt, new Date(Date.now() - LOCK_MS)))))
    .orderBy(asc(c.lastAttemptAt), asc(c.id)).limit(8);
}

async function acquireGoogleSync(businessId: string) {
  if (!googleReviewSyncEnabled()) throw new Error("Google review synchronization is disabled. Configure OAuth and set GOOGLE_REVIEW_SYNC_ENABLED=true after API approval.");
  return db.transaction(async (tx) => {
    const [connection] = await tx.select().from(googleBusinessConnections).where(eq(googleBusinessConnections.businessId, businessId)).for("update").limit(1);
    if (!connection) throw new Error("Connect Google Business Profile first.");
    if (connection.status === "DISCONNECTED") throw new Error("Google is disconnected.");
    if (!connection.locationResource || !connection.accountResource) throw new Error("Select an authorized Google location first.");
    if (connection.syncStartedAt && connection.syncStartedAt.getTime() > Date.now() - LOCK_MS) throw new Error("A Google sync is already in progress. Try again in a few minutes.");
    const now = new Date();
    await tx.update(googleBusinessConnections).set({ syncStartedAt: now, lastAttemptAt: now }).where(eq(googleBusinessConnections.id, connection.id));
    await tx.delete(googleReviewCache).where(lt(googleReviewCache.expiresAt, now));
    return { ...connection, lastAttemptAt: now };
  });
}
export async function syncGoogleReviews(businessId: string, fetchImpl: typeof fetch = fetch) {
  const connection = await acquireGoogleSync(businessId);
  const lease = and(eq(googleBusinessConnections.id, connection.id),
    eq(googleBusinessConnections.lastAttemptAt, connection.lastAttemptAt),
    eq(googleBusinessConnections.locationResource, connection.locationResource!));
  let cursor: { token: string; since: number } | null = null;
  try {
    const saved = decryptSecret(connection.syncCursorEnc);
    if (saved) cursor = JSON.parse(saved);
    const since = cursor?.since ?? Math.floor(connection.lastAttemptAt.getTime() / 1000) * 1000;
    const accessToken = await getGoogleAccessToken(connection, fetchImpl);
    const result = await listGoogleReviews(accessToken, connection.locationResource!, fetchImpl, 5, cursor?.token);
    if (!encryptionConfigured()) throw new Error("Encrypted integration storage is not configured.");
    const reviews = new Map<string, GoogleReview>();
    for (const page of result.pages) for (const review of page.reviews) if (!reviews.has(review.name)) reviews.set(review.name, review);
    const latest = result.pages.at(-1);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + (GOOGLE_CACHE_DAYS - 1) * 86_400_000);
    const rows = Array.from(reviews.values()).map((review) => ({
      connectionId: connection.id, reviewResource: review.name, reviewId: review.reviewId,
      payloadEnc: encryptSecret(JSON.stringify(review)), fetchedAt: now, expiresAt,
    }));
    await db.transaction(async (tx) => {
      const [active] = await tx.select({ id: googleBusinessConnections.id }).from(googleBusinessConnections).where(lease).for("update").limit(1);
      if (!active) throw new Error("The selected Google connection changed. Run the sync again.");
      if (result.complete) {
        const same = eq(googleReviewCache.connectionId, connection.id);
        await tx.delete(googleReviewCache).where(cursor ? and(same, lt(googleReviewCache.fetchedAt, new Date(since))) : same);
      }
      for (let offset = 0; offset < rows.length; offset += 50) {
        await tx.insert(googleReviewCache).values(rows.slice(offset, offset + 50)).onDuplicateKeyUpdate({
          set: {
            payloadEnc: sql`VALUES(${googleReviewCache.payloadEnc})`,
            fetchedAt: now,
            expiresAt,
          },
        });
      }
      await tx.update(googleBusinessConnections).set({
        status: "CONNECTED", ...(result.complete ? { lastSyncedAt: now } : {}),
        reviewCount: latest?.totalReviewCount ?? reviews.size, averageRating: latest?.averageRating?.toFixed(2) ?? null,
        syncCursorEnc: result.complete ? null : encryptSecret(JSON.stringify({ token: result.nextPageToken, since })),
        syncError: result.complete ? null : "More review pages remain. The next sync will continue from this page.",
      }).where(eq(googleBusinessConnections.id, connection.id));
      await tx.insert(auditLogs).values({ userId: connection.connectedBy, action: "google.synced", entity: "business", entityId: businessId, details: { pages: result.pages.length, reviews: reviews.size, complete: result.complete } });
    });
    return { fetched: reviews.size, pages: result.pages.length, complete: result.complete, reviewCount: latest?.totalReviewCount ?? reviews.size };
  } catch (error) {
    await db.update(googleBusinessConnections).set({
      status: "ERROR", syncError: error instanceof Error ? error.message.slice(0, 500) : "Google sync failed.",
      // Restart a scan if Google rejected a stale continuation token.
      ...(cursor && error instanceof GoogleRequestError && error.status === 400 ? { syncCursorEnc: null } : {}),
    }).where(lease);
    throw error;
  } finally {
    await db.update(googleBusinessConnections).set({ syncStartedAt: null }).where(lease);
  }
}
export async function getGoogleReviewCache(businessId: string) {
  const connection = await getGoogleConnection(businessId);
  if (!connection || connection.status !== "CONNECTED" || !connection.lastSyncedAt) return null;
  const rows = await db.select().from(googleReviewCache).where(and(eq(googleReviewCache.connectionId, connection.id), gt(googleReviewCache.expiresAt, new Date()))).orderBy(desc(googleReviewCache.fetchedAt)).limit(250);
  const reviews = rows.flatMap((row) => {
    const payload = decryptSecret(row.payloadEnc);
    if (!payload) return [];
    try { return [parseGoogleReviewPage({ reviews: [JSON.parse(payload)] }).reviews[0]]; } catch { return []; }
  }).filter(Boolean).sort((a, b) => String(b.updateTime ?? b.createTime).localeCompare(String(a.updateTime ?? a.createTime)));
  return { reviews, lastSyncedAt: connection.lastSyncedAt, count: connection.reviewCount, averageRating: connection.averageRating === null ? null : Number(connection.averageRating), cacheCount: reviews.length };
}
export async function purgeExpiredGoogleReviews() {
  const result = await db.delete(googleReviewCache).where(lt(googleReviewCache.expiresAt, new Date()));
  return Number(result[0]?.affectedRows ?? 0);
}
