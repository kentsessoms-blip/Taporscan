import { db } from "@/lib/db";
import { aiSearches } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { aiSearch, type AiCandidate } from "@/lib/ai";
import { searchBusinesses } from "@/lib/queries";
import { aiSearchSchema } from "@/lib/validation";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`ai-search:${clientIp(request)}`, 30, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("AI search is temporarily rate-limited. Try keyword search.", 429);
    const input = aiSearchSchema.parse(await request.json());

    let result = await searchBusinesses({
      q: input.query,
      city: input.city || undefined,
      category: input.category || undefined,
      perPage: 8,
    });
    if (result.rows.length < 3 && (input.city || input.category)) {
      const broader = await searchBusinesses({
        city: input.city || undefined,
        category: input.category || undefined,
        perPage: 8,
      });
      const seen = new Set(result.rows.map((row) => row.business.id));
      result = {
        ...result,
        rows: [...result.rows, ...broader.rows.filter((row) => !seen.has(row.business.id))].slice(0, 8),
      };
    }

    const candidates: AiCandidate[] = result.rows.map(({ business, category, city }) => ({
      id: business.id,
      name: business.name,
      category: category.name,
      city: city.name,
      rating: Number(business.ratingAvg),
      reviewCount: business.reviewCount,
      verified: business.verified,
      tagline: business.tagline,
      services: (business.services ?? []).map((service) => service.name),
    }));

    const answer = await aiSearch(input.query, candidates, {
      city: input.city,
      category: input.category,
    });
    const byId = new Map(result.rows.map((row) => [row.business.id, row]));
    const recommended = answer.recommended
      .map((item) => {
        const row = byId.get(item.id);
        return row ? { business: row.business, category: row.category, city: row.city, reason: item.reason } : null;
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    const user = await getCurrentUser();
    await db.insert(aiSearches).values({
      userId: user?.id ?? null,
      query: input.query,
      answer: answer.answer,
      filters: { city: input.city ?? "", category: input.category ?? "" },
      businessIds: recommended.map((item) => item.business.id),
    });

    return apiOk({
      answer: answer.answer,
      followUp: answer.followUp,
      source: answer.source,
      recommended,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
