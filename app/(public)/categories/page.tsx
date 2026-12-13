import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { CategoryIcon } from "@/components/logo";
import { buttonClasses, Card, SectionHeading } from "@/components/ui/primitives";
import { getCategoriesWithCounts, getCitiesWithCounts } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Browse local business categories",
  description:
    "From solar and dental care to coffee, roofing, and bike repair, browse Tap or Scan categories to find verified local businesses with real reviews.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const [categories, cities] = await Promise.all([getCategoriesWithCounts(), getCitiesWithCounts()]);
  const total = categories.reduce((sum, item) => sum + Number(item.count), 0);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="container relative py-12 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Categories</p>
            <h1 className="mt-2 text-balance font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Start with the job, not the jargon.
            </h1>
            <p className="mt-3 text-[15px] leading-7 text-muted">
              {categories.length} categories, {total.toLocaleString()} published profiles, and a verification standard that stays the same across every trade. Pick a category to compare local options.
            </p>
          </div>
        </div>
      </section>

      <section className="container py-12 lg:py-16">
        <SectionHeading
          eyebrow="Browse all"
          title="What do you need done?"
          description="Each category page shows the local businesses, city filters, average ratings, and verification coverage."
        />
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(({ category, count }) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group flex flex-col rounded-2xl border border-line bg-card p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-lift"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand transition group-hover:bg-brand group-hover:text-white">
                  <CategoryIcon name={category.icon} className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-bold text-muted">{Number(count)} {Number(count) === 1 ? "business" : "businesses"}</span>
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-foreground">{category.name}</h2>
              <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-muted">{category.description}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-brand">
                Compare options <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container pb-16">
        <Card className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">By city</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground">Browse the same categories, closer to home.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">A great category page should answer “who is near me?” City pages keep the local context without hiding the national standard.</p>
            <Link href="/cities" className={buttonClasses({ variant: "outline", className: "mt-4" })}>All cities <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {cities.slice(0, 8).map(({ city, count }) => (
              <Link key={city.id} href={`/cities/${city.slug}`} className="flex items-center gap-2 rounded-xl border border-line bg-background px-3 py-2.5 text-xs text-muted transition hover:border-brand/25 hover:text-foreground">
                <MapPin className="h-3.5 w-3.5 text-brand" />
                <span className="flex-1">{city.name}</span>
                <span className="text-[10px]">{Number(count)}</span>
              </Link>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
