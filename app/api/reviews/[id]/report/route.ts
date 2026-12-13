import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { reviewReports, reviews } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { reportSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to report a review.", 401);
    const { id } = await params;
    const input = reportSchema.parse(await request.json());
    const [review] = await db.select({ id: reviews.id }).from(reviews).where(eq(reviews.id, id)).limit(1);
    if (!review) return apiError("Review not found.", 404);
    await db.insert(reviewReports).values({
      reviewId: id,
      userId: user.id,
      reason: input.reason,
      details: input.details,
    });
    return apiOk({ message: "Report received. A moderator will review it." }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
