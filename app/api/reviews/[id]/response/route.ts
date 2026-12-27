import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { reviewResponses, reviews } from "@/lib/db/schema";
import { getCurrentUser, ownsReviewInbox } from "@/lib/auth";
import { responseSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { recalculateBusiness } from "@/lib/business";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to respond.", 401);
    const { id } = await params;
    const input = responseSchema.parse(await request.json());
    const [review] = await db
      .select({ id: reviews.id, businessId: reviews.businessId, status: reviews.status })
      .from(reviews)
      .where(eq(reviews.id, id))
      .limit(1);
    if (!review || review.status !== "PUBLISHED") return apiError("Review not found.", 404);
    if (!(await ownsReviewInbox(user.id, review.businessId))) {
      return apiError("You do not have access to this business.", 403);
    }

    await db
      .insert(reviewResponses)
      .values({
        reviewId: id,
        businessId: review.businessId,
        userId: user.id,
        body: input.body,
      })
      .onDuplicateKeyUpdate({ set: { body: input.body, userId: user.id, updatedAt: new Date() } });

    await recalculateBusiness(review.businessId);
    const [response] = await db
      .select()
      .from(reviewResponses)
      .where(eq(reviewResponses.reviewId, id))
      .limit(1);
    return apiOk({ response, message: "Response published." });
  } catch (error) {
    return handleApiError(error);
  }
}
