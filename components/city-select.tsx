"use client";

import { useId, useMemo, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { cityLocationLabel, type CityLocation } from "@/lib/location";
import { cn } from "@/lib/utils";

export type CityOption = CityLocation & {
  id: string;
  slug?: string;
  status?: "PENDING" | "ACTIVE" | "REJECTED";
};

export function matchesCity(city: CityOption, query: string) {
  const needle = query.trim().toLocaleLowerCase();
  return !needle || [city.name, city.state, city.stateCode, city.country, city.countryCode, city.slug]
    .filter(Boolean).some((value) => value!.toLocaleLowerCase().includes(needle));
}

export function CitySelect({
  cities,
  value,
  onChangeAction,
  id,
  label = "City",
  includePending = false,
  compact = false,
  className,
}: {
  cities: CityOption[];
  value: string;
  onChangeAction: (id: string) => void;
  id?: string;
  label?: string;
  includePending?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [query, setQuery] = useState("");
  const options = useMemo(() => cities
    .filter((city) => (includePending || !city.status || city.status === "ACTIVE") && matchesCity(city, query))
    .sort((a, b) => cityLocationLabel(a).localeCompare(cityLocationLabel(b))), [cities, query, includePending]);
  const selected = cities.find((city) => city.id === value);
  const selectionIsFiltered = selected && !options.some((city) => city.id === selected.id);

  return (
    <div className={cn("space-y-2", compact && "grid grid-cols-2 gap-1 space-y-0", className)}>
      <label htmlFor={inputId} className={cn("block text-xs font-semibold text-foreground", compact && "sr-only")}>{label}</label>
      {id ? <input type="hidden" name="city" value={value} /> : null}
      <div className="relative">
        <Search className={cn("pointer-events-none absolute h-4 w-4 text-muted", compact ? "left-2 top-3" : "left-3 top-3.5")} aria-hidden />
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="City search"
          autoComplete="off"
          aria-label="Filter the city list by city, state or country"
          className={cn("w-full rounded-xl border border-line bg-card text-foreground outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10", compact ? "h-10 pl-8 pr-2 text-xs" : "h-11 pl-9 pr-3 text-sm")}
        />
        {value ? <button type="button" onClick={() => onChangeAction("")} className="mt-1.5 text-[10px] font-semibold text-brand hover:underline" aria-label="Clear city selection">Clear city</button> : null}
      </div>
      <div className="relative">
        <MapPin className={cn("pointer-events-none absolute h-4 w-4 text-muted", compact ? "left-2 top-3" : "left-3 top-3.5")} aria-hidden />
        <select
          value={value}
          onChange={(event) => onChangeAction(event.target.value)}
          aria-label={`${label}, ${options.length} matching locations`}
          className={cn("w-full rounded-xl border border-line bg-card text-foreground outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10", compact ? "h-10 pl-8 pr-2 text-xs" : "h-11 pl-9 pr-3 text-sm")}
        >
          <option value="">{compact ? "Any city" : "Choose a city"}</option>
          {selectionIsFiltered ? <option value={selected.id}>{cityLocationLabel(selected, true)}</option> : null}
          {options.map((city) => (
            <option key={city.id} value={city.id}>
              {cityLocationLabel(city, true)}{city.status && city.status !== "ACTIVE" ? ` — ${city.status.toLowerCase()} approval` : ""}
            </option>
          ))}
        </select>
      </div>
      <p className={cn("text-[10px] leading-5 text-muted", compact && "sr-only")} role="status">
        {options.length} matching cities{query ? ` for “${query.trim()}”` : " worldwide"}. Search first to narrow the list.
      </p>
      {selected && selected.status && selected.status !== "ACTIVE" ? (
        <p className="rounded-lg border border-warning/20 bg-warning/5 px-3 py-2 text-[11px] leading-5 text-foreground">
          <strong className="font-bold">{selected.name} is {selected.status === "PENDING" ? "awaiting city approval." : "not approved."}</strong>{" "}
          {selected.status === "PENDING" ? "The city page will publish automatically after approval." : "Choose another city or request a corrected city."}
        </p>
      ) : null}
    </div>
  );
}
