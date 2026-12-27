import { db } from "@/lib/db";
import { aiSearches } from "@/lib/db/schema";
import { z } from "zod";
import { countryName } from "@/lib/countries";
import { locationLabel, locationQuery, resolveDirectorySearch } from "@/lib/directory-location";
import { getCurrentUser } from "@/lib/auth";
import { aiSearch, type AiCandidate } from "@/lib/ai";
import { getCategories, getCities, searchBusinesses } from "@/lib/queries";
import { inferCategorySlug } from "@/lib/search-intent";
import { webSearch } from "@/lib/web-search";
import { aiSearchSchema } from "@/lib/validation";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`ai-search:${clientIp(request)}`, 30, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("AI search is temporarily rate-limited. Try keyword search.", 429);
    const input = aiSearchSchema.extend({
      country: z.string().trim().max(3).default("ALL"),
      where: z.string().trim().max(120).optional(),
      state: z.string().trim().max(80).optional(),
      zip: z.string().trim().max(20).optional(),
      minRating: z.number().min(0).max(5).optional(),
      verified: z.boolean().optional(),
    }).parse(await request.json());
    const [categories, cities] = await Promise.all([getCategories(), getCities()]);
    const { q, loc } = resolveDirectorySearch({ ...input, q: input.query }, cities);
    if (loc.error) return apiError(loc.error, 422);
    const category = categories.find(c => c.slug === input.category);
    if (input.category && !category) return apiError("Choose a valid category.", 422);
    const inferredCategory = category?.slug ?? inferCategorySlug(q, categories);
    const service = q || category?.name;
    if (!service) return apiError("Enter a business or service to search for.", 422);
    const webPromise = webSearch(locationQuery([service, category?.name].filter((v,i,a) => v && a.indexOf(v) === i).join(" "), loc));
    const filters = { location: loc, verified: input.verified, minRating: input.minRating, excludeDemo: true, perPage: 8 };
    const result = await searchBusinesses({ ...filters, q, category: category?.slug });
    const rows = [...result.rows];
    if (rows.length < 3 && inferredCategory) {
      // Broaden the wording of the job only. Never lose the selected geography or trust filters.
      const broader = await searchBusinesses({ ...filters, category: inferredCategory });
      const seen = new Set(rows.map(row => row.business.id));
      for (const row of broader.rows) {
        if (rows.length === 8) break;
        if (!seen.has(row.business.id)) rows.push(row);
      }
    }
    const area = locationLabel(loc) || countryName(loc.country);
    const candidates: AiCandidate[] = rows.map(({ business, category, city }) => ({
      id: business.id,
      name: business.name,
      category: category.name,
      city: [city.name,city.stateCode,city.countryCode].filter(Boolean).join(", "),
      rating: Number(business.ratingAvg),
      reviewCount: business.reviewCount,
      verified: business.verified,
      tagline: business.tagline,
      services: (business.services ?? []).map((service) => service.name),
    }));

    const answer = rows.length ? await aiSearch(service, candidates, {
      city: area, category: inferredCategory ?? undefined,
    }) : {
      answer: `No published TapOrScan profiles matched your search (${area}). This does not mean there are no businesses there.`,
      recommended: [], followUp: "Try another service or a wider area.", source: "fallback",
    };
    const byId = new Map(rows.map((row) => [row.business.id, row]));
    const recommended = answer.recommended
      .map((item) => {
        const row = byId.get(item.id);
        if (!row) return null;
        const { id, name, slug, verified, ratingAvg, reviewCount, serviceArea } = row.business;
        return {
          business: { id, name, slug, verified, ratingAvg, reviewCount, serviceArea },
          category: { name: row.category.name }, city: { name: row.city.name, stateCode: row.city.stateCode, countryCode: row.city.countryCode }, reason: item.reason,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
    const answerText = answer.answer;
    const web = await webPromise;
    const user = await getCurrentUser();
    await db.insert(aiSearches).values({
      userId: user?.id ?? null,
      query: input.query,
      answer: answerText,
      filters: { city: area, category: input.category ?? "" },
      businessIds: recommended.map((item) => item.business.id),
    });

    return apiOk({
      answer: answerText,
      followUp: answer.followUp,
      source: answer.source,
      recommended,
      web: { ...web, error: web.error ? "Search provider unavailable" : undefined },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
