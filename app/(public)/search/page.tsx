import { countryName } from "@/lib/countries";
import { locationInput as placeInput, locationLabel, locationQuery, mapsSearch, resolveDirectorySearch, US_STATES } from "@/lib/directory-location";
import { NationwideResults } from "@/components/nationwide-results";
import { CategoryOptions } from "@/components/category-options";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { AiSearchPanel } from "@/components/ai-search-panel";
import { BusinessListCard } from "@/components/business-card";
import { ComparePicker } from "@/components/compare-picker";
import { SearchBar } from "@/components/search-bar";
import { buttonClasses, Badge } from "@/components/ui/primitives";
import { getCategories, getCities, searchBusinesses } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  city?: string;
  where?: string;
  country?: string;
  state?: string;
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
  const q = normalize(params.q);
  return buildMetadata({
    title: q ? `Search results for “${q}”` : "Worldwide business search",
    description: q
      ? `Compare verified local businesses for “${q}” on TapOrScan. See reviews, TapScores, and contact details.`
      : "Search verified local businesses by category, city, rating, and review quality. Use AI search to describe the job in plain language.",
    path: "/search",
    noIndex: Object.values(params).some(Boolean),
  });
}

function normalize(value: unknown) {
  const first = Array.isArray(value) ? value[0] : value;
  return typeof first === "string" ? first.trim().slice(0,500) || undefined : undefined;
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [categories, cities] = await Promise.all([getCategories(), getCities()]);
  const { q, loc } = resolveDirectorySearch({
    q: normalize(params.q), where: normalize(params.where), city: normalize(params.city),
    country: normalize(params.country) ?? "ALL", state: normalize(params.state), zip: normalize(params.zip),
  }, cities);
  const where = placeInput(loc);
  const area = locationLabel(loc) || countryName(loc.country);
  const scoped = !!where || loc.country !== "ALL";
  const category = normalize(params.category);
  const categoryName = categories.find(item => item.slug === category)?.name;
  const ai = params.ai === "1" && q.length >= 2 && !loc.error;
  const stars = Number(normalize(params.minRating));
  const minRating = [3,4,4.5].includes(stars) ? stars : undefined;
  const verified = params.verified === "1";
  const sort = params.sort === "reviews" || params.sort === "rating" || params.sort === "newest" ? params.sort : "relevance";
  const pageNo = Number(normalize(params.page));
  const page = Number.isSafeInteger(pageNo) && pageNo > 0 && pageNo < 1000000 ? pageNo : 1;
  const results = await searchBusinesses({
    q, category, location: loc, minRating, verified, sort, page, perPage: 12, excludeDemo: true,
  });
  const service = [q, categoryName].filter((v,i,a) => v && a.indexOf(v) === i).join(" ").slice(0,500);
  const maps = mapsSearch(locationQuery(service || "local businesses",loc));
  const locationInput = loc.error ? normalize(params.where) || normalize(params.zip) || where : where;
  const baseKey = JSON.stringify([q,where,loc.country,category,ai,minRating,verified,sort,page,loc.error]);

  const activeFilters = [
    q ? { label: `“${q}”`, key: "q" } : null,
    scoped ? { label: area, key: "where" } : null,
    category ? { label: categories.find((item) => item.slug === category)?.name ?? category, key: "category" } : null,
    minRating ? { label: `${minRating}+ stars`, key: "minRating" } : null,
    verified ? { label: "Verified only", key: "verified" } : null,
  ].filter((item): item is { label: string; key: string } => Boolean(item));

  function href(overrides: Record<string, string | undefined>) {
    const next = new URLSearchParams();
    const values: Record<string, string | undefined> = {
      q,
      where,
      country: loc.country,
      category,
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

  const filterForm = (prefix: string) => (
    <form key={baseKey + prefix} action="/search" method="get" className="space-y-4">
      <input type="hidden" name="country" value={loc.country} />
      {sort !== "relevance" && <input type="hidden" name="sort" value={sort} />}
      {q ? <input type="hidden" name="q" value={q} /> : null}
      <div>
        <label htmlFor={prefix + "-category"} className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">Category</label>
        <select id={prefix + "-category"} name="category" defaultValue={category ?? ""} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50">
          <option value="">All categories</option>
          <CategoryOptions categories={categories} mode="slug" />
        </select>
      </div>
      {loc.country === "US" ? (
        <label className="block text-xs font-semibold text-foreground">
          State
          <select name="state" defaultValue={loc.state ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground">
            <option value="">All 50 states and DC</option>
            {Object.entries(US_STATES).map(([code,name]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
      ) : (
        <label className="block text-xs font-semibold text-foreground">
          State, province or region
          <input name="state" maxLength={80} defaultValue={loc.state ?? ""} placeholder="Any region" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground" />
        </label>
      )}
        <label className="block text-xs font-semibold text-foreground">
          City
          <input name="where" maxLength={120} defaultValue={loc.name ?? ""} placeholder="Any city" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground" />
        </label>
        <label className="block text-xs font-semibold text-foreground">
          {loc.country === "US" ? "ZIP code" : "Postal code"}
          <input name="zip" maxLength={20} defaultValue={loc.zip ?? ""} placeholder={loc.country === "US" ? "ZIP or ZIP+4" : "Any postal code"} className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground" />
        </label>
      <div>
        <label htmlFor={prefix + "-rating"} className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">Minimum rating</label>
        <select id={prefix + "-rating"} name="minRating" defaultValue={minRating ? String(minRating) : ""} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50">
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
          {ai ? "AI business search" : "Business directory"} · {area}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {q ? `Results for “${q}”` : scoped ? `Businesses in ${area}` : "Find businesses worldwide"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {ai
            ? "TapOrScan AI reads the job, recommends a shortlist with reasons, and still shows every matching profile below."
            : "Search worldwide, choose a country for nationwide results, or add a city, region or postal code."}
        </p>
      </div>

      <SearchBar
        categories={categories}
        cities={cities}
        key={baseKey}
        defaults={{ q, country: loc.country, where: locationInput, category, minRating: minRating?.toString(), verified, sort }}
        variant="compact"
        className="mt-5"
      />

      {loc.error && <p role="alert" className="mt-3 text-sm font-semibold text-foreground">{loc.error} <Link className="underline" href="/search">Reset search</Link></p>}
      <details key={"ai-" + baseKey} open={ai} className="mt-4">
        <summary className="mb-3 cursor-pointer text-sm font-semibold text-brand">Ask TapOrScan AI</summary>
        <AiSearchPanel
          key={baseKey}
          cities={cities}
          categories={categories}
          initialQuery={q ?? ""}
          initialCountry={loc.country}
          initialCity={locationInput}
          minRating={minRating}
          verified={verified}
          initialCategory={category ?? ""}
          autoRun={ai}
        />
      </details>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="hidden rounded-2xl border border-line bg-card p-5 shadow-card lg:block">
            <div className="mb-4 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-bold text-foreground">Filters</h2>
            </div>
            {filterForm("desktop")}
          </div>

          <details className="rounded-2xl border border-line bg-card p-4 shadow-card lg:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold text-foreground">
              <SlidersHorizontal className="h-4 w-4 text-brand" /> Filters
              {activeFilters.length ? <Badge tone="brand">{activeFilters.length}</Badge> : null}
            </summary>
            <div className="mt-4">{filterForm("mobile")}</div>
          </details>
          {results.rows.length > 1 && <ComparePicker rows={results.rows} />}
          <div className="hidden lg:block"><AdSlot compact /></div>
        </aside>

        <div>
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-foreground">
                {results.total.toLocaleString()} TapOrScan {results.total === 1 ? "profile" : "profiles"}
                {q ? ` matching “${q}”` : ""}
              </p>
              <p className="mt-0.5 text-xs text-muted">{area}{results.pages > 1 ? ` · Page ${results.page} of ${results.pages}` : ""}</p>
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
                  href={href(filter.key === "where" ? { where: undefined, country: "ALL", page: undefined } : { [filter.key]: undefined, page: undefined })}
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
              {results.rows.map(row => <BusinessListCard key={row.business.id} data={row} />)}
            </div>
          ) : !loc.error && (
            <div className="mt-4 rounded-2xl border border-line bg-card p-5">
              <h2 className="font-display font-bold text-foreground">
                {results.total ? "That page is out of range" : `No matching TapOrScan profiles ${scoped ? "in " + area : "worldwide"}`}
              </h2>
              <p className="mt-1 text-sm text-muted">Listings appear here when the business and city are approved.</p>
              <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-brand">
                {results.total > 0 && <Link href={href({page: undefined})}>First page</Link>}
                {where && loc.country !== "ALL" && <Link href={href({where: undefined, page: undefined})}>Search nationwide</Link>}
                {scoped && <Link href={href({where: undefined, country: "ALL", page: undefined})}>Search worldwide</Link>}
                <Link href={categoryName ? `/dashboard/new?category=${encodeURIComponent(category!)}` : "/dashboard/new"}>List your business</Link>
                {!service && <a href={maps} target="_blank" rel="noopener noreferrer">Search Google Maps</a>}
              </div>
            </div>
          )}

          {!loc.error && service.length >= 2 && page === 1 && (
            <NationwideResults key={baseKey} service={service} area={area} country={loc.country} where={where} maps={maps}
              auto={!ai && !results.total && !verified && !minRating} />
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
              { icon: MapPin, title: "Worldwide search", body: "Search across borders or narrow results to one country, region or city." },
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
