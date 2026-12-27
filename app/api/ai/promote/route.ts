import { proAlerts } from "@/lib/review-triage";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner, ownsReviewInbox } from "@/lib/auth";
import { aiPromote } from "@/lib/ai";
import { aiPromoteSchema } from "@/lib/validation";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to use AI promotion tools.", 401);
    const limit = rateLimit(`ai-promote:${user.id}:${clientIp(request)}`, 40, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("Too many generations. Try again later.", 429);
    const input = aiPromoteSchema.parse(await request.json());
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, input.businessId))) {
      return apiError("You do not have access to this business.", 403);
    }
    const [business] = await db
      .select()
      .from(businesses)
      .where(eq(businesses.id, input.businessId))
      .limit(1);
    if (!business) return apiError("Business not found.", 404);

    if (input.kind === "reply" && (!proAlerts(business) || !(await ownsReviewInbox(user.id, business.id)))) {
      return apiError("AI reply drafts are available to Business Pro owners.",403);
    }

    const result = await aiPromote({
      business,
      kind: input.kind,
      tone: input.tone,
      platform: input.platform,
      context: input.context,
    });
    return apiOk(result);
  } catch (error) {
    return handleApiError(error);
  }
}
