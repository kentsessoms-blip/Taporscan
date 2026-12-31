import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronRight,
  MapPin,
  MessageSquareText,
  Navigation,
  Search,
  Star,
} from "lucide-react";
import { BusinessListCard } from "@/components/business-card";
import { CategoryIcon } from "@/components/logo";
import { SearchBar } from "@/components/search-bar";
import { Badge, buttonClasses, Card, EmptyState, SectionHeading } from "@/components/ui/primitives";
import {
  getBusinessesForCity,
  getCategories,
  getCategoriesForCity,
  getCities,
  getCitiesWithCounts,
  getCityBySlug,
  getCityStats,
} from "@/lib/queries";
import { sortCitiesByDistance } from "@/lib/cities";
import { breadcrumbJsonLd, buildMetadata, cityJsonLd } from "@/lib/seo";
import { cityLocationLabel, cityRegionLabel, isUnitedStates } from "@/lib/location";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) return { title: "City not found", robots: { index: false, follow: false } };
  return buildMetadata({
    title: `Local businesses in ${cityLocationLabel(city)}`,
    description:
      city.description ??
      `Browse verified local businesses in ${city.name}, ${city.country}. Compare reviews, TapScores, categories, and contact details on TapOrScan.`,
    path: `/cities/${city.slug}`,
  });
}

export default async function CityPage({ params }: PageProps) {
  const { slug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) notFound();
  const [businesses, cityCategories, stats, categories, allCities] = await Promise.all([
    getBusinessesForCity(city.id, 24),
    getCategoriesForCity(city.id),
    getCityStats(city.id),
    getCategories(),
    getCitiesWithCounts(),
  ]);
  const nearbyCities = sortCitiesByDistance(
    city,
    allCities
      .filter((item) => item.city.id !== city.id)
      .map((item) => ({ ...item.city, count: item.count })),
    5,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Cities", path: "/cities" },
              { name: city.name, path: `/cities/${city.slug}` },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(cityJsonLd(city)) }}
      />
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="container relative py-10 lg:py-14">
          <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/cities" className="hover:text-foreground">Cities</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground">{city.name}</span>
          </nav>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white"><MapPin className="h-4 w-4" /></span>
                <Badge tone="brand">{cityRegionLabel(city)}</Badge>
                {city.postalCode ? <Badge tone="neutral">{isUnitedStates(city) ? "ZIP" : "Postal"} {city.postalCode}</Badge> : null}
              </div>
              <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                {city.name}
              </h1>
              <p className="mt-3 text-[15px] leading-7 text-muted">{city.description}</p>
            </div>
            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-line bg-card p-4 shadow-card">
              {[
                { label: "Businesses", value: stats.businesses, icon: Building2 },
                { label: "Verified", value: stats.verified, icon: BadgeCheck },
                { label: "Reviews", value: stats.reviews, icon: MessageSquareText },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <item.icon className="mx-auto h-4 w-4 text-brand" />
                  <p className="mt-1 font-display text-xl font-extrabold text-foreground">{item.value.toLocaleString()}</p>
                  <p className="text-[10px] font-medium text-muted">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
          <SearchBar categories={categories} cities={allCities.map((item) => item.city)} defaults={{ city: city.slug }} variant="compact" className="mt-6 max-w-4xl" />
        </div>
      </section>

      <section className="container py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div>
            <SectionHeading
              eyebrow="Local directory"
              title={`Businesses in ${city.name}`}
              description={`${businesses.length} published ${businesses.length === 1 ? "profile" : "profiles"} across ${cityCategories.length} ${cityCategories.length === 1 ? "category" : "categories"}. Sorted by featured status, rating, and review volume.`}
              action={
                <Link href={`/search?city=${city.slug}`} className={buttonClasses({ variant: "outline", size: "sm" })}>
                  <Search className="h-3.5 w-3.5" /> Search in {city.name}
                </Link>
              }
            />
            {businesses.length ? (
              <div className="mt-5 space-y-3">
                {businesses.map((item) => <BusinessListCard key={item.business.id} data={item} />)}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState
                  icon={<Building2 className="h-6 w-6" />}
                  title={`No businesses in ${city.name} yet`}
                  description="Be the first local business to claim a profile in this city, or search nearby communities."
                  action={<Link href="/register" className={buttonClasses()}>Add your business</Link>}
                />
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-foreground">Categories in {city.name}</h2>
                <span className="text-[10px] font-semibold text-muted">{cityCategories.length}</span>
              </div>
              <div className="mt-3 space-y-1.5">
                {cityCategories.map(({ category, count }) => (
                  <Link
                    key={category.id}
                    href={`/search?city=${city.slug}&category=${category.slug}`}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs text-muted transition hover:bg-surface hover:text-foreground"
                  >
                    <CategoryIcon name={category.icon} className="h-3.5 w-3.5 text-brand" />
                    <span className="flex-1">{category.name}</span>
                    <span className="text-[10px] font-semibold">{Number(count)}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                ))}
                {!cityCategories.length ? <p className="text-xs text-muted">No categories yet.</p> : null}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-bold text-foreground">City snapshot</h2>
              <div className="mt-3 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Average rating</span>
                  <span className="inline-flex items-center gap-1 font-bold text-foreground"><Star className="h-3.5 w-3.5 fill-warning text-warning" /> {stats.avgRating.toFixed(1)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Verified profiles</span>
                  <span className="font-bold text-foreground">{stats.verified} of {stats.businesses}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Published reviews</span>
                  <span className="font-bold text-foreground">{stats.reviews.toLocaleString()}</span>
                </div>
                {city.postalCode ? (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted">Primary {isUnitedStates(city) ? "ZIP" : "postal code"}</span>
                    <span className="font-bold text-foreground">{city.postalCode}</span>
                  </div>
                ) : null}
                {city.lat && city.lng ? (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted">City center</span>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${city.lat},${city.lng}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-brand hover:underline"
                    >
                      <Navigation className="h-3 w-3" /> {Number(city.lat).toFixed(4)}, {Number(city.lng).toFixed(4)}
                    </a>
                  </div>
                ) : null}
              </div>
              <div className="mt-4 rounded-xl bg-brand-50 p-3 text-[11px] leading-5 text-brand-700 dark:text-brand">
                City pages are generated from published profiles. Sponsored placements are labeled and do not change organic ranking.
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-bold text-foreground">Nearby cities</h2>
              <div className="mt-3 space-y-1">
                {nearbyCities.map(({ row: nearby, distance }) => (
                  <Link key={nearby.id} href={`/cities/${nearby.slug}`} className="flex items-center justify-between rounded-lg px-2 py-2 text-xs text-muted transition hover:bg-surface hover:text-foreground">
                    <span className="inline-flex items-center gap-1.5"><MapPin className="h-3 w-3 text-brand" /> {nearby.name}</span>
                    <span className="text-[10px]">{distance !== null ? `${(isUnitedStates(city) && isUnitedStates(nearby) ? distance : distance * 1.609344).toFixed(1)} ${isUnitedStates(city) && isUnitedStates(nearby) ? "mi" : "km"}` : `${Number(nearby.count)}`}</span>
                  </Link>
                ))}
              </div>
              <Link href="/cities" className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">All cities <ArrowRight className="h-3 w-3" /></Link>
            </Card>
          </aside>
        </div>
      </section>
    </>
  );
}
