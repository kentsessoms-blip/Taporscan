import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { businessViews, businesses } from "@/lib/db/schema";
import { apiError, apiOk, handleApiError } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { businessId?: string; source?: string; sessionId?: string };
    if (!body.businessId) return apiError("businessId is required.", 400);
    const [business] = await db
      .select({ id: businesses.id })
      .from(businesses)
      .where(eq(businesses.id, body.businessId))
      .limit(1);
    if (!business) return apiError("Business not found.", 404);
    await db.insert(businessViews).values({
      businessId: body.businessId,
      sessionId: body.sessionId?.slice(0, 64) ?? null,
      source: (body.source ?? "profile").slice(0, 40),
    });
    await db
      .update(businesses)
      .set({ views: sql`${businesses.views} + 1` })
      .where(eq(businesses.id, body.businessId));
    return apiOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
