import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, reviewClicks } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

const trackSchema = z.object({
  businessId: z.string().min(1).max(32),
  platform: z.string().trim().min(1).max(60),
  source: z.enum(["PROFILE", "CARD", "REVIEW_HQ"]).default("PROFILE"),
});

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`review-track:${clientIp(request)}`, 120, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("Too many review-link clicks. Try again later.", 429);
    const input = trackSchema.parse(await request.json());
    const [business] = await db
      .select({ id: businesses.id })
      .from(businesses)
      .where(eq(businesses.id, input.businessId))
      .limit(1);
    if (!business) return apiError("Business not found.", 404);
    const user = await getCurrentUser();
    await db.insert(reviewClicks).values({
      businessId: business.id,
      platform: input.platform,
      source: input.source,
      userId: user?.id ?? null,
    });
    return apiOk({ tracked: true });
  } catch (error) {
    return handleApiError(error);
  }
}
