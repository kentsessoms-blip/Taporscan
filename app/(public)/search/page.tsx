import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search as SearchIcon,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  X,
} from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { AiSearchPanel } from "@/components/ai-search-panel";
import { BusinessListCard } from "@/components/business-card";
import { ComparePicker } from "@/components/compare-picker";
import { SearchBar } from "@/components/search-bar";
import { buttonClasses, EmptyState, Badge } from "@/components/ui/primitives";
import { COUNTRY_OPTIONS, getCountryName } from "@/lib/countries";
import { formatCityLabel } from "@/lib/location-display";
import { getCategories, getCities, searchBusinesses } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  city?: string;
  countryCode?: string;
  category?: string;
  zip?: string;
  minRating?: string;
  verified?: string;
  sort?: string;
  page?: string;
  ai?: string;
}>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const params = await searchParams;
  const q = params.q?.trim();
  return buildMetadata({
    title: q ? `Search results for “${q}”` : "Search local businesses",
    description: q
      ? `Compare verified local businesses for “${q}” on TapOrScan. See reviews, TapScores, and contact details.`
      : "Search verified local businesses by category, city, rating, and review quality. Use AI search to describe the job in plain language.",
    path: "/search",
    noIndex: Boolean(q),
  });
}

function normalize(value: string | undefined) {
  return value?.trim() || undefined;
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = normalize(params.q);
  const city = normalize(params.city);
  const countryInput = normalize(params.countryCode)?.toUpperCase();
  const countryCode = getCountryName(countryInput) ? countryInput : undefined;
  const category = normalize(params.category);
  const zip = normalize(params.zip)?.slice(0, 20);
  const ai = params.ai === "1";
  const minRating = params.minRating ? Number(params.minRating) : undefined;
  const verified = params.verified === "1";
  const sort = (params.sort as "relevance" | "rating" | "reviews" | "newest" | undefined) ?? "relevance";
  const page = Math.max(1, Number(params.page) || 1);

  const [categories, cities, results] = await Promise.all([
    getCategories(),
    getCities(),
    searchBusinesses({ q, city, countryCode, category, postalCode: zip, minRating, verified, sort, page, perPage: 12 }),
  ]);

  const activeFilters = [
    q ? { label: `“${q}”`, key: "q" } : null,
    city ? { label: cities.find((item) => item.slug === city) ? formatCityLabel(cities.find((item) => item.slug === city)!) : city, key: "city" } : null,
    countryCode ? { label: getCountryName(countryCode) ?? countryCode, key: "countryCode" } : null,
    category ? { label: categories.find((item) => item.slug === category)?.name ?? category, key: "category" } : null,
    zip ? { label: `Postal ${zip}`, key: "zip" } : null,
    minRating ? { label: `${minRating}+ stars`, key: "minRating" } : null,
    verified ? { label: "Verified only", key: "verified" } : null,
  ].filter((item): item is { label: string; key: string } => Boolean(item));

  function href(overrides: Record<string, string | undefined>) {
    const next = new URLSearchParams();
    const values: Record<string, string | undefined> = {
      q,
      city,
      countryCode,
      category,
      zip,
      minRating: minRating ? String(minRating) : undefined,
      verified: verified ? "1" : undefined,
      sort: sort === "relevance" ? undefined : sort,
      page: page > 1 ? String(page) : undefined,
      ...overrides,
    };
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
    }
    const query = next.toString();
    return query ? `/search?${query}` : "/search";
  }

  const filterForm = (
    <form action="/search" method="get" className="space-y-4">
      {q ? <input type="hidden" name="q" value={q} /> : null}
      <div>
        <label htmlFor="filter-country" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">Country</label>
        <select id="filter-country" name="countryCode" defaultValue={countryCode ?? ""} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50">
          <option value="">All countries</option>
          {COUNTRY_OPTIONS.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="filter-category" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">Category</label>
        <select id="filter-category" name="category" defaultValue={category ?? ""} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50">
          <option value="">All categories</option>
          {categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="filter-zip" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">Postal code</label>
        <input id="filter-zip" name="zip" maxLength={20} defaultValue={zip ?? ""} placeholder="e.g. 94901 or SW1A 1AA" className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50" />
      </div>
      <div>
        <label htmlFor="filter-city" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">City</label>
        <select id="filter-city" name="city" defaultValue={city ?? ""} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50">
          <option value="">All cities</option>
          {cities.map((item) => <option key={item.id} value={item.slug}>{formatCityLabel(item)}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="filter-rating" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">Minimum rating</label>
        <select id="filter-rating" name="minRating" defaultValue={minRating ? String(minRating) : ""} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50">
          <option value="">Any rating</option>
          <option value="4.5">4.5+ stars</option>
          <option value="4">4.0+ stars</option>
          <option value="3">3.0+ stars</option>
        </select>
      </div>
      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface/60 px-3 py-3 text-sm font-medium text-foreground">
        <input type="checkbox" name="verified" value="1" defaultChecked={verified} className="h-4 w-4 rounded border-line text-brand focus:ring-brand" />
        <ShieldCheck className="h-4 w-4 text-success" /> Verified profiles only
      </label>
      <div className="flex gap-2">
        <button type="submit" className={buttonClasses({ className: "flex-1" })}>Apply filters</button>
        <Link href="/search" className={buttonClasses({ variant: "outline", size: "icon" })} aria-label="Clear filters">
          <X className="h-4 w-4" />
        </Link>
      </div>
    </form>
  );

  return (
    <div className="container py-8 lg:py-12">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
          {ai ? "AI business search" : "Directory search"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {q ? `Results for “${q}”` : "Find a local business you can trust."}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {ai
            ? "TapOrScan AI reads the job, recommends a shortlist with reasons, and still shows every matching profile below."
            : "Filter by category, city, rating, and verification. Every result links to a full profile with reviews and a TapScore."}
        </p>
      </div>

      <SearchBar
        categories={categories}
        cities={cities}
        defaults={{ q, city, countryCode, category }}
        variant="compact"
        className="mt-5"
      />

      <div className="mt-5">
        <AiSearchPanel
          key={`${q ?? ""}-${city ?? ""}-${countryCode ?? ""}-${category ?? ""}-${ai ? "ai" : "keyword"}`}
          cities={cities}
          categories={categories}
          initialQuery={q ?? ""}
          initialCity={city ?? ""}
          initialCountryCode={countryCode ?? ""}
          initialCategory={category ?? ""}
          autoRun={ai}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-4">
          <div className="hidden rounded-2xl border border-line bg-card p-5 shadow-card lg:block">
            <div className="mb-4 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-bold text-foreground">Filters</h2>
            </div>
            {filterForm}
          </div>
          <ComparePicker rows={results.rows} />
          <details className="rounded-2xl border border-line bg-card p-4 shadow-card lg:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold text-foreground">
              <SlidersHorizontal className="h-4 w-4 text-brand" /> Filters
              {activeFilters.length ? <Badge tone="brand">{activeFilters.length}</Badge> : null}
            </summary>
            <div className="mt-4">{filterForm}</div>
          </details>
          <AdSlot compact />
        </aside>

        <div>
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-foreground">
                {results.total.toLocaleString()} {results.total === 1 ? "business" : "businesses"}
                {q ? ` matching “${q}”` : ""}
              </p>
              <p className="mt-0.5 text-xs text-muted">Page {results.page} of {results.pages}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold text-muted">Sort:</span>
              {[
                { key: "relevance", label: "Best match" },
                { key: "rating", label: "Top rated" },
                { key: "reviews", label: "Most reviewed" },
                { key: "newest", label: "Newest" },
              ].map((option) => (
                <Link
                  key={option.key}
                  href={href({ sort: option.key === "relevance" ? undefined : option.key, page: undefined })}
                  className={cn(
                    "rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition",
                    sort === option.key ? "bg-brand text-white" : "bg-surface text-muted hover:text-foreground",
                  )}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>

          {activeFilters.length ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {activeFilters.map((filter) => (
                <Link
                  key={filter.key}
                  href={href({ [filter.key]: undefined, page: undefined })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 transition hover:bg-brand-100 dark:text-brand"
                >
                  {filter.label} <X className="h-3 w-3" />
                </Link>
              ))}
              <Link href="/search" className="text-[11px] font-semibold text-muted hover:text-foreground">Clear all</Link>
            </div>
          ) : null}

          {results.rows.length ? (
            <div className="mt-4 space-y-3">
              {results.rows.map((row) => (
                <BusinessListCard key={row.business.id} data={row} />
              ))}
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                icon={<SearchIcon className="h-6 w-6" />}
                title="No businesses match those filters"
                description="Try a broader category, a nearby city, or fewer filters. If you own a local business, you can add it for free."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Link href="/search" className={buttonClasses({ variant: "outline" })}>Clear filters</Link>
                    <Link href="/register" className={buttonClasses()}>Add your business</Link>
                  </div>
                }
              />
            </div>
          )}

          {results.pages > 1 ? (
            <nav className="mt-6 flex items-center justify-center gap-1" aria-label="Search pagination">
              <Link
                href={href({ page: results.page > 2 ? String(results.page - 1) : undefined })}
                aria-disabled={results.page === 1}
                className={cn(
                  buttonClasses({ variant: "outline", size: "icon" }),
                  results.page === 1 && "pointer-events-none opacity-40",
                )}
              >
                <ChevronLeft className="h-4 w-4" />
              </Link>
              {Array.from({ length: Math.min(5, results.pages) }, (_, index) => {
                const first = Math.max(1, Math.min(results.page - 2, results.pages - 4));
                const number = first + index;
                if (number > results.pages) return null;
                return (
                  <Link
                    key={number}
                    href={href({ page: number === 1 ? undefined : String(number) })}
                    className={cn(
                      "inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-semibold transition",
                      number === results.page ? "bg-brand text-white" : "border border-line bg-card text-muted hover:text-foreground",
                    )}
                  >
                    {number}
                  </Link>
                );
              })}
              <Link
                href={href({ page: String(Math.min(results.pages, results.page + 1)) })}
                aria-disabled={results.page === results.pages}
                className={cn(
                  buttonClasses({ variant: "outline", size: "icon" }),
                  results.page === results.pages && "pointer-events-none opacity-40",
                )}
              >
                <ChevronRight className="h-4 w-4" />
              </Link>
            </nav>
          ) : null}

          <div className="mt-8 grid gap-3 rounded-2xl border border-line bg-card p-5 shadow-card sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: "Verification is evidence-based", body: "Identity, license, and insurance are reviewed separately." },
              { icon: Star, title: "Reviews are not for sale", body: "Owners can reply, but they cannot edit or buy a better rating." },
              { icon: MapPin, title: "Local, not a generic index", body: "City and category pages are built for the way neighbors search." },
            ].map((item) => (
              <div key={item.title} className="flex gap-2.5">
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <div>
                  <p className="text-xs font-bold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-muted">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
