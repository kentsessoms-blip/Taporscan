import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { assertBusinessAccess } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { businesses, cities, reviews } from "@/lib/db/schema";
import { getBusinessById } from "@/lib/queries";
import { webSearch } from "@/lib/web-search";
import { highlightPublicSources } from "@/lib/ai";
import { marketLinks, safeMarketUrl, type Source, type MarketReport } from "@/lib/market-lookup";
import { apiError, handleApiError, rateLimit } from "@/lib/api";

const requestSchema = z.object({ businessId: z.string().min(1).max(32), mode: z.enum(["competitors","mentions"]) }).strict();

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in first.",401);
    const { businessId,mode } = requestSchema.parse(await request.json().catch(() => null));
    if (!(await assertBusinessAccess(user,businessId))) return apiError("You do not manage this business.",403);
    if (!rateLimit("market:" + user.id,20,3600000).allowed) return apiError("Please try again later.",429);
    const profile = await getBusinessById(businessId);
    if (!profile || profile.business.isDemo || profile.business.status !== "ACTIVE" || profile.city.status !== "ACTIVE")
      return apiError("Choose a published business in an active city.",422);
    const { business,category,city } = profile;
    const place = [city.name,city.stateCode,city.country].join(", ");
    const rootId = business.parentBusinessId ?? business.id;
    const root = business.parentBusinessId ? await getBusinessById(rootId) : null;
    const brand = root && root.business.status === "ACTIVE" && !root.business.isDemo && root.city.status === "ACTIVE"
      ? root.business.name : business.name;
    const quote = (s: string) => '"' + s.replace(/["\r\n]/g," ") + '"';
    const query = mode === "mentions" ? quote(brand) + " " + place + " reviews discussions news"
      : category.name + " " + place + " -" + quote(brand);
    const search = webSearch(query);
    let local: Source[];
    if (mode === "competitors") {
      const rows = await db.select({
        name: businesses.name, slug: businesses.slug, rating: businesses.ratingAvg, count: businesses.reviewCount,
      }).from(businesses).innerJoin(cities,eq(cities.id,businesses.cityId)).where(and(
        eq(businesses.status,"ACTIVE"),eq(cities.status,"ACTIVE"),eq(businesses.isDemo,false),
        eq(businesses.cityId,business.cityId),eq(businesses.categoryId,business.categoryId),
        sql`coalesce(${businesses.parentBusinessId}, ${businesses.id}) <> ${rootId}`,
      )).orderBy(desc(businesses.reviewCount),businesses.name).limit(8);
      local = rows.map(r => ({
        title: r.name, url: "/business/" + encodeURIComponent(r.slug), label: "TapOrScan",
        text: category.name + (r.count ? " · " + Number(r.rating).toFixed(1) + " / 5 · " + r.count + " reviews" : " · No reviews yet"),
      }));
    } else {
      const rows = await db.select({
        rating: reviews.rating, title: reviews.title, body: reviews.body, date: reviews.createdAt,
        source: reviews.source, sourceUrl: reviews.sourceUrl,
      }).from(reviews).where(and(eq(reviews.businessId,business.id),eq(reviews.status,"PUBLISHED")))
        .orderBy(desc(reviews.createdAt)).limit(8);
      local = rows.map(r => ({
        title: r.rating + " / 5" + (r.title ? " · " + r.title : ""), text: r.body.slice(0,300),
        url: safeMarketUrl(r.sourceUrl)?.href ?? "/business/" + encodeURIComponent(business.slug) + "#reviews",
        label: r.source === "TAPORSCAN" ? "TapOrScan" : r.source, date: r.date.toISOString(),
      }));
    }
    const web = await search;
    const sources = marketLinks(mode,{ name:brand,city:city.name,website:business.website },web.results);
    const highlighted = await highlightPublicSources(mode,brand,category.name,place,sources);
    const report: MarketReport = {
      mode,place,local,sources,highlighted,checkedAt:new Date().toISOString(),
      web: !web.configured ? "unconfigured" : web.error ? "unavailable" : "searched",
    };
    return Response.json(report,{ headers:{ "Cache-Control":"private, no-store" } });
  } catch (error) { return handleApiError(error); }
}
