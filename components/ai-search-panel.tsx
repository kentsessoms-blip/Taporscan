"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ExternalLink, Globe2, Loader2, MapPin, Search, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Badge, Button, inputClasses } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import type { Business, Category, City } from "@/lib/db/schema";
import { COUNTRY_OPTIONS, filterCitiesByCountry } from "@/lib/countries";
import { formatCityLabel } from "@/lib/location-display";
import { cn } from "@/lib/utils";

type Recommendation = {
  business: Business;
  category: Category;
  city: City;
  reason: string;
};

type Result = {
  answer: string;
  followUp: string;
  source: "ai" | "fallback";
  recommended: Recommendation[];
  web?: {
    configured: boolean;
    provider: string | null;
    results: { title: string; url: string; snippet: string; domain: string }[];
    error?: string;
  };
};

export function AiSearchPanel({
  cities,
  categories,
  initialQuery = "",
  initialCity = "",
  initialCountryCode = "",
  initialCategory = "",
  autoRun = false,
  className,
}: {
  cities: Pick<City, "slug" | "name" | "state" | "stateCode" | "country" | "countryCode">[];
  categories: Pick<Category, "slug" | "name">[];
  initialQuery?: string;
  initialCity?: string;
  initialCountryCode?: string;
  initialCategory?: string;
  autoRun?: boolean;
  className?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);
  const [countryCode, setCountryCode] = useState(initialCountryCode);
  const [category, setCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const autoRan = useRef<string | null>(null);
  const { toast } = useToast();
  const filteredCities = filterCitiesByCountry(cities, countryCode);

  async function runSearch() {
    if (query.trim().length < 2) {
      toast({ title: "Tell us what you need", description: "A few words is enough.", tone: "error" });
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/ai/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, city, countryCode: countryCode || undefined, category }),
      });
      const data = (await response.json()) as Result & { error?: string };
      if (!response.ok) throw new Error(data.error ?? "AI search failed");
      setResult(data);
    } catch (error) {
      toast({
        title: "AI search is unavailable",
        description: error instanceof Error ? error.message : "Use keyword search below.",
        tone: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    void runSearch();
  }

  useEffect(() => {
    if (!autoRun || initialQuery.trim().length < 2 || autoRan.current === initialQuery) return;
    autoRan.current = initialQuery;
    void runSearch();
    // The query, city, and category are initialized from the same URL parameters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRun, initialQuery]);

  return (
    <div className={cn("overflow-hidden rounded-2xl border border-brand/20 bg-card shadow-card", className)}>
      <div className="border-b border-line bg-gradient-to-r from-brand-50 to-card p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold text-foreground">Ask TapOrScan AI</h2>
              <Badge tone="brand">Beta</Badge>
            </div>
            <p className="mt-0.5 text-xs leading-5 text-muted">
              Describe the job in your own words. We only recommend real, published profiles.
            </p>
          </div>
        </div>
        <form onSubmit={submit} className="mt-4 space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-brand" />
            <textarea
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              rows={2}
              placeholder="e.g. My roof is leaking after the storm and I need someone who can inspect it this week"
              className={cn(inputClasses(), "h-auto min-h-[76px] resize-none py-3 pl-10")}
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <select
              value={countryCode}
              onChange={(event) => { setCountryCode(event.target.value); setCity(""); }}
              className={cn(inputClasses(), "h-10 min-w-0 text-xs")}
              aria-label="AI search country"
            >
              <option value="">Any country</option>
              {COUNTRY_OPTIONS.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
            </select>
            <select
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className={cn(inputClasses(), "h-10 min-w-0 text-xs")}
              aria-label="AI search city"
            >
              <option value="">Any city</option>
              {filteredCities.map((item) => (
                <option key={item.slug} value={item.slug}>{formatCityLabel(item)}</option>
              ))}
            </select>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={cn(inputClasses(), "h-10 min-w-0 text-xs")}
              aria-label="AI search category"
            >
              <option value="">Any category</option>
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>{item.name}</option>
              ))}
            </select>
            <Button type="submit" disabled={loading} className="h-10 w-full shrink-0 sm:w-auto">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? "Thinking..." : "Ask AI"}
            </Button>
          </div>
        </form>
      </div>

      {result ? (
        <div className="p-4 sm:p-5">
          <div className="rounded-xl bg-brand-50 p-4">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand">
              <Sparkles className="h-3.5 w-3.5" /> {result.source === "ai" ? "AI answer" : "Keyword-backed answer"}
            </div>
            <p className="mt-2 text-sm leading-6 text-foreground">{result.answer}</p>
          </div>
          <div className="mt-3 space-y-2">
            {result.recommended.map((item, index) => (
              <Link
                key={item.business.id}
                href={`/business/${item.business.slug}`}
                className="group flex gap-3 rounded-xl border border-line p-3 transition hover:border-brand/25 hover:bg-surface"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-xs font-bold text-brand">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-bold text-foreground">{item.business.name}</p>
                    {item.business.verified ? <ShieldCheck className="h-3.5 w-3.5 text-success" /> : null}
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {item.category.name} · {formatCityLabel(item.city)}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">{item.reason}</p>
                  <div className="mt-1 flex items-center gap-2 text-[10px] text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 fill-warning text-warning" />
                      {Number(item.business.ratingAvg).toFixed(1)} ({item.business.reviewCount})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {item.business.serviceArea}
                    </span>
                  </div>
                </div>
                <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
              </Link>
            ))}
          </div>
          {result.web?.configured ? (
            <div className="mt-4 rounded-xl border border-line bg-surface/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted"><Globe2 className="h-3.5 w-3.5 text-brand" /> Live web context</p>
                <span className="rounded-full bg-card px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-muted">{result.web.provider}</span>
              </div>
              {result.web.results.length ? (
                <div className="mt-2 grid gap-2">
                  {result.web.results.map((source) => (
                    <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="group rounded-lg border border-line bg-card p-2.5 transition hover:border-brand/30">
                      <p className="flex items-start justify-between gap-2 text-[11px] font-bold text-foreground">{source.title}<ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-muted group-hover:text-brand" /></p>
                      <p className="mt-0.5 text-[10px] font-medium text-brand">{source.domain}</p>
                      {source.snippet ? <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-muted">{source.snippet}</p> : null}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-[10px] leading-4 text-muted">{result.web.error ? `Live web search is configured but unavailable: ${result.web.error}` : "No live web sources were returned for this query."}</p>
              )}
            </div>
          ) : null}
          <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-4 text-muted">
            <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-brand" />
            {result.followUp} {result.web?.configured ? "Directory recommendations and live web sources are shown separately." : "Live web search is not connected, so this answer uses published TapOrScan profiles only."} Confirm details with the business.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 text-[11px] text-muted">
          <span className="font-semibold text-foreground">Try:</span>
          {["emergency plumber", "family dentist", "dog-friendly cafe", "bike tune-up"].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="rounded-full border border-line px-2.5 py-1 transition hover:border-brand/30 hover:text-brand"
            >
              {term}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
