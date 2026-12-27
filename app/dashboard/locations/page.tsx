import { SharedReviewLink } from "@/components/dashboard/shared-review-link";
import { absoluteUrl } from "@/lib/utils";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, MapPin } from "lucide-react";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, cities } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { LocationsManager, type LocationRow } from "@/components/dashboard/locations-manager";
import { buttonClasses } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Locations" };
export const dynamic = "force-dynamic";

export default async function LocationsPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/locations");
  const { selected } = await getDashboardContext(user, (await searchParams).business);
  if (!selected) {
    return <PageHeader eyebrow="Locations" title="Create a business listing first" description="Multi-location management starts with a primary business." actions={<Link href="/dashboard/new" className={buttonClasses()}>Add a business <ArrowRight className="h-4 w-4" /></Link>} />;
  }
  const rootId = selected.parentBusinessId ?? selected.id;
  const [root] = await db.select().from(businesses).where(eq(businesses.id, rootId)).limit(1);
  if (!root) {
    return <PageHeader eyebrow="Locations" title="Business not found" description="Return to your dashboard and choose another business." />;
  }
  const [cityRows, rows] = await Promise.all([
    db.select({ id: cities.id, name: cities.name, stateCode: cities.stateCode, countryCode: cities.countryCode }).from(cities).where(eq(cities.status, "ACTIVE")).orderBy(cities.name),
    db
      .select({
        id: businesses.id,
        name: businesses.name,
        slug: businesses.slug,
        locationLabel: businesses.locationLabel,
        address: businesses.address,
        cityName: cities.name,
        phone: businesses.phone,
        reviewCount: businesses.reviewCount,
        ratingAvg: businesses.ratingAvg,
        tapScore: businesses.tapScore,
        status: businesses.status,
      })
      .from(businesses)
      .innerJoin(cities, eq(businesses.cityId, cities.id))
      .where(eq(businesses.parentBusinessId, root.id))
      .orderBy(businesses.name),
  ]);
  const sharedPath = "/business/" + encodeURIComponent(root.slug) + "/locations";
  const data: LocationRow[] = rows.map((row) => ({ ...row }));

  return (
    <div>
      <PageHeader
        eyebrow="Multi-location"
        title={`${root.name} locations`}
        description="Run every storefront under one brand while keeping local addresses, phone numbers, reviews, and SEO pages distinct."
        actions={<Link href={`/business/${root.slug}`} className={buttonClasses({ variant: "outline", size: "sm" })}>View main profile</Link>}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Locations" value={rows.length + 1} hint="Including the main profile" icon={<MapPin className="h-3.5 w-3.5" />} tone="brand" />
        <StatCard label="Local reviews" value={rows.reduce((sum, row) => sum + row.reviewCount, 0)} hint="Across additional locations" icon={<Building2 className="h-3.5 w-3.5" />} />
        <StatCard label="Plan coverage" value={root.plan === "FREE" ? "1 location" : "Unlimited"} hint={root.plan === "FREE" ? "Upgrade for more" : "Included with your plan"} tone={root.plan === "FREE" ? "warning" : "success"} />
      </div>
      {root.status === "ACTIVE" && !root.isDemo && cityRows.some(city => city.id === root.cityId) &&
        <SharedReviewLink key={root.id} path={sharedPath} canonical={absoluteUrl(sharedPath)} />}
      <LocationsManager parentBusinessId={root.id} parentName={root.name} parentPlan={root.plan} cities={cityRows} locations={data} />
    </div>
  );
}
