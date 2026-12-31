"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";
import { CitySelect, type CityOption } from "@/components/city-select";
import { buttonClasses } from "@/components/ui/primitives";

type FilterCategory = { id: string; slug: string; name: string };

export function SearchFilterForm({
  categories,
  cities,
  q,
  city,
  category,
  country,
  zip,
  minRating,
  verified,
}: {
  categories: FilterCategory[];
  cities: CityOption[];
  q?: string;
  city?: string;
  category?: string;
  country?: string;
  zip?: string;
  minRating?: number;
  verified: boolean;
}) {
  const [selectedCity, setSelectedCity] = useState(city ?? "");
  const countryOptions = Array.from(new Map(cities.map((item) => [item.countryCode ?? "US", item.country ?? (item.countryCode === "US" ? "United States" : item.countryCode ?? "United States")])).entries())
    .sort((a, b) => a[1].localeCompare(b[1]));
  return (
    <form action="/search" method="get" className="space-y-4">
      {q ? <input type="hidden" name="q" value={q} /> : null}
      <div>
        <label htmlFor="filter-category" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">Category</label>
        <select id="filter-category" name="category" defaultValue={category ?? ""} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50">
          <option value="">All categories</option>
          {categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="filter-zip" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">ZIP / postal code</label>
        <input id="filter-zip" name="zip" maxLength={20} defaultValue={zip ?? ""} placeholder="e.g. 94901" className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50" />
      </div>
      <CitySelect cities={cities} value={selectedCity} onChangeAction={setSelectedCity} id="filter-city" label="City search" />
      <div>
        <label htmlFor="filter-country" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted">Country / territory</label>
        <select id="filter-country" name="country" defaultValue={country ?? ""} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50">
          <option value="">All countries</option>
          {countryOptions.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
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
}
