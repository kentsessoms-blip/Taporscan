"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, MapPin, Search } from "lucide-react";
import { Button, EmptyState } from "@/components/ui/primitives";
import { isUnitedStates, type CityLocation } from "@/lib/location";
import { matchesCity } from "@/components/city-select";

export type DirectoryCity = CityLocation & {
  id: string;
  slug: string;
  description: string | null;
  count: number;
};

export function filterDirectoryCities(cities: DirectoryCity[], query: string, scope: "all" | "US" | "world") {
  return cities.filter((city) => {
    if (scope === "US" && !isUnitedStates(city)) return false;
    if (scope === "world" && isUnitedStates(city)) return false;
    const location = { ...city, slug: city.slug, id: city.id };
    return matchesCity(location, query);
  });
}

export function CityDirectory({ cities }: { cities: DirectoryCity[] }) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"all" | "US" | "world">("all");
  const [visible, setVisible] = useState(24);
  const results = useMemo(() => filterDirectoryCities(cities, query, scope)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)), [cities, query, scope]);
  const shown = results.slice(0, visible);
  const countries = new Set(cities.filter((city) => !isUnitedStates(city)).map((city) => city.countryCode)).size;
  return (
    <div className="mt-7 space-y-5">
      <div className="grid gap-3 rounded-2xl border border-line bg-card p-4 sm:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setVisible(24); }}
            placeholder="Search a city, state, country or ZIP"
            aria-label="Search city directory"
            className="h-11 w-full rounded-xl border border-line bg-background pl-10 pr-4 text-sm outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
          />
        </div>
        <div className="flex gap-1 rounded-xl bg-surface p-1" aria-label="City region">
          {([['all', 'All cities'], ['US', 'United States'], ['world', 'Worldwide']] as const).map(([value, label]) => (
            <button key={value} type="button" aria-pressed={scope === value} onClick={() => { setScope(value); setVisible(24); }} className={`rounded-lg px-3 py-2 text-[11px] font-bold transition ${scope === value ? "bg-card text-brand shadow-sm" : "text-muted hover:text-foreground"}`}>{label}</button>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted" role="status">
        {results.length.toLocaleString()} cities across the United States and {countries} countries and territories. Showing {Math.min(visible, results.length).toLocaleString()}.
      </p>
      {shown.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((city) => (
              <Link key={city.id} href={`/cities/${city.slug}`} className="group relative overflow-hidden rounded-2xl border border-line bg-card p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-lift">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand/5 transition group-hover:bg-brand/10" />
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand"><MapPin className="h-5 w-5" /></span>
                <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-foreground">{city.name}</h2>
                <p className="mt-1 text-xs text-muted">{city.state}{!isUnitedStates(city) ? `, ${city.country}` : ""}</p>
                <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">{city.description ?? `Discover local businesses in ${city.name}.`}</p>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted"><Building2 className="h-3.5 w-3.5 text-brand" /> {city.count} businesses</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand">Explore <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span>
                </div>
              </Link>
            ))}
          </div>
          {visible < results.length ? <div className="text-center"><Button type="button" variant="outline" onClick={() => setVisible((value) => value + 24)}>Show more cities</Button></div> : null}
        </>
      ) : <EmptyState title="No matching city yet" description="Try a state or country, or register your business and request a new city for admin review." />}
    </div>
  );
}
