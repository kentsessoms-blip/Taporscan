import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import {
  createGoogleOAuthState, verifyGoogleOAuthState, googleOAuthConfigured, googleReviewSyncEnabled,
  googleAuthorizationUrl, exchangeGoogleCode, refreshGoogleAccessToken, listGoogleAccounts,
  listGoogleLocations, listGoogleReviews, parseGoogleReviewPage, ratingMap, googleRedirectUri,
  GOOGLE_BUSINESS_SCOPE, GOOGLE_TOKEN_URL,
} from "../lib/google-provider";

const oldEnv = { ...process.env };
test.beforeEach(() => {
  process.env.GOOGLE_CLIENT_ID = "test-client-id.apps.googleusercontent.com";
  process.env.GOOGLE_CLIENT_SECRET = "test-client-secret";
  process.env.INTEGRATION_ENCRYPTION_KEY = randomBytes(32).toString("hex");
  process.env.AUTH_SECRET = "test-only-auth-secret-with-enough-entropy";
  process.env.NEXT_PUBLIC_SITE_URL = "https://taporscan.example.com";
  delete process.env.GOOGLE_OAUTH_REDIRECT_URI;
  delete process.env.GOOGLE_REVIEW_SYNC_ENABLED;
});
test.after(() => { process.env = { ...oldEnv }; });
const account = { name: "accounts/123", accountName: "Test business" };
const location = { name: "accounts/123/locations/456", title: "Verified HQ", websiteUri: "https://example.com" };
const review = { name: "accounts/123/locations/456/reviews/abc", reviewId: "abc", reviewer: { displayName: "Test Customer", isAnonymous: false }, starRating: "FIVE", comment: "Original text", createTime: "2026-12-01T12:00:00Z", updateTime: "2026-12-01T12:00:00Z" };
function jsonResponse(data: unknown, status = 200) { return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } }); }

test("Google remains disabled until OAuth and explicit synchronization activation are configured", () => {
  assert.equal(googleOAuthConfigured(), true);
  assert.equal(googleReviewSyncEnabled(), false);
  delete process.env.INTEGRATION_ENCRYPTION_KEY;
  assert.equal(googleOAuthConfigured(), false);
  assert.equal(googleReviewSyncEnabled(), false);
});
test("OAuth authorization requests offline access with only Business Profile scope and configured callback", () => {
  const url = new URL(googleAuthorizationUrl("signed-state"));
  assert.equal(url.host, "accounts.google.com");
  assert.equal(url.searchParams.get("scope"), `openid email ${GOOGLE_BUSINESS_SCOPE}`);
  assert.equal(url.searchParams.get("access_type"), "offline");
  assert.equal(url.searchParams.get("prompt"), "consent");
  assert.equal(url.searchParams.get("state"), "signed-state");
  assert.equal(url.searchParams.get("redirect_uri"), "https://taporscan.example.com/api/integrations/google/callback");
  assert.equal(googleRedirectUri(), url.searchParams.get("redirect_uri"));
});
test("OAuth state binds the business, user, and one-time nonce and rejects tampering", async () => {
  const state = await createGoogleOAuthState({ businessId: "business-test", userId: "user-test", nonce: "nonce" });
  assert.deepEqual(await verifyGoogleOAuthState(state), { businessId: "business-test", userId: "user-test", nonce: "nonce" });
  assert.equal(await verifyGoogleOAuthState(`${state}tampered`), null);
});
test("token exchange sends a server-side code and rejects absent management permissions", async () => {
  let request: RequestInit | undefined;
  const tokens = await exchangeGoogleCode("test-code", async (url, init) => {
    assert.equal(url, GOOGLE_TOKEN_URL); request = init;
    return jsonResponse({ access_token: "access", refresh_token: "refresh", expires_in: 3600, scope: `openid ${GOOGLE_BUSINESS_SCOPE}` });
  });
  assert.equal(tokens.accessToken, "access"); assert.equal(tokens.refreshToken, "refresh");
  assert.ok(request?.body?.toString().includes("grant_type=authorization_code"));
  await assert.rejects(exchangeGoogleCode("test-code", async () => jsonResponse({ access_token: "access", scope: "openid email" })), /did not grant/);
});
test("refresh preserves the previous refresh token when Google omits a replacement", async () => {
  let request: RequestInit | undefined;
  const tokens = await refreshGoogleAccessToken("original-refresh", async (_url, init) => { request = init; return jsonResponse({ access_token: "new-access", expires_in: 3600, scope: GOOGLE_BUSINESS_SCOPE }); });
  assert.equal(tokens.refreshToken, "original-refresh");
  assert.ok(request?.body?.toString().includes("grant_type=refresh_token"));
});
test("revoked OAuth refresh fails closed with a reconnect instruction", async () => {
  await assert.rejects(refreshGoogleAccessToken("revoked", async () => jsonResponse({ error: "invalid_grant" }, 400)), /revoked|expired/);
});
test("account and location lists validate resource ownership and use verified pagination contracts", async () => {
  const calls: string[] = [];
  const accounts = await listGoogleAccounts("access", async (url) => {
    calls.push(url.toString());
    if (calls.length === 1) return jsonResponse({ accounts: [account], nextPageToken: "next" });
    assert.ok(url.toString().includes("pageToken=next")); return jsonResponse({ accounts: [{ name: "accounts/789", accountName: "Other" }] });
  });
  assert.equal(accounts.length, 2);
  let locationPages = 0;
  const locations = await listGoogleLocations("access", account.name, async (url) => {
    assert.ok(url.toString().includes("readMask=name%2Ctitle%2CwebsiteUri")); assert.ok(url.toString().includes("pageSize=100"));
    locationPages += 1;
    return jsonResponse(locationPages === 1 ? { locations: [location], nextPageToken: "more" } : { locations: [] });
  });
  assert.equal(locations[0].title, "Verified HQ");
  await assert.rejects(listGoogleLocations("access", "accounts/evil", async () => jsonResponse({ locations: [] })), /valid Google account/);
});
test("review responses preserve Google ratings and deduplicate external IDs within a page", () => {
  const page = parseGoogleReviewPage({ reviews: [review, { ...review, starRating: "FOUR" }], averageRating: 5, totalReviewCount: 1 });
  assert.equal(page.reviews.length, 1); assert.equal(ratingMap[page.reviews[0].starRating], 5);
  assert.equal(page.averageRating, 5); assert.equal(page.totalReviewCount, 1);
  assert.throws(() => parseGoogleReviewPage({ reviews: [{ ...review, starRating: "SIX" }] }));
});
test("review synchronization follows page tokens, caps page size at 50, and never imports local first-party rows", async () => {
  const calls: string[] = [];
  const result = await listGoogleReviews("access", location.name, async (url) => {
    calls.push(url.toString());
    assert.ok(url.toString().includes("pageSize=50")); assert.ok(url.toString().includes("orderBy=updateTime+desc"));
    return jsonResponse(calls.length === 1 ? { reviews: [review], nextPageToken: "next" } : { reviews: [{ ...review, name: review.name + "2", reviewId: "abc2" }], averageRating: 4.5, totalReviewCount: 2 });
  });
  assert.equal(calls.length, 2); assert.ok(calls[1].includes("pageToken=next"));
  assert.equal(result.complete, true); assert.equal(result.pages.flatMap((page) => page.reviews).length, 2);
  assert.equal("source" in result.pages[0].reviews[0], false);
});
test("partial pagination is explicitly reported instead of pretending every review synced", async () => {
  const result = await listGoogleReviews("access", location.name, async () => jsonResponse({ reviews: [review], nextPageToken: "next" }), 1);
  assert.equal(result.complete, false); assert.equal(result.pages.length, 1);
});
test("Google 403 approval errors and 429 rate limits are surfaced safely", async () => {
  let attempts = 0;
  await assert.rejects(listGoogleReviews("access", location.name, async () => {
    attempts++; return jsonResponse({ error: { message: "PERMISSION_DENIED private details" } }, 403);
  }), /not been approved/);
  assert.equal(attempts, 1);
  const result = await listGoogleReviews("access", location.name, async () => {
    attempts++;
    return attempts < 3 ? new Response("{}", { status: 429, headers: { "Retry-After": "0" } }) : jsonResponse({ reviews: [review] });
  });
  assert.equal(result.pages[0].reviews.length, 1); assert.equal(attempts, 3);
});
