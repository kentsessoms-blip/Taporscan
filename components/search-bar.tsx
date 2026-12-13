import { MapPin, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import type { Category, City } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

export function SearchBar({
  categories,
  cities,
  defaults,
  variant = "hero",
  className,
}: {
  categories: Pick<Category, "slug" | "name">[];
  cities: Pick<City, "slug" | "name" | "stateCode">[];
  defaults?: { q?: string; city?: string; category?: string };
  variant?: "hero" | "compact";
  className?: string;
}) {
  const hero = variant === "hero";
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
      <div className={cn("grid gap-2", hero ? "lg:grid-cols-[1.5fr_0.9fr_0.9fr_auto]" : "sm:grid-cols-[1.5fr_1fr_1fr_auto]")}>
        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-muted" />
          <input
            name="q"
            defaultValue={defaults?.q}
            placeholder="What do you need?"
            className="h-12 w-full rounded-xl border-0 bg-transparent pl-11 pr-3 text-sm text-foreground outline-none placeholder:text-muted/70"
            aria-label="Search for a business or service"
          />
        </label>
        <label className="relative flex items-center border-line sm:border-l">
          <MapPin className="pointer-events-none absolute left-2.5 h-4 w-4 text-muted" />
          <select
            name="city"
            defaultValue={defaults?.city ?? ""}
            aria-label="City"
            className="h-12 w-full appearance-none rounded-xl border-0 bg-transparent pl-8 pr-6 text-[13px] font-medium text-foreground outline-none"
          >
            <option value="">City</option>
            {cities.map((city) => (
              <option key={city.slug} value={city.slug}>
                {city.name}, {city.stateCode}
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
            className="h-12 w-full appearance-none rounded-xl border-0 bg-transparent pl-8 pr-6 text-[13px] font-medium text-foreground outline-none"
          >
            <option value="">Category</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" size="lg" className={hero ? "h-12 px-4" : "h-12"}>
          <Search className="h-4 w-4" /> Search
        </Button>
      </div>
      {hero ? (
        <p className="flex items-center gap-1.5 px-3 pb-1 pt-1 text-[11px] text-muted">
          <Sparkles className="h-3 w-3 text-brand" /> Tip: describe the job in your own words. Tap or Scan AI
          will translate it into the right category.
        </p>
      ) : null}
    </form>
  );
}
