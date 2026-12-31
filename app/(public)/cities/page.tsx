import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, MapPin, Search, ShieldCheck, Star } from "lucide-react";
import { SearchBar } from "@/components/search-bar";
import { buttonClasses, Card, SectionHeading } from "@/components/ui/primitives";
import { getCategories, getCities, getCitiesWithCounts } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { formatCityRegionLabel } from "@/lib/location-display";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Browse local businesses by city",
  description:
    "Explore TapOrScan city pages across the United States and international markets. Find verified local businesses, compare reviews, and see which categories are strongest in each community.",
  path: "/cities",
});

export default async function CitiesPage() {
  const [cities, categories] = await Promise.all([getCitiesWithCounts(), getCategories()]);
  const totalBusinesses = cities.reduce((sum, item) => sum + Number(item.count), 0);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="container relative py-12 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Cities</p>
            <h1 className="mt-2 text-balance font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Local means your city, not a radius on a map.
            </h1>
            <p className="mt-3 text-[15px] leading-7 text-muted">
              Browse {cities.length} communities and {totalBusinesses.toLocaleString()} published business profiles. Every city page is built around the categories people actually search for.
            </p>
          </div>
          <SearchBar categories={categories} cities={cities.map((item) => item.city)} variant="compact" className="mt-6 max-w-4xl" />
        </div>
      </section>

      <section className="container py-12 lg:py-16">
        <SectionHeading
          eyebrow="Nationwide and international"
          title="Choose a city"
          description="City pages collect the local businesses, category leaders, and review activity in one place."
        />
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map(({ city, count }, index) => (
            <Link
              key={city.id}
              href={`/cities/${city.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-line bg-card p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-lift"
            >
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand/5 transition group-hover:bg-brand/10" />
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand">
                  <MapPin className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wide text-muted">0{index + 1}</span>
              </div>
              <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-foreground">{city.name}</h2>
              <p className="text-xs text-muted">{formatCityRegionLabel(city, { includeCountry: true })}</p>
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">{city.description}</p>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                <div className="flex items-center gap-3 text-[11px] text-muted">
                  <span className="inline-flex items-center gap-1"><Building2 className="h-3.5 w-3.5 text-brand" /> {Number(count)} businesses</span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand">
                  Explore <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container pb-16">
        <Card className="grid gap-5 p-6 sm:grid-cols-3 sm:p-8">
          {[
            { icon: ShieldCheck, title: "Verified, not assumed", body: "Each city page surfaces businesses with reviewed identity, license, and insurance evidence." },
            { icon: Star, title: "Reviews stay attached", body: "Every review carries its source and date, so a city page is a real record, not a popularity contest." },
            { icon: Search, title: "Search within a city", body: "Use the search bar or a category link to narrow a city page without losing the local context." },
          ].map((item) => (
            <div key={item.title} className="flex gap-3">
              <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="text-sm font-bold text-foreground">{item.title}</p>
                <p className="mt-1 text-xs leading-5 text-muted">{item.body}</p>
              </div>
            </div>
          ))}
        </Card>
        <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">Own a business in one of these cities? A complete profile is free.</p>
          <Link href="/register" className={buttonClasses({ size: "sm" })}>Add your business <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </div>
  );
}
