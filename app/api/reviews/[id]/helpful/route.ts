import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { reviewHelpful, reviews } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to mark a review helpful.", 401);
    const { id } = await params;
    const [review] = await db.select({ id: reviews.id }).from(reviews).where(eq(reviews.id, id)).limit(1);
    if (!review) return apiError("Review not found.", 404);

    try {
      await db.insert(reviewHelpful).values({ reviewId: id, userId: user.id });
      await db
        .update(reviews)
        .set({ helpfulCount: sql`${reviews.helpfulCount} + 1` })
        .where(eq(reviews.id, id));
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (!message.includes("Duplicate")) throw error;
    }
    const [updated] = await db
      .select({ helpfulCount: reviews.helpfulCount })
      .from(reviews)
      .where(eq(reviews.id, id))
      .limit(1);
    return apiOk({ helpfulCount: updated?.helpfulCount ?? 0 });
  } catch (error) {
    return handleApiError(error);
  }
}
