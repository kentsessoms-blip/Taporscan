import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { digitalCards } from "@/lib/db/schema";
import { apiError, apiOk, handleApiError } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { cardId?: string };
    if (!body.cardId) return apiError("cardId is required.", 400);
    await db
      .update(digitalCards)
      .set({ views: sql`${digitalCards.views} + 1` })
      .where(eq(digitalCards.id, body.cardId));
    return apiOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
