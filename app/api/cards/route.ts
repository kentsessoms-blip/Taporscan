import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, businesses, digitalCards } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { cardSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { slugify } from "@/lib/utils";

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to edit your card.", 401) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
    return { error: apiError("You do not have access to this business.", 403) };
  }
  return { user };
}

export async function GET(request: Request) {
  try {
    const businessId = new URL(request.url).searchParams.get("businessId");
    if (!businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(businessId);
    if (auth.error) return auth.error;
    const [card] = await db.select().from(digitalCards).where(eq(digitalCards.businessId, businessId)).limit(1);
    return apiOk({ card: card ?? null });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { businessId?: string };
    if (!body.businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(body.businessId);
    if (auth.error) return auth.error;
    const input = cardSchema.parse(body);
    const [business] = await db.select().from(businesses).where(eq(businesses.id, body.businessId)).limit(1);
    if (!business) return apiError("Business not found.", 404);
    const [existing] = await db.select().from(digitalCards).where(eq(digitalCards.businessId, business.id)).limit(1);
    const values = {
      headline: input.headline,
      bio: input.bio,
      phone: input.phone ?? business.phone,
      email: input.email ?? business.email,
      website: input.website ?? business.website,
      socialLinks: input.socialLinks ?? business.socialLinks ?? [],
      theme: input.theme,
    };
    if (existing) {
      await db.update(digitalCards).set(values).where(eq(digitalCards.id, existing.id));
    } else {
      const base = slugify(business.name) || business.slug;
      let slug = base;
      for (let attempt = 0; attempt < 20; attempt += 1) {
        const [conflict] = await db.select({ id: digitalCards.id }).from(digitalCards).where(eq(digitalCards.slug, slug)).limit(1);
        if (!conflict) break;
        slug = `${base}-${attempt + 2}`;
      }
      await db.insert(digitalCards).values({ businessId: business.id, slug, ...values });
    }
    const [card] = await db.select().from(digitalCards).where(eq(digitalCards.businessId, business.id)).limit(1);
    await db.insert(auditLogs).values({
      userId: auth.user!.id,
      action: existing ? "card.updated" : "card.created",
      entity: "digital_card",
      entityId: card.id,
      details: { businessId: business.id },
    });
    return apiOk({ card, message: "Digital card saved." }, existing ? 200 : 201);
  } catch (error) {
    return handleApiError(error);
  }
}
