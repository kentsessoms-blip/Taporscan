import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, tapScoreSnapshots } from "@/lib/db/schema";
import { getReviewSummary } from "@/lib/queries";
import { calculateTapScore } from "@/lib/tapscore";

export async function recalculateBusiness(businessId: string) {
  const [business] = await db
    .select()
    .from(businesses)
    .where(eq(businesses.id, businessId))
    .limit(1);
  if (!business) return null;

  const summary = await getReviewSummary(businessId);
  const result = calculateTapScore({
    business,
    ratingAvg: summary.ratingAvg,
    reviewCount: summary.total,
    responseRate: summary.responseRate,
    avgResponseHours: summary.avgResponseHours,
    recentReviewCount: summary.recent,
  });

  await db
    .update(businesses)
    .set({
      ratingAvg: summary.ratingAvg.toFixed(1),
      reviewCount: summary.total,
      responseRate: summary.responseRate,
      avgResponseHours: summary.avgResponseHours,
      tapScore: result.score,
    })
    .where(eq(businesses.id, businessId));

  if (business.tapScore !== result.score) {
    await db.insert(tapScoreSnapshots).values({
      businessId,
      score: result.score,
      breakdown: result.breakdown,
    });
  }

  return { ...summary, tapScore: result.score, breakdown: result.breakdown };
}
