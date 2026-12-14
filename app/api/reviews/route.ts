import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, reviewInvitations, reviews } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validation";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";
import { recalculateBusiness } from "@/lib/business";
import { getBusinessReviews } from "@/lib/queries";
import { sendReviewAlert } from "@/lib/notifications";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const businessId = url.searchParams.get("businessId");
    if (!businessId) return apiError("businessId is required.", 400);
    const rows = await getBusinessReviews(businessId, 50);
    return apiOk({ reviews: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`review:${clientIp(request)}`, 5, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("Too many reviews from this connection. Try again later.", 429);
    const user = await getCurrentUser();
    const input = reviewSchema.parse(await request.json());

    const [business] = await db
      .select({ id: businesses.id, name: businesses.name, status: businesses.status })
      .from(businesses)
      .where(eq(businesses.id, input.businessId))
      .limit(1);
    if (!business || business.status !== "ACTIVE") return apiError("Business not found.", 404);

    if (!user && (!input.authorName || !input.authorEmail)) {
      return apiError("Enter your name and email to leave a review.", 422);
    }

    if (user) {
      const [existing] = await db
        .select({ id: reviews.id })
        .from(reviews)
        .where(and(eq(reviews.businessId, input.businessId), eq(reviews.userId, user.id)))
        .limit(1);
      if (existing) return apiError("You have already reviewed this business.", 409);
    }

    const status = process.env.REVIEW_MODERATION === "all" ? "PENDING" : "PUBLISHED";
    const [record] = await db
      .insert(reviews)
      .values({
        businessId: input.businessId,
        userId: user?.id ?? null,
        authorName: user?.name ?? input.authorName!,
        authorEmail: user?.email ?? input.authorEmail ?? null,
        rating: input.rating,
        title: input.title,
        body: input.body,
        photos: input.photos ?? [],
        jobType: input.jobType,
        source: "TAPORSCAN",
        verifiedVisit: input.verifiedVisit ?? Boolean(user),
        visitedAt: input.visitedAt || null,
        status,
        helpfulCount: 0,
      })
      .$returningId();

    if (input.invitationToken) {
      await db
        .update(reviewInvitations)
        .set({ status: "COMPLETED", reviewId: record.id, completedAt: new Date() })
        .where(
          and(
            eq(reviewInvitations.token, input.invitationToken),
            eq(reviewInvitations.businessId, input.businessId),
          ),
        );
    }

    await recalculateBusiness(input.businessId);
    if (status === "PUBLISHED") {
      await sendReviewAlert({
        businessId: business.id,
        businessName: business.name,
        rating: input.rating,
        authorName: user?.name ?? input.authorName ?? "A customer",
        reviewBody: input.body,
      }).catch((error) => console.error("Review alert failed:", error));
    }
    const [review] = await db.select().from(reviews).where(eq(reviews.id, record.id)).limit(1);
    return apiOk(
      {
        review,
        message:
          status === "PENDING"
            ? "Your review is in moderation. It will appear once approved."
            : "Your review is live. Thank you for helping the next neighbor.",
      },
      201,
    );
  } catch (error) {
    return handleApiError(error);
  }
}
