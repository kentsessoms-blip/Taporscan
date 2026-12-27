import { scheduleReviewAlert } from "@/lib/review-alerts";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, reviews } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { recalculateBusiness } from "@/lib/business";

const schema = z.object({ status: z.enum(["PUBLISHED", "PENDING", "HIDDEN", "REMOVED"]), notes: z.string().trim().max(1000).optional() });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const { id } = await params;
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id)).limit(1);
    if (!review) return apiError("Review not found.", 404);
    const input = schema.parse(await request.json());
    await db.update(reviews).set({ status: input.status }).where(eq(reviews.id, id));
    if (input.status === "PUBLISHED" && review.status !== "PUBLISHED" && review.source === "TAPORSCAN") {
      scheduleReviewAlert(id);
    }
    await recalculateBusiness(review.businessId);
    await db.insert(auditLogs).values({ userId: user.id, action: `review.${input.status.toLowerCase()}`, entity: "review", entityId: id, details: { businessId: review.businessId, notes: input.notes ?? null } });
    return apiOk({ message: `Review marked ${input.status.toLowerCase()}.` });
  } catch (error) {
    return handleApiError(error);
  }
}
