"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, ChevronDown, Search, X } from "lucide-react";
import { CategoryIcon } from "@/components/logo";
import { ServiceIcon } from "@/components/service-icon";
import { groupedCategories, matchesCategory } from "@/lib/category-catalog";

const colors = [
  "bg-blue-50 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
  "bg-violet-50 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
  "bg-teal-50 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300",
  "bg-orange-50 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300",
  "bg-rose-50 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300",
  "bg-cyan-50 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300",
];

type DirectoryItem = {
  slug: string;
  name: string;
  count: number;
  icon: string;
  description: string | null;
};

export function CategoryBrowser({ items }: { items: DirectoryItem[] }) {
  const [query, setQuery] = useState("");
  const [listedOnly, setListedOnly] = useState(false);
  const searching = query.trim().length > 0;
  const results = useMemo(() => items.filter(item =>
    (!listedOnly || item.count > 0) && matchesCategory(item, query)), [items, listedOnly, query]);
  const groups = useMemo(() => groupedCategories(results), [results]);
  function reset() {
    setListedOnly(false);
    setQuery("");
  }

  return (
    <section aria-label="Business categories" className="container py-8 lg:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search aria-hidden className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-muted" />
          <input
            type="search" value={query} onChange={e => setQuery(e.target.value)}
            aria-label="Find a category or service" placeholder="Try a barber, dentist or repair shop"
            className="h-[52px] w-full rounded-xl border border-line bg-card py-3.5 pl-12 pr-4 text-base text-foreground shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground">
          <input type="checkbox" checked={listedOnly} onChange={e => setListedOnly(e.target.checked)} className="h-4 w-4 accent-brand" />
          Only show categories with listings
        </label>
      </div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" role="status">
          {results.length} {results.length === 1 ? "category" : "categories"} in {groups.length} {groups.length === 1 ? "group" : "groups"}
        </p>
        {(searching || listedOnly) && (
          <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
            <X className="h-4 w-4" aria-hidden /> Clear filters
          </button>
        )}
      </div>
      {groups.length === 0 && (
        <div className="rounded-2xl border border-line bg-card px-5 py-10 text-center">
          <h2 className="font-display text-xl font-bold text-foreground">No matching categories</h2>
          <p className="mt-2 text-sm text-muted">Try a shorter search or clear the filters.</p>
          <Link href="/dashboard/new" className="mt-4 inline-block font-semibold text-brand">List your business</Link>
        </div>
      )}
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map(group => {
          const tint = colors[Array.from(group.name).reduce((sum,c) => sum+c.charCodeAt(0),0) % colors.length];
          const total = group.items.reduce((n, item) => n + item.count, 0);
          const examples = [...group.items].sort((a,b) => b.count - a.count).slice(0,3);
          return (
            <details key={group.name + ":" + query.trim() + ":" + listedOnly}
              open={items.length <= 30 || searching || listedOnly || groups.length === 1}
              className="group rounded-2xl border border-line bg-card shadow-card open:border-brand/40">
              <summary className="flex cursor-pointer list-none items-start gap-3 rounded-2xl p-4 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tint}`}>
                  <CategoryIcon name={examples[0]?.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-base font-bold leading-6 text-foreground">{group.name}</span>
                  <span className="mt-1 block text-xs text-muted">
                    {group.items.length} {group.items.length === 1 ? "category" : "categories"} · {total} {total === 1 ? "listing" : "listings"}
                  </span>
                  <span className="mt-2 line-clamp-2 text-xs leading-5 text-muted group-open:hidden">{examples.map(item => item.name).join(", ")}</span>
                </span>
                <ChevronDown aria-hidden className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <ul className="mx-4 divide-y divide-line border-t border-line pb-2">
                {group.items.map(item => (
                  <li key={item.slug} className="flex items-center justify-between gap-3 text-sm">
                    <Link prefetch={false} className="flex flex-1 items-center gap-2.5 py-3 font-medium text-foreground hover:text-brand hover:underline"
                      href={`/categories/${item.slug}`}>
                      <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${tint}`}>
                        <ServiceIcon slug={item.slug} name={item.name} icon={item.icon} />
                      </span>
                      {item.name}
                    </Link>
                    {item.count ? (
                      <span className="rounded-full bg-surface px-2 py-1 text-xs font-semibold text-muted">
                        {item.count} <span className="sr-only">{item.count === 1 ? "listing" : "listings"}</span>
                      </span>
                    ) : (
                      <Link prefetch={false} href={`/dashboard/new?category=${encodeURIComponent(item.slug)}`}
                        className="inline-flex shrink-0 items-center gap-1 py-3 text-xs font-semibold text-brand hover:underline"
                        aria-label={`List a business in ${item.name}`}>List yours <ArrowUpRight aria-hidden className="h-3.5 w-3.5" /></Link>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>
    </section>
  );
}
