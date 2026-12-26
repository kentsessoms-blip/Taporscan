import { db } from "@/lib/db";
import { aiSearches, cities } from "@/lib/db/schema";
import { and, eq, or } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { aiSearch, type AiCandidate } from "@/lib/ai";
import { getCategories, searchBusinesses } from "@/lib/queries";
import { inferCategorySlug } from "@/lib/search-intent";
import { webSearch } from "@/lib/web-search";
import { aiSearchSchema } from "@/lib/validation";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`ai-search:${clientIp(request)}`, 30, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("AI search is temporarily rate-limited. Try keyword search.", 429);
    const input = aiSearchSchema.parse(await request.json());

    const actor = clientIp(request);
    const webPromise = webSearch([input.query, input.city, "local business"].filter(Boolean).join(" "), actor);
    const categories = await getCategories();
    const inferredCategory = input.category
      ? null
      : inferCategorySlug(input.query, categories);
    const [matchedCity] = input.city
      ? await db
          .select({ slug: cities.slug })
          .from(cities)
          .where(
            and(
              eq(cities.status, "ACTIVE"),
              or(eq(cities.slug, input.city.toLowerCase().replaceAll(" ", "-")), eq(cities.name, input.city)),
            ),
          )
          .limit(1)
      : [];
    const citySlug = matchedCity?.slug;

    const result = await searchBusinesses({
      q: input.query,
      city: citySlug,
      category: input.category || undefined,
      perPage: 8,
    });

    const rows = [...result.rows];
    const seen = new Set(rows.map((row) => row.business.id));
    async function addCandidates(filters: { city?: string; category?: string }) {
      if (rows.length >= 8) return;
      const broader = await searchBusinesses({ ...filters, perPage: 8 });
      for (const row of broader.rows) {
        if (rows.length >= 8) break;
        if (seen.has(row.business.id)) continue;
        seen.add(row.business.id);
        rows.push(row);
      }
    }

    if (rows.length < 3) {
      // Natural-language jobs ("my roof is leaking") rarely match business copy
      // literally. Broaden by the inferred service category first. If that
      // category has no exact-city match, show nearby category matches instead
      // of padding the answer with unrelated local businesses.
      if (inferredCategory) {
        await addCandidates({ category: inferredCategory, city: citySlug });
        if (rows.length === 0) await addCandidates({ category: inferredCategory });
      } else if (input.category) {
        await addCandidates({ category: input.category, city: citySlug });
        if (rows.length === 0) await addCandidates({ category: input.category });
      }
    }

    const candidates: AiCandidate[] = rows.map(({ business, category, city }) => ({
      id: business.id,
      name: business.name,
      category: category.name,
      city: city.name,
      rating: Number(business.ratingAvg),
      reviewCount: business.reviewCount,
      verified: business.verified,
      tagline: business.tagline?.slice(0, 180) ?? null,
      services: (business.services ?? []).slice(0, 8).map((service) => service.name.slice(0, 60)),
    }));

    const answer = await aiSearch(input.query, candidates, {
      actor,
      city: citySlug,
      category: input.category ?? inferredCategory ?? undefined,
    });
    const byId = new Map(rows.map((row) => [row.business.id, row]));
    const recommended = answer.recommended
      .map((item) => {
        const row = byId.get(item.id);
        return row ? { business: row.business, category: row.category, city: row.city, reason: item.reason } : null;
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
    const hasExactCityMatch = !citySlug || recommended.some((item) => item.city.slug === citySlug);
    const answerText = !hasExactCityMatch && recommended.length
      ? `${answer.answer} These matches are nearby rather than inside ${input.city}.`
      : answer.answer;

    const web = await webPromise;
    const user = await getCurrentUser();
    await db.insert(aiSearches).values({
      userId: user?.id ?? null,
      query: input.query,
      answer: answerText,
      filters: { city: input.city ?? "", category: input.category ?? "" },
      businessIds: recommended.map((item) => item.business.id),
    });

    return apiOk({
      answer: answerText,
      followUp: answer.followUp,
      source: answer.source,
      recommended,
      web,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
