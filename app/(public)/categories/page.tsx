import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { CategoryBrowser } from "@/components/category-browser";
import { buttonClasses, Card } from "@/components/ui/primitives";
import { getCategoriesWithCounts, getCitiesWithCounts } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Browse local business categories",
  description:
    "Find local businesses by service, from restaurants to barbershops and repair shops. Check listings and reviews or add a business.",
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
              Find a business by category
            </h1>
            <p className="mt-3 text-[15px] leading-7 text-muted">
              Explore {categories.length} categories worldwide and {total.toLocaleString()} published {total === 1 ? "profile" : "profiles"}. Choose a service to see local businesses, or add your own listing for free.
            </p>
          </div>
        </div>
      </section>

      <CategoryBrowser items={categories.map(({ category, count }) => ({
        name: category.name, slug: category.slug, icon: category.icon,
        description: category.description, count: Number(count),
      }))} />

      <section className="container pb-16">
        <Card className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">By city</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground">Browse by city</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">Choose a city to see its local businesses and most popular services.</p>
            <Link href="/cities" className={buttonClasses({ variant: "outline", className: "mt-4" })}>All cities <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {cities.slice(0, 8).map(({ city, count }) => (
              <Link key={city.id} href={`/cities/${city.slug}`} className="flex items-center gap-2 rounded-xl border border-line bg-background px-3 py-2.5 text-xs text-muted transition hover:border-brand/25 hover:text-foreground">
                <MapPin className="h-3.5 w-3.5 text-brand" />
                <span className="flex-1">{[city.name, city.stateCode, city.countryCode].filter(Boolean).join(", ")}</span>
                <span className="text-[10px]">{Number(count)}</span>
              </Link>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
