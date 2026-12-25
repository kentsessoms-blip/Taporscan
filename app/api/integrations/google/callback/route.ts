import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { apiError, handleApiError } from "@/lib/api";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { db } from "@/lib/db";
import { auditLogs, businesses } from "@/lib/db/schema";
import { completeGoogleOAuthCallback } from "@/lib/google-sync";
import { googleOAuthConfigured, verifyGoogleOAuthState } from "@/lib/google-provider";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const state = url.searchParams.get("state") ?? "";
  const cookieStore = await cookies();
  const nonce = cookieStore.get("tos_google_oauth")?.value ?? "";
  cookieStore.delete("tos_google_oauth");
  let verified: Awaited<ReturnType<typeof verifyGoogleOAuthState>> = null;
  try {
    verified = await verifyGoogleOAuthState(state);
    const stateNonce = Buffer.from(verified?.nonce ?? "");
    const cookieNonce = Buffer.from(nonce);
    if (!stateNonce.length || stateNonce.length !== cookieNonce.length || !timingSafeEqual(stateNonce, cookieNonce)) {
      return apiError("Google OAuth session does not match. Start the connection again.", 400);
    }
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in again before connecting Google.", 401);
    if (!googleOAuthConfigured()) return apiError("Google OAuth is not configured.", 503);
    if (url.searchParams.get("error")) return apiError("Google authorization was cancelled or denied. No account was connected.", 400);
    const code = url.searchParams.get("code") ?? "";
    if (!code || code.length > 4096) return apiError("Google did not return an authorization code. Start again.", 400);
    const businessId = await completeGoogleOAuthCallback(state, code, user, isBusinessOwner);
    await db.insert(auditLogs).values({ userId: user.id, action: "google.callback_success", entity: "business", entityId: businessId, details: { redirectUriMatched: true } });
    const origin = (process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin).replace(/\/$/, "");
    return Response.redirect(`${origin}/dashboard/settings?business=${encodeURIComponent(businessId)}&google=connected`, 303);
  } catch (error) {
    const [business] = verified ? await db.select({ slug: businesses.slug }).from(businesses).where(eq(businesses.id, verified.businessId)).limit(1) : [];
    if (business) {
      const user = await getCurrentUser().catch(() => null);
      if (user) await db.insert(auditLogs).values({ userId: user.id, action: "google.callback_failed", entity: "business", entityId: verified!.businessId, details: { message: error instanceof Error ? error.message.slice(0, 200) : "OAuth failed" } }).catch(() => undefined);
      const origin = (process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin).replace(/\/$/, "");
      return Response.redirect(`${origin}/dashboard/settings?business=${encodeURIComponent(verified!.businessId)}&google=error`, 303);
    }
    return handleApiError(error);
  }
}
