"use client";

import { useEffect, useState } from "react";
import { MapPin, Mic, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import type { Category, City } from "@/lib/db/schema";
import { COUNTRY_OPTIONS, filterCitiesByCountry } from "@/lib/countries";
import { formatCityLabel } from "@/lib/location-display";
import { cn } from "@/lib/utils";

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

export function SearchBar({
  categories,
  cities,
  defaults,
  variant = "hero",
  className,
}: {
  categories: Pick<Category, "slug" | "name">[];
  cities: Pick<City, "slug" | "name" | "state" | "stateCode" | "country" | "countryCode">[];
  defaults?: { q?: string; city?: string; countryCode?: string; category?: string };
  variant?: "hero" | "compact";
  className?: string;
}) {
  const hero = variant === "hero";
  const [aiMode, setAiMode] = useState(hero);
  const [query, setQuery] = useState(defaults?.q ?? "");
  const defaultCity = cities.find((city) => city.slug === defaults?.city);
  const [countryCode, setCountryCode] = useState(defaults?.countryCode ?? defaultCity?.countryCode ?? "");
  const [city, setCity] = useState(defaults?.city ?? "");
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const filteredCities = filterCitiesByCountry(cities, countryCode);

  useEffect(() => {
    const speechWindow = window as SpeechWindow;
    setVoiceSupported(Boolean(speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition));
  }, []);

  function startVoiceSearch() {
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) setQuery(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    setListening(true);
    recognition.start();
  }

  return (
    <form
      action="/search"
      className={cn(
        "w-full",
        hero
          ? "rounded-2xl border border-line bg-card p-2 shadow-lift sm:rounded-2xl"
          : "rounded-2xl border border-line bg-card p-2 shadow-card",
        className,
      )}
    >
      {hero ? (
        <div className="flex items-center gap-1 px-1 pb-1.5 pt-1">
          <button
            type="button"
            aria-pressed={aiMode}
            onClick={() => setAiMode(true)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition",
              aiMode ? "bg-brand text-white shadow-sm" : "text-muted hover:bg-surface hover:text-foreground",
            )}
          >
            <Sparkles className="h-3.5 w-3.5" /> AI search
          </button>
          <button
            type="button"
            aria-pressed={!aiMode}
            onClick={() => setAiMode(false)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition",
              !aiMode ? "bg-foreground text-background shadow-sm" : "text-muted hover:bg-surface hover:text-foreground",
            )}
          >
            <Search className="h-3.5 w-3.5" /> Keywords
          </button>
          <span className="ml-auto hidden text-[10px] text-muted sm:inline">
            {aiMode ? "Describe the job in your own words" : "Search by business or service"}
          </span>
        </div>
      ) : null}

      {aiMode ? <input type="hidden" name="ai" value="1" /> : null}

      <div className={cn("grid grid-cols-2 gap-2", hero ? "lg:grid-cols-[1.35fr_0.85fr_0.9fr_0.9fr_auto]" : "sm:grid-cols-[1.35fr_0.9fr_0.9fr_0.9fr_auto]")}>
        <label className={cn("relative col-span-2 flex items-center", hero ? "lg:col-span-1" : "sm:col-span-1")}>
          <Search className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-muted" />
          <input
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={aiMode ? "Describe what you need…" : "What do you need?"}
            className="h-11 w-full rounded-xl border-0 bg-transparent pl-11 pr-11 text-sm text-foreground outline-none placeholder:text-muted/70"
            aria-label={aiMode ? "Describe the job you need help with" : "Search for a business or service"}
          />
          {voiceSupported ? (
            <button
              type="button"
              onClick={startVoiceSearch}
              className={cn(
                "absolute right-2 flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-surface hover:text-brand",
                listening && "animate-pulse bg-brand-50 text-brand",
              )}
              aria-label={listening ? "Listening…" : "Search by voice"}
              title="Search by voice"
            >
              <Mic className="h-4 w-4" />
            </button>
          ) : null}
        </label>
        <label className="relative flex items-center border-line sm:border-l">
          <select
            name="countryCode"
            value={countryCode}
            onChange={(event) => { setCountryCode(event.target.value); setCity(""); }}
            aria-label="Country"
            className="h-11 w-full appearance-none rounded-xl border-0 bg-transparent px-3 text-[12px] font-medium text-foreground outline-none sm:text-[13px]"
          >
            <option value="">Any country</option>
            {COUNTRY_OPTIONS.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
          </select>
        </label>
        <label className="relative flex items-center border-line sm:border-l">
          <MapPin className="pointer-events-none absolute left-2.5 h-4 w-4 text-muted" />
          <select
            name="city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            aria-label="City"
            className="h-11 w-full appearance-none rounded-xl border-0 bg-transparent pl-8 pr-4 text-[12px] font-medium text-foreground outline-none sm:text-[13px]"
          >
            <option value="">{countryCode && filteredCities.length === 0 ? "No city listings yet" : countryCode ? "Any city" : "All cities"}</option>
            {filteredCities.map((item) => (
              <option key={item.slug} value={item.slug}>
                {formatCityLabel(item)}
              </option>
            ))}
          </select>
        </label>
        <label className="relative flex items-center border-line sm:border-l">
          <Sparkles className="pointer-events-none absolute left-2.5 h-4 w-4 text-muted" />
          <select
            name="category"
            defaultValue={defaults?.category ?? ""}
            aria-label="Category"
            className="h-11 w-full appearance-none rounded-xl border-0 bg-transparent pl-8 pr-4 text-[12px] font-medium text-foreground outline-none sm:text-[13px]"
          >
            <option value="">Category</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" size="lg" className={cn("col-span-2 h-11 px-4", hero ? "lg:col-span-1" : "sm:col-span-1")}>
          {aiMode ? <Sparkles className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          {aiMode ? "Ask AI" : "Search"}
        </Button>
      </div>
      {hero ? (
        <p className="flex items-center gap-1.5 px-3 pb-1 pt-1 text-[11px] text-muted">
          <Sparkles className="h-3 w-3 shrink-0 text-brand" />
          {aiMode
            ? "TapOrScan AI reads the job, filters by city and category, and explains every recommendation."
            : "Tip: describe the job in your own words. TapOrScan AI will translate it into the right category."}
        </p>
      ) : null}
    </form>
  );
}
