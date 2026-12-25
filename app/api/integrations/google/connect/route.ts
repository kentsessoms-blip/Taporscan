import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { db } from "@/lib/db";
import { businesses } from "@/lib/db/schema";
import { createGoogleOAuthState, googleAuthorizationUrl, googleOAuthConfigured } from "@/lib/google-provider";

export async function GET(request: Request) {
  try {
    if (!googleOAuthConfigured()) return apiError("Google OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and INTEGRATION_ENCRYPTION_KEY on the server.", 503);
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to connect Google Business Profile.", 401);
    const businessId = new URL(request.url).searchParams.get("businessId") ?? "";
    if (!businessId || businessId.length > 32) return apiError("businessId is required.", 400);
    const [business] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
    if (!business) return apiError("Business not found.", 404);
    if (business.isDemo) return apiError("Demonstration businesses cannot connect API accounts.", 409);
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, business.id))) return apiError("You do not have access to this business.", 403);
    const nonce = randomBytes(24).toString("base64url");
    const state = await createGoogleOAuthState({ businessId, userId: user.id, nonce });
    const secure = process.env.COOKIE_SECURE === "true";
    (await cookies()).set("tos_google_oauth", nonce, {
      httpOnly: true, secure, sameSite: "lax", path: "/api/integrations/google", maxAge: 600,
    });
    return apiOk({ authorizationUrl: googleAuthorizationUrl(state), redirectUri: process.env.GOOGLE_OAUTH_REDIRECT_URI || `${(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "")}/api/integrations/google/callback` });
  } catch (error) { return handleApiError(error); }
}
