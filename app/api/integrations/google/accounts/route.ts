import { eq } from "drizzle-orm";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { db } from "@/lib/db";
import { businesses } from "@/lib/db/schema";
import { getGoogleDirectory } from "@/lib/google-sync";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to list Google locations.", 401);
    const businessId = new URL(request.url).searchParams.get("businessId") ?? "";
    if (!businessId || businessId.length > 32) return apiError("businessId is required.", 400);
    const [business] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
    if (!business) return apiError("Business not found.", 404);
    if (business.isDemo) return apiError("Demonstration businesses cannot connect API accounts.", 409);
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, business.id))) return apiError("You do not have access to this business.", 403);
    const limit = rateLimit(`google-accounts:${user.id}:${clientIp(request)}`, 10, 60_000);
    if (!limit.allowed) return apiError("Too many location requests. Try again in one minute.", 429);
    return apiOk(await getGoogleDirectory(businessId));
  } catch (error) {
    if (error instanceof Error) return apiError(error.message, 422);
    return handleApiError(error);
  }
}
