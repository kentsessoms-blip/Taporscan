import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  isNull,
  like,
  lte,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/lib/db";
import * as s from "@/lib/db/schema";
import { postalKey, type SearchLocation } from "./directory-location";
import { keywordCategorySlugs } from "./search-intent";

export type BusinessCardData = {
  business: s.Business;
  category: s.Category;
  city: s.City;
};

export type ReviewWithResponse = s.Review & {
  response: (typeof s.reviewResponses.$inferSelect) | null;
};

export type SearchParams = {
  q?: string;
  city?: string;
  category?: string;
  postalCode?: string;
  location?: SearchLocation;
  excludeDemo?: boolean;
  minRating?: number;
  verified?: boolean;
  sort?: "relevance" | "rating" | "reviews" | "newest";
  page?: number;
  perPage?: number;
};

const businessJoin = () =>
  db
    .select({ business: s.businesses, category: s.categories, city: s.cities })
    .from(s.businesses)
    .innerJoin(s.categories, eq(s.businesses.categoryId, s.categories.id))
    .innerJoin(s.cities, eq(s.businesses.cityId, s.cities.id));

export async function getCategories() {
  return db
    .select()
    .from(s.categories)
    .orderBy(asc(s.categories.sortOrder), asc(s.categories.name));
}

export async function getCities() {
  return db
    .select()
    .from(s.cities)
    .where(eq(s.cities.status, "ACTIVE"))
    .orderBy(asc(s.cities.name));
}

export async function getCityById(id: string) {
  const [city] = await db.select().from(s.cities).where(eq(s.cities.id, id)).limit(1);
  return city ?? null;
}

export async function getFeaturedBusinesses(limit = 6): Promise<BusinessCardData[]> {
  return businessJoin()
    .where(and(eq(s.businesses.status, "ACTIVE"), eq(s.cities.status, "ACTIVE")))
    .orderBy(
      desc(s.businesses.featured),
      desc(s.businesses.ratingAvg),
      desc(s.businesses.reviewCount),
    )
    .limit(limit);
}

export async function getPublicStats() {
  const [businessRow, verifiedRow, reviewRow, cityRow, ratingRow] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.businesses)
      .where(eq(s.businesses.status, "ACTIVE")),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.businesses)
      .where(and(eq(s.businesses.status, "ACTIVE"), eq(s.businesses.verified, true))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.reviews)
      .where(eq(s.reviews.status, "PUBLISHED")),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.cities)
      .where(eq(s.cities.status, "ACTIVE")),
    db
      .select({ avg: sql<number>`coalesce(avg(${s.businesses.ratingAvg}), 0)` })
      .from(s.businesses)
      .where(eq(s.businesses.status, "ACTIVE")),
  ]);
  return {
    businesses: Number(businessRow[0]?.count ?? 0),
    verified: Number(verifiedRow[0]?.count ?? 0),
    reviews: Number(reviewRow[0]?.count ?? 0),
    cities: Number(cityRow[0]?.count ?? 0),
    averageRating: Number(Number(ratingRow[0]?.avg ?? 0).toFixed(1)),
  };
}

export async function getBusinessBySlug(slug: string): Promise<BusinessCardData | null> {
  const rows = await businessJoin().where(eq(s.businesses.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getBusinessById(id: string): Promise<BusinessCardData | null> {
  const rows = await businessJoin().where(eq(s.businesses.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getBusinessReviews(businessId: string, limit = 60, reviewId?: string): Promise<ReviewWithResponse[]> {
  const rows = await db
    .select({ review: s.reviews, response: s.reviewResponses })
    .from(s.reviews)
    .leftJoin(s.reviewResponses, eq(s.reviewResponses.reviewId, s.reviews.id))
    .where(and(eq(s.reviews.businessId, businessId), eq(s.reviews.status, "PUBLISHED"), reviewId ? eq(s.reviews.id,reviewId) : undefined))
    .orderBy(desc(s.reviews.createdAt))
    .limit(limit);
  return rows.map((row) => ({ ...row.review, response: row.response ?? null }));
}

export async function getReviewClickStats(businessId: string, days = 30) {
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return db
    .select({
      platform: s.reviewClicks.platform,
      count: sql<number>`count(*)`,
    })
    .from(s.reviewClicks)
    .where(and(eq(s.reviewClicks.businessId, businessId), gte(s.reviewClicks.createdAt, cutoff)))
    .groupBy(s.reviewClicks.platform)
    .orderBy(desc(sql`count(*)`));
}

export async function getLatestReviews(limit = 24) {
  return db
    .select({
      review: s.reviews,
      business: s.businesses,
      category: s.categories,
      city: s.cities,
    })
    .from(s.reviews)
    .innerJoin(s.businesses, eq(s.reviews.businessId, s.businesses.id))
    .innerJoin(s.categories, eq(s.businesses.categoryId, s.categories.id))
    .innerJoin(s.cities, eq(s.businesses.cityId, s.cities.id))
    .where(and(eq(s.reviews.status, "PUBLISHED"), eq(s.businesses.status, "ACTIVE")))
    .orderBy(desc(s.reviews.createdAt))
    .limit(Math.min(60, Math.max(1, limit)));
}

export type ReviewSummary = {
  total: number;
  distribution: Record<number, number>;
  photos: number;
  responses: number;
  responseRate: number;
  avgResponseHours: number | null;
  recent: number;
  ratingAvg: number;
};

export async function getReviewSummary(businessId: string): Promise<ReviewSummary> {
  const [distributionRows, photoRow, responseRow, avgRow, recentRow] = await Promise.all([
    db
      .select({ rating: s.reviews.rating, count: sql<number>`count(*)` })
      .from(s.reviews)
      .where(and(eq(s.reviews.businessId, businessId), eq(s.reviews.status, "PUBLISHED")))
      .groupBy(s.reviews.rating),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.reviews)
      .where(
        and(
          eq(s.reviews.businessId, businessId),
          eq(s.reviews.status, "PUBLISHED"),
          sql`coalesce(json_length(${s.reviews.photos}), 0) > 0`,
        ),
      ),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.reviewResponses)
      .where(eq(s.reviewResponses.businessId, businessId)),
    db
      .select({
        avg: sql<number>`avg(timestampdiff(hour, ${s.reviews.createdAt}, ${s.reviewResponses.createdAt}))`,
      })
      .from(s.reviews)
      .innerJoin(s.reviewResponses, eq(s.reviewResponses.reviewId, s.reviews.id))
      .where(eq(s.reviews.businessId, businessId)),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.reviews)
      .where(
        and(
          eq(s.reviews.businessId, businessId),
          eq(s.reviews.status, "PUBLISHED"),
          gte(s.reviews.createdAt, new Date(Date.now() - 90 * 86_400_000)),
        ),
      ),
  ]);

  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  let ratingSum = 0;
  for (const row of distributionRows) {
    const value = Number(row.count);
    distribution[row.rating] = value;
    total += value;
    ratingSum += row.rating * value;
  }
  const responses = Number(responseRow[0]?.count ?? 0);
  return {
    total,
    distribution,
    photos: Number(photoRow[0]?.count ?? 0),
    responses,
    responseRate: total ? Math.round((responses / total) * 100) : 0,
    avgResponseHours: avgRow[0]?.avg == null ? null : Math.round(Number(avgRow[0].avg)),
    recent: Number(recentRow[0]?.count ?? 0),
    ratingAvg: total ? Number((ratingSum / total).toFixed(1)) : 0,
  };
}

export async function searchBusinesses(params: SearchParams) {
  const page = Math.max(1, params.page ?? 1);
  const perPage = Math.min(48, Math.max(1, params.perPage ?? 12));
  const conditions: SQL[] = [
    eq(s.businesses.status, "ACTIVE"),
    eq(s.cities.status, "ACTIVE"),
  ];
  if (params.q) {
    const term = `%${params.q}%`;
    const aliases = keywordCategorySlugs(params.q);
    conditions.push(
      or(
        like(s.businesses.name, term),
        like(s.businesses.tagline, term),
        like(s.businesses.description, term),
        like(s.categories.name, term),
        aliases.length ? inArray(s.categories.slug, aliases) : undefined,
        like(s.cities.name, term),
      ) as SQL,
    );
  }
  const loc = params.location;
  if (loc?.error) conditions.push(sql`1 = 0`);
  if (loc?.country && loc.country !== "ALL") conditions.push(eq(s.cities.countryCode, loc.country));
  if (loc?.slug) conditions.push(eq(s.cities.slug, loc.slug));
  else if (loc?.name) conditions.push(eq(s.cities.name, loc.name));
  if (loc?.state) conditions.push(or(eq(s.cities.stateCode, loc.state), eq(s.cities.state, loc.state))!);
  if (loc?.zip) {
    const postal = sql`upper(replace(replace(${s.businesses.postalCode}, ' ', ''), '-', ''))`;
    conditions.push(loc.country === "US"
      ? sql`left(${postal}, 5) = ${postalKey(loc.zip)}`
      : sql`${postal} = ${postalKey(loc.zip)}`);
  }
  if (params.excludeDemo) conditions.push(eq(s.businesses.isDemo, false));
  if (params.city) conditions.push(eq(s.cities.slug, params.city));
  if (params.category) conditions.push(eq(s.categories.slug, params.category));
  if (params.postalCode) conditions.push(like(s.businesses.postalCode, `${params.postalCode}%`));
  if (params.minRating) conditions.push(gte(s.businesses.ratingAvg, String(params.minRating)));
  if (params.verified) conditions.push(eq(s.businesses.verified, true));

  const order: SQL[] = [];
  if (params.sort === "rating") order.push(desc(s.businesses.ratingAvg), desc(s.businesses.reviewCount));
  else if (params.sort === "reviews") order.push(desc(s.businesses.reviewCount), desc(s.businesses.ratingAvg));
  else if (params.sort === "newest") order.push(desc(s.businesses.createdAt));
  else order.push(desc(s.businesses.featured), desc(s.businesses.tapScore), desc(s.businesses.ratingAvg));

  order.push(asc(s.businesses.id));
  const [rows, countRow] = await Promise.all([
    businessJoin()
      .where(and(...conditions))
      .orderBy(...order)
      .limit(perPage)
      .offset((page - 1) * perPage),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.businesses)
      .innerJoin(s.categories, eq(s.businesses.categoryId, s.categories.id))
      .innerJoin(s.cities, eq(s.businesses.cityId, s.cities.id))
      .where(and(...conditions)),
  ]);

  const total = Number(countRow[0]?.count ?? 0);
  return { rows, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getCityBySlug(slug: string) {
  const [city] = await db
    .select()
    .from(s.cities)
    .where(and(eq(s.cities.slug, slug), eq(s.cities.status, "ACTIVE")))
    .limit(1);
  return city ?? null;
}

export async function getCategoryBySlug(slug: string) {
  const [category] = await db
    .select()
    .from(s.categories)
    .where(eq(s.categories.slug, slug))
    .limit(1);
  return category ?? null;
}

export async function getBusinessesForCity(cityId: string, limit = 12): Promise<BusinessCardData[]> {
  return businessJoin()
    .where(and(eq(s.businesses.cityId, cityId), eq(s.businesses.status, "ACTIVE")))
    .orderBy(desc(s.businesses.featured), desc(s.businesses.ratingAvg))
    .limit(limit);
}

export async function getBusinessesForCategory(
  categoryId: string,
  limit = 12,
): Promise<BusinessCardData[]> {
  return businessJoin()
    .where(
      and(
        eq(s.businesses.categoryId, categoryId),
        eq(s.businesses.status, "ACTIVE"),
        eq(s.cities.status, "ACTIVE"),
      ),
    )
    .orderBy(desc(s.businesses.featured), desc(s.businesses.ratingAvg))
    .limit(limit);
}

export async function getCategoriesForCity(cityId: string) {
  return db
    .select({ category: s.categories, count: sql<number>`count(${s.businesses.id})` })
    .from(s.categories)
    .innerJoin(
      s.businesses,
      and(
        eq(s.businesses.categoryId, s.categories.id),
        eq(s.businesses.cityId, cityId),
        eq(s.businesses.status, "ACTIVE"),
      ),
    )
    .groupBy(s.categories.id)
    .orderBy(desc(sql`count(${s.businesses.id})`), asc(s.categories.name));
}

export async function getCitiesForCategory(categoryId: string) {
  return db
    .select({ city: s.cities, count: sql<number>`count(${s.businesses.id})` })
    .from(s.cities)
    .innerJoin(
      s.businesses,
      and(
        eq(s.businesses.cityId, s.cities.id),
        eq(s.businesses.categoryId, categoryId),
        eq(s.businesses.status, "ACTIVE"),
        eq(s.cities.status, "ACTIVE"),
      ),
    )
    .groupBy(s.cities.id)
    .orderBy(desc(sql`count(${s.businesses.id})`), asc(s.cities.name));
}

export async function getCityStats(cityId: string) {
  const [row] = await db
    .select({
      businesses: sql<number>`count(*)`,
      verified: sql<number>`sum(case when ${s.businesses.verified} = 1 then 1 else 0 end)`,
      avgRating: sql<number>`coalesce(avg(${s.businesses.ratingAvg}), 0)`,
      reviews: sql<number>`coalesce(sum(${s.businesses.reviewCount}), 0)`,
    })
    .from(s.businesses)
    .where(and(eq(s.businesses.cityId, cityId), eq(s.businesses.status, "ACTIVE")));
  return {
    businesses: Number(row?.businesses ?? 0),
    verified: Number(row?.verified ?? 0),
    avgRating: Number(Number(row?.avgRating ?? 0).toFixed(1)),
    reviews: Number(row?.reviews ?? 0),
  };
}

export async function getCategoryStats(categoryId: string) {
  const [row] = await db
    .select({
      businesses: sql<number>`count(*)`,
      verified: sql<number>`sum(case when ${s.businesses.verified} = 1 then 1 else 0 end)`,
      avgRating: sql<number>`coalesce(avg(${s.businesses.ratingAvg}), 0)`,
      reviews: sql<number>`coalesce(sum(${s.businesses.reviewCount}), 0)`,
    })
    .from(s.businesses)
    .innerJoin(s.cities, eq(s.cities.id, s.businesses.cityId))
    .where(and(eq(s.businesses.categoryId, categoryId), eq(s.businesses.status, "ACTIVE"), eq(s.cities.status, "ACTIVE")));
  return {
    businesses: Number(row?.businesses ?? 0),
    verified: Number(row?.verified ?? 0),
    avgRating: Number(Number(row?.avgRating ?? 0).toFixed(1)),
    reviews: Number(row?.reviews ?? 0),
  };
}

export async function getBusinessLocations(business: s.Business) {
  const rootId = business.parentBusinessId ?? business.id;
  return db
    .select({
      business: s.businesses,
      city: s.cities,
    })
    .from(s.businesses)
    .innerJoin(s.cities, eq(s.businesses.cityId, s.cities.id))
    .where(
      and(
        eq(s.businesses.status, "ACTIVE"),
        or(eq(s.businesses.parentBusinessId, rootId), eq(s.businesses.id, rootId)),
        ne(s.businesses.id, business.id),
      ),
    )
    .orderBy(s.businesses.name);
}

export async function getActiveCoupons(businessId: string) {
  const now = new Date();
  return db
    .select()
    .from(s.coupons)
    .where(
      and(
        eq(s.coupons.businessId, businessId),
        eq(s.coupons.active, true),
        or(isNull(s.coupons.startsAt), lte(s.coupons.startsAt, now)),
        or(isNull(s.coupons.endsAt), gte(s.coupons.endsAt, now)),
      ),
    )
    .orderBy(desc(s.coupons.createdAt))
    .limit(6);
}

export async function getRelatedBusinesses(
  businessId: string,
  categoryId: string,
  limit = 3,
): Promise<BusinessCardData[]> {
  return businessJoin()
    .where(
      and(
        eq(s.businesses.categoryId, categoryId),
        ne(s.businesses.id, businessId),
        eq(s.businesses.status, "ACTIVE"),
        eq(s.cities.status, "ACTIVE"),
      ),
    )
    .orderBy(desc(s.businesses.ratingAvg), desc(s.businesses.reviewCount))
    .limit(limit);
}

export async function getCategoriesWithCounts() {
  return db
    .select({
      category: s.categories,
      count: sql<number>`count(${s.cities.id})`,
    })
    .from(s.categories)
    .leftJoin(
      s.businesses,
      and(eq(s.businesses.categoryId, s.categories.id), eq(s.businesses.status, "ACTIVE")),
    )
    .leftJoin(s.cities, and(eq(s.businesses.cityId, s.cities.id), eq(s.cities.status, "ACTIVE")))
    .groupBy(s.categories.id)
    .orderBy(asc(s.categories.sortOrder), asc(s.categories.name));
}

export async function getCitiesWithCounts({ includePending = false }: { includePending?: boolean } = {}) {
  return db
    .select({
      city: s.cities,
      count: sql<number>`count(${s.businesses.id})`,
    })
    .from(s.cities)
    .leftJoin(
      s.businesses,
      and(eq(s.businesses.cityId, s.cities.id), eq(s.businesses.status, "ACTIVE")),
    )
    .where(includePending ? undefined : eq(s.cities.status, "ACTIVE"))
    .groupBy(s.cities.id)
    .orderBy(asc(s.cities.status), asc(s.cities.name));
}

export async function getVerificationRecords(businessId: string) {
  return db
    .select()
    .from(s.verificationRecords)
    .where(eq(s.verificationRecords.businessId, businessId))
    .orderBy(desc(s.verificationRecords.createdAt));
}

export async function getDashboardData(businessId: string) {
  const [summary, recentReviews, verifications, tags, campaigns, card, viewRow, scanRow] =
    await Promise.all([
      getReviewSummary(businessId),
      getBusinessReviews(businessId, 6),
      getVerificationRecords(businessId),
      db.select().from(s.scanTags).where(eq(s.scanTags.businessId, businessId)),
      db
        .select()
        .from(s.adCampaigns)
        .where(eq(s.adCampaigns.businessId, businessId))
        .orderBy(desc(s.adCampaigns.createdAt)),
      db
        .select()
        .from(s.digitalCards)
        .where(eq(s.digitalCards.businessId, businessId))
        .limit(1),
      db
        .select({ count: sql<number>`count(*)` })
        .from(s.businessViews)
        .where(
          and(
            eq(s.businessViews.businessId, businessId),
            gte(s.businessViews.createdAt, new Date(Date.now() - 30 * 86_400_000)),
          ),
        ),
      db
        .select({ scans: sql<number>`coalesce(sum(${s.scanTags.scans}), 0)` })
        .from(s.scanTags)
        .where(eq(s.scanTags.businessId, businessId)),
    ]);

  return {
    summary,
    recentReviews,
    verifications,
    tags,
    campaigns,
    card: card[0] ?? null,
    views30d: Number(viewRow[0]?.count ?? 0),
    scans: Number(scanRow[0]?.scans ?? 0),
  };
}

export async function getAdminStats() {
  const [userRow, businessRow, pendingRow, reviewRow, orderRow, revenueRow, recentBusinesses] =
    await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(s.users),
      db.select({ count: sql<number>`count(*)` }).from(s.businesses),
      db
        .select({ count: sql<number>`count(*)` })
        .from(s.verificationRecords)
        .where(eq(s.verificationRecords.status, "PENDING")),
      db.select({ count: sql<number>`count(*)` }).from(s.reviews),
      db.select({ count: sql<number>`count(*)` }).from(s.orders),
      db
        .select({ total: sql<number>`coalesce(sum(${s.payments.amountCents}), 0)` })
        .from(s.payments)
        .where(eq(s.payments.status, "paid")),
      businessJoin().orderBy(desc(s.businesses.createdAt)).limit(5),
    ]);
  return {
    users: Number(userRow[0]?.count ?? 0),
    businesses: Number(businessRow[0]?.count ?? 0),
    pendingVerifications: Number(pendingRow[0]?.count ?? 0),
    reviews: Number(reviewRow[0]?.count ?? 0),
    orders: Number(orderRow[0]?.count ?? 0),
    revenueCents: Number(revenueRow[0]?.total ?? 0),
    recentBusinesses,
  };
}

export async function getAdminBusinesses(search?: string) {
  const conditions = search
    ? or(like(s.businesses.name, `%${search}%`), like(s.businesses.slug, `%${search}%`))
    : undefined;
  return businessJoin()
    .where(conditions)
    .orderBy(desc(s.businesses.createdAt))
    .limit(100);
}

export async function getPendingVerifications() {
  return db
    .select({
      record: s.verificationRecords,
      business: s.businesses,
      city: s.cities,
    })
    .from(s.verificationRecords)
    .innerJoin(s.businesses, eq(s.verificationRecords.businessId, s.businesses.id))
    .innerJoin(s.cities, eq(s.businesses.cityId, s.cities.id))
    .where(eq(s.verificationRecords.status, "PENDING"))
    .orderBy(desc(s.verificationRecords.createdAt));
}

export async function getAdminReviews() {
  return db
    .select({ review: s.reviews, business: s.businesses })
    .from(s.reviews)
    .innerJoin(s.businesses, eq(s.reviews.businessId, s.businesses.id))
    .orderBy(desc(s.reviews.createdAt))
    .limit(100);
}

export async function getAdminUsers(search?: string) {
  return db
    .select()
    .from(s.users)
    .where(search ? or(like(s.users.name, `%${search}%`), like(s.users.email, `%${search}%`)) : undefined)
    .orderBy(desc(s.users.createdAt))
    .limit(100);
}

export async function getActiveAd() {
  const now = new Date();
  const rows = await db
    .select({ campaign: s.adCampaigns, business: s.businesses, category: s.categories })
    .from(s.adCampaigns)
    .innerJoin(s.businesses, eq(s.adCampaigns.businessId, s.businesses.id))
    .innerJoin(s.categories, eq(s.businesses.categoryId, s.categories.id))
    .where(
      and(
        eq(s.adCampaigns.status, "ACTIVE"),
        or(isNull(s.adCampaigns.startsAt), lte(s.adCampaigns.startsAt, now)),
        or(isNull(s.adCampaigns.endsAt), gte(s.adCampaigns.endsAt, now)),
      ),
    )
    .orderBy(desc(s.adCampaigns.budgetCents))
    .limit(1);
  return rows[0] ?? null;
}

export async function getDigitalCardBySlug(slug: string) {
  const rows = await db
    .select({ card: s.digitalCards, business: s.businesses, category: s.categories, city: s.cities })
    .from(s.digitalCards)
    .innerJoin(s.businesses, eq(s.digitalCards.businessId, s.businesses.id))
    .innerJoin(s.categories, eq(s.businesses.categoryId, s.categories.id))
    .innerJoin(s.cities, eq(s.businesses.cityId, s.cities.id))
    .where(eq(s.digitalCards.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}

export async function getScanTagByCode(code: string) {
  const rows = await db
    .select({ tag: s.scanTags, business: s.businesses })
    .from(s.scanTags)
    .innerJoin(s.businesses, eq(s.scanTags.businessId, s.businesses.id))
    .where(eq(s.scanTags.code, code))
    .limit(1);
  return rows[0] ?? null;
}

export async function getAdminOrders() {
  return db.select().from(s.orders).orderBy(desc(s.orders.createdAt)).limit(100);
}

export async function getAdminPayments() {
  return db.select().from(s.payments).orderBy(desc(s.payments.createdAt)).limit(100);
}

export async function getSettingsMap() {
  const rows = await db.select().from(s.settings);
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}
