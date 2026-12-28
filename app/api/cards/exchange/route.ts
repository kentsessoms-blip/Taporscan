import { and, eq } from "drizzle-orm";
import { apiError, apiOk, clientIp, rateLimit } from "@/lib/api";
import { db } from "@/lib/db";
import { businesses, digitalCards, leads } from "@/lib/db/schema";
import { normalizeExchange, saveCardExchange } from "@/lib/card-contacts";

export const dynamic = "force-dynamic";

/** A deliberate visitor submission. No invitations, alerts, review events or external messages. */
export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return apiError("Use the contact exchange form.", 415);
  }
  if (!rateLimit("card-exchange:" + clientIp(request), 8, 60 * 60 * 1000).allowed) {
    return apiError("Too many requests. Please try again later.", 429);
  }
  if (Number(request.headers.get("content-length") ?? 0) > 12000) return apiError("Form is too large.", 413);
  let input: ReturnType<typeof normalizeExchange>;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 12000) return apiError("Form is too large.", 413);
    input = normalizeExchange(JSON.parse(raw));
  } catch (error) {
    return apiError(error instanceof SyntaxError ? "Check the form and try again." : (error instanceof Error ? error.message : "Check the form."), 422);
  }
  try {
    const id = await saveCardExchange(input, {
      async activeCardBusiness(slug) {
        const [row] = await db.select({ id: businesses.id })
          .from(digitalCards).innerJoin(businesses, eq(businesses.id, digitalCards.businessId))
          .where(and(eq(digitalCards.slug, slug), eq(businesses.status, "ACTIVE"))).limit(1);
        return row?.id ?? null;
      },
      async insert(record) {
        const [created] = await db.insert(leads).values(record).$returningId();
        return created.id;
      },
    });
    if (!id) return apiError("This digital card is no longer available.", 404);
    return apiOk({ message: "Your details were saved to the business's private contact inbox." }, 201);
  } catch {
    // Do not write visitor names, email addresses, phone numbers or notes to logs.
    console.error("Digital card exchange could not be saved.");
    return apiError("Could not save your details. Try again later.", 500);
  }
}
