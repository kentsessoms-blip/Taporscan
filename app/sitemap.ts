import type { MetadataRoute } from "next";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, categories, cities } from "@/lib/db/schema";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  if (!base) return [];
  const now = new Date();
  const staticPaths = [
    "/",
    "/search",
    "/reviews",
    "/scan",
    "/cities",
    "/categories",
    "/pricing",
    "/how-reviews-work",
    "/verification",
    "/ranking-policy",
    "/dispute",
    "/privacy",
    "/terms",
    "/contact",
  ];
  const [businessRows, cityRows, categoryRows] = await Promise.all([
    db
      .select({ slug: businesses.slug, updatedAt: businesses.updatedAt })
      .from(businesses)
      .where(eq(businesses.status, "ACTIVE")),
    db.select({ slug: cities.slug }).from(cities).where(eq(cities.status, "ACTIVE")),
    db.selectDistinct({ slug: categories.slug }).from(categories)
      .innerJoin(businesses, eq(businesses.categoryId, categories.id))
      .innerJoin(cities, eq(cities.id, businesses.cityId))
      .where(and(eq(businesses.status, "ACTIVE"), eq(cities.status, "ACTIVE"))),
  ]);
  return [
    ...staticPaths.map((path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: path === "/" ? ("daily" as const) : ("weekly" as const),
      priority: path === "/" ? 1 : 0.7,
    })),
    ...businessRows.map((row) => ({
      url: `${base}/business/${row.slug}`,
      lastModified: row.updatedAt ?? now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...cityRows.map((row) => ({
      url: `${base}/cities/${row.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...categoryRows.map((row) => ({
      url: `${base}/categories/${row.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
