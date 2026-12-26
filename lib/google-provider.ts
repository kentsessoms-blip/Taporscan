import { absoluteUrl } from "@/lib/utils";
import { z } from "zod";
import { SignJWT, jwtVerify } from "jose";
import { encryptionConfigured } from "@/lib/crypto";

export const GOOGLE_BUSINESS_SCOPE = "https://www.googleapis.com/auth/business.manage";
export const GOOGLE_OAUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GOOGLE_ACCOUNTS_URL = "https://mybusinessaccountmanagement.googleapis.com/v1/accounts";
export const GOOGLE_LOCATIONS_URL = "https://mybusinessbusinessinformation.googleapis.com/v1";
export const GOOGLE_REVIEWS_URL = "https://mybusiness.googleapis.com/v4";
export const GOOGLE_CACHE_DAYS = 30;
const ACCOUNT_PATTERN = /^accounts\/\d+$/;
const LOCATION_PATTERN = /^accounts\/\d+\/locations\/[A-Za-z0-9_-]+$/;

export function googleOAuthConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && encryptionConfigured());
}
export function googleReviewSyncEnabled() {
  return googleOAuthConfigured() && process.env.GOOGLE_REVIEW_SYNC_ENABLED === "true";
}
export function googleRedirectUri() {
  if (process.env.GOOGLE_OAUTH_REDIRECT_URI) return process.env.GOOGLE_OAUTH_REDIRECT_URI.replace(/\/$/, "");
  return absoluteUrl("/api/integrations/google/callback");
}
function oauthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured.");
  return new TextEncoder().encode(secret);
}
export async function createGoogleOAuthState(input: { businessId: string; userId: string; nonce: string }) {
  return new SignJWT({ businessId: input.businessId, nonce: input.nonce })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(input.userId).setAudience("taporscan-google-oauth").setIssuedAt().setExpirationTime("10m")
    .sign(oauthSecret());
}
export async function verifyGoogleOAuthState(state: string) {
  try {
    const { payload } = await jwtVerify(state, oauthSecret(), { algorithms: ["HS256"], audience: "taporscan-google-oauth" });
    if (!payload.sub || typeof payload.businessId !== "string" || typeof payload.nonce !== "string") return null;
    return { businessId: payload.businessId, userId: payload.sub, nonce: payload.nonce };
  } catch {
    return null;
  }
}
export function googleAuthorizationUrl(state: string) {
  if (!googleOAuthConfigured()) throw new Error("Google OAuth is not configured.");
  const url = new URL(GOOGLE_OAUTH_URL);
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri(), response_type: "code",
    scope: `openid email ${GOOGLE_BUSINESS_SCOPE}`,
    access_type: "offline", prompt: "consent", include_granted_scopes: "true", state,
  }).toString();
  return url.toString();
}

const tokenSchema = z.object({
  access_token: z.string().min(1), refresh_token: z.string().min(1).optional(),
  expires_in: z.coerce.number().positive().max(86_400).default(3600),
  scope: z.string().optional(),
});
export type GoogleTokens = { accessToken: string; refreshToken: string | null; expiresAt: Date; scopes: string };
export async function exchangeGoogleCode(code: string, fetchImpl: typeof fetch = fetch): Promise<GoogleTokens> {
  if (!googleOAuthConfigured()) throw new Error("Google OAuth is not configured.");
  const response = await fetchImpl(GOOGLE_TOKEN_URL, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: googleRedirectUri(), grant_type: "authorization_code" }),
    signal: AbortSignal.timeout(15_000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(googleError(response.status, payload));
  return validateTokens(tokenSchema.parse(payload), null);
}
export async function refreshGoogleAccessToken(refreshToken: string, fetchImpl: typeof fetch = fetch): Promise<GoogleTokens> {
  if (!googleOAuthConfigured()) throw new Error("Google OAuth is not configured.");
  const response = await fetchImpl(GOOGLE_TOKEN_URL, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ refresh_token: refreshToken, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, grant_type: "refresh_token" }),
    signal: AbortSignal.timeout(15_000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = googleError(response.status, payload);
    if (payload && typeof payload === "object" && "error" in payload && payload.error === "invalid_grant") throw new Error("Google authorization was revoked or expired. Reconnect the business.");
    throw new Error(error);
  }
  return validateTokens(tokenSchema.parse(payload), refreshToken);
}
function validateTokens(input: z.infer<typeof tokenSchema>, previousRefresh: string | null): GoogleTokens {
  const scopes = input.scope ?? "";
  if (scopes && !scopes.split(/\s+/).includes(GOOGLE_BUSINESS_SCOPE)) throw new Error("Google did not grant Business Profile management permission. Reconnect and allow that scope.");
  return { accessToken: input.access_token, refreshToken: input.refresh_token ?? previousRefresh, expiresAt: new Date(Date.now() + input.expires_in * 1000), scopes };
}
function googleError(status: number, payload: unknown) {
  if (status === 401) return "Google authorization expired. Reconnect the business.";
  if (status === 403) return "Google Business Profile API access has not been approved for this project. Check API access and reconnect.";
  if (status === 429) return "Google API quota exceeded. Try again after the quota resets.";
  if (status === 404) return "The Google location was not found or is not verified. Re-select your location.";
  if (payload && typeof payload === "object" && "error" in payload) {
    const error = payload.error;
    if (error && typeof error === "object" && "message" in error && typeof error.message === "string") return `Google API error: ${error.message.slice(0, 240)}`;
  }
  return `Google API request failed with status ${status}.`;
}
export class GoogleRequestError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}
export async function googleRequest<T>(url: string, accessToken: string, init: RequestInit = {}, fetchImpl: typeof fetch = fetch): Promise<T> {
  if (!url.startsWith("https://")) throw new Error("Invalid Google API endpoint.");
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetchImpl(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${accessToken}` }, signal: AbortSignal.timeout(20_000) });
      const payload = await response.json().catch(() => null);
      if (response.ok) return payload as T;
      lastError = new GoogleRequestError(googleError(response.status, payload), response.status);
      if (response.status !== 429 && response.status < 500) throw lastError;
      if (attempt < 2) {
        const retryAfter = Number(response.headers.get("retry-after"));
        const delay = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(30_000, retryAfter * 1000) : Math.min(8_000, 500 * 2 ** attempt + Math.random() * 500);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    } catch (error) {
      lastError = error;
      if (error instanceof GoogleRequestError) throw error;
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Google API request failed.");
}
const accountsSchema = z.object({ accounts: z.array(z.object({ name: z.string().regex(ACCOUNT_PATTERN), accountName: z.string().optional() })).default([]), nextPageToken: z.string().optional() });
export async function listGoogleAccounts(accessToken: string, fetchImpl: typeof fetch = fetch) {
  const accounts: { resource: string; name: string }[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < 5; page += 1) {
    const query = new URLSearchParams({ pageSize: "20", ...(pageToken ? { pageToken } : {}) });
    const data = accountsSchema.parse(await googleRequest(`${GOOGLE_ACCOUNTS_URL}?${query}`, accessToken, {}, fetchImpl));
    accounts.push(...data.accounts.map((account) => ({ resource: account.name, name: account.accountName ?? account.name })));
    pageToken = data.nextPageToken;
    if (!pageToken) return accounts;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("Too many Google accounts. Ask an administrator to configure a single account.");
}
// Business Information v1 returns locations/{id}. Reviews v4 needs the
// selected account prefixed to the location. Never accept a different parent.
const locationsSchema = z.object({ locations: z.array(z.object({ name: z.string().regex(/^(?:accounts\/\d+\/)?locations\/[A-Za-z0-9_-]+$/), title: z.string().optional(), websiteUri: z.string().optional() })).default([]), nextPageToken: z.string().optional() });
export async function listGoogleLocations(accessToken: string, accountResource: string, fetchImpl: typeof fetch = fetch) {
  if (!ACCOUNT_PATTERN.test(accountResource)) throw new Error("Select a valid Google account.");
  const locations: { resource: string; title: string; website: string | null }[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < 10; page += 1) {
    const query = new URLSearchParams({ pageSize: "100", readMask: "name,title,websiteUri", ...(pageToken ? { pageToken } : {}) });
    const data = locationsSchema.parse(await googleRequest(`${GOOGLE_LOCATIONS_URL}/${accountResource}/locations?${query}`, accessToken, {}, fetchImpl));
    for (const location of data.locations) {
      const resource = location.name.startsWith("locations/") ? `${accountResource}/${location.name}` : location.name;
      if (!resource.startsWith(`${accountResource}/locations/`)) throw new Error("Google location belongs to a different account.");
      locations.push({ resource, title: location.title ?? "Unnamed Google location", website: location.websiteUri ?? null });
    }
    pageToken = data.nextPageToken;
    if (!pageToken) return locations;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("Too many Google locations to list. Choose another account.");
}
export const ratingMap: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
const reviewSchema = z.object({
  name: z.string().regex(/^accounts\/\d+\/locations\/[A-Za-z0-9_-]+\/reviews\/[^/\s]+$/).max(500),
  reviewId: z.string().min(1).max(200),
  reviewer: z.object({ displayName: z.string().optional(), profilePhotoUrl: z.string().optional(), isAnonymous: z.boolean().optional() }).optional(),
  starRating: z.string().refine((rating) => Boolean(ratingMap[rating]), "Unknown Google star rating"),
  comment: z.string().optional(), createTime: z.string().optional(), updateTime: z.string().optional(),
  reviewReply: z.object({ comment: z.string().optional(), updateTime: z.string().optional() }).optional(),
  reviewReplyUrl: z.string().optional(),
});
export type GoogleReview = z.infer<typeof reviewSchema>;
export type GoogleReviewPage = { reviews: GoogleReview[]; averageRating?: number; totalReviewCount?: number; nextPageToken?: string };
const reviewPageSchema = z.object({ reviews: z.array(reviewSchema).default([]), averageRating: z.number().min(1).max(5).optional(), totalReviewCount: z.number().int().min(0).optional(), nextPageToken: z.string().optional() });
export function parseGoogleReviewPage(payload: unknown): GoogleReviewPage {
  const parsed = reviewPageSchema.parse(payload);
  const unique = new Map<string, GoogleReview>();
  for (const review of parsed.reviews) if (!unique.has(review.name)) unique.set(review.name, review);
  return { ...parsed, reviews: Array.from(unique.values()) };
}
export async function listGoogleReviews(accessToken: string, locationResource: string, fetchImpl: typeof fetch = fetch, maxPages = 5, resume?: string) {
  if (!LOCATION_PATTERN.test(locationResource)) throw new Error("Select an authorized Google location first.");
  const pages: GoogleReviewPage[] = [];
  let pageToken = resume;
  for (let page = 0; page < maxPages; page += 1) {
    const query = new URLSearchParams({ pageSize: "50", orderBy: "updateTime desc", ...(pageToken ? { pageToken } : {}) });
    const data = parseGoogleReviewPage(await googleRequest(`${GOOGLE_REVIEWS_URL}/${locationResource}/reviews?${query}`, accessToken, {}, fetchImpl));
    if (data.reviews.some(review => !review.name.startsWith(`${locationResource}/reviews/`))) {
      throw new Error("A Google review belongs to a different location.");
    }
    pages.push(data);
    pageToken = data.nextPageToken;
    if (!pageToken) return { pages, complete: true };
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return { pages, complete: false, nextPageToken: pageToken };
}
