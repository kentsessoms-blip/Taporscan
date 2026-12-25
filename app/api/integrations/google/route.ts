import { z } from "zod";
import { eq } from "drizzle-orm";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { db } from "@/lib/db";
import { businesses } from "@/lib/db/schema";
import { googleOAuthConfigured, googleReviewSyncEnabled } from "@/lib/google-provider";
import { getGoogleConnection, publicGoogleConnection, revokeGoogleConnection, selectGoogleLocation, syncGoogleReviews } from "@/lib/google-sync";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("select_location"), businessId: z.string().min(1).max(32), accountResource: z.string().regex(/^accounts\/\d+$/), locationResource: z.string().regex(/^accounts\/\d+\/locations\/[A-Za-z0-9_-]+$/).max(160) }),
  z.object({ action: z.literal("sync"), businessId: z.string().min(1).max(32) }),
  z.object({ action: z.literal("disconnect"), businessId: z.string().min(1).max(32) }),
]);
async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to manage Google Business Profile.", 401) };
  const [business] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
  if (!business) return { error: apiError("Business not found.", 404) };
  if (business.isDemo) return { error: apiError("Demonstration businesses cannot connect API accounts.", 409) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, business.id))) return { error: apiError("You do not have access to this business.", 403) };
  return { user, business };
}
export async function GET(request: Request) {
  try {
    const businessId = new URL(request.url).searchParams.get("businessId") ?? "";
    if (!businessId || businessId.length > 32) return apiError("businessId is required.", 400);
    const auth = await authorize(businessId);
    if ("error" in auth) return auth.error;
    return apiOk({ oauthConfigured: googleOAuthConfigured(), syncEnabled: googleReviewSyncEnabled(), connection: publicGoogleConnection(await getGoogleConnection(businessId)) });
  } catch (error) { return handleApiError(error); }
}
export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    if (input.action === "disconnect") {
      await revokeGoogleConnection(input.businessId, auth.user.id);
      return apiOk({ message: "Google disconnected. Encrypted tokens and the temporary review copy were deleted. Revoke Google access separately in your Google account if desired." });
    }
    if (!googleOAuthConfigured()) return apiError("Google OAuth is not configured.", 503);
    const limit = input.action === "sync" ? rateLimit(`google-sync:${auth.business.id}:${clientIp(request)}`, 10, 60_000) : rateLimit(`google-location:${auth.user.id}`, 20, 60_000);
    if (!limit.allowed) return apiError("Too many requests. Try again in one minute.", 429);
    if (input.action === "select_location") {
      await selectGoogleLocation({ businessId: input.businessId, userId: auth.user.id, accountResource: input.accountResource, locationResource: input.locationResource });
      return apiOk({ message: "Google location selected. Run synchronization to refresh the temporary review view." });
    }
    const result = await syncGoogleReviews(input.businessId);
    return apiOk({ ...result, message: result.complete ? "Google reviews synchronized to the encrypted temporary view." : "Partial Google sync completed. Run again to continue through all reviews." });
  } catch (error) {
    if (error instanceof Error) return apiError(error.message, 422);
    return handleApiError(error);
  }
}
