import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronRight,
  MapPin,
  MessageSquareText,
  Search,
  Star,
} from "lucide-react";
import { BusinessListCard } from "@/components/business-card";
import { categoryGroup } from "@/lib/category-catalog";
import { CategoryIcon } from "@/components/logo";
import { SearchBar } from "@/components/search-bar";
import { Badge, buttonClasses, Card, EmptyState, SectionHeading } from "@/components/ui/primitives";
import {
  getBusinessesForCategory,
  getCategoriesWithCounts,
  getCategoryBySlug,
  getCategoryStats,
  getCities,
  getCitiesForCategory,
} from "@/lib/queries";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category not found", robots: { index: false, follow: false } };
  const stats = await getCategoryStats(category.id);
  return buildMetadata({
    noIndex: stats.businesses === 0,
    title: `${category.name} businesses near you`,
    description:
      category.description ??
      `Compare verified ${category.name.toLowerCase()} businesses on TapOrScan. See reviews, TapScores, service areas, and contact details.`,
    path: `/categories/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const [businesses, categoryCities, stats, cities, allCategories] = await Promise.all([
    getBusinessesForCategory(category.id, 24),
    getCitiesForCategory(category.id),
    getCategoryStats(category.id),
    getCities(),
    getCategoriesWithCounts(),
  ]);
  const related = allCategories
    .filter(item => item.category.id !== category.id && categoryGroup(item.category) === categoryGroup(category))
    .sort((a, b) => Number(b.count) - Number(a.count) || a.category.name.localeCompare(b.category.name, "en"))
    .slice(0, 6);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Categories", path: "/categories" },
              { name: category.name, path: `/categories/${category.slug}` },
            ]),
          ),
        }}
      />
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="container relative py-10 lg:py-14">
          <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/categories" className="hover:text-foreground">Categories</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground">{category.name}</span>
          </nav>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white shadow-sm">
                <CategoryIcon name={category.icon} className="h-7 w-7" />
              </span>
              <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">{category.name}</h1>
              <p className="mt-3 text-[15px] leading-7 text-muted">{category.description}</p>
            </div>
            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-line bg-card p-4 shadow-card">
              {[
                { label: "Businesses", value: stats.businesses, icon: Building2 },
                { label: "Verified", value: stats.verified, icon: BadgeCheck },
                { label: "Reviews", value: stats.reviews, icon: MessageSquareText },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <item.icon className="mx-auto h-4 w-4 text-brand" />
                  <p className="mt-1 font-display text-xl font-extrabold text-foreground">{item.value.toLocaleString()}</p>
                  <p className="text-[10px] font-medium text-muted">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
          <SearchBar categories={allCategories.map((item) => item.category)} cities={cities} defaults={{ category: category.slug }} variant="compact" className="mt-6 max-w-4xl" />
        </div>
      </section>

      <section className="container py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div>
            <SectionHeading
              eyebrow="Compare locally"
              title={`${category.name} businesses`}
              description={`${stats.businesses} published ${stats.businesses === 1 ? "profile" : "profiles"} in ${categoryCities.length} ${categoryCities.length === 1 ? "city" : "cities"}. Featured profiles appear first, then results are sorted by rating.`}
              action={
                <Link href={`/search?category=${category.slug}`} className={buttonClasses({ variant: "outline", size: "sm" })}>
                  <Search className="h-3.5 w-3.5" /> Search this category
                </Link>
              }
            />
            {businesses.length ? (
              <div className="mt-5 space-y-3">
                {businesses.map((item) => <BusinessListCard key={item.business.id} data={item} />)}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState
                  icon={<CategoryIcon name={category.icon} className="h-6 w-6" />}
                  title={`No ${category.name.toLowerCase()} profiles yet`}
                  description="This category is open for local businesses. Add a free profile and be the first trusted option."
                  action={<Link href={`/dashboard/new?category=${encodeURIComponent(category.slug)}`} className={buttonClasses()}>Add your business</Link>}
                />
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-foreground">Cities with {category.name.toLowerCase()}</h2>
                <span className="text-[10px] font-semibold text-muted">{categoryCities.length}</span>
              </div>
              <div className="mt-3 space-y-1.5">
                {categoryCities.map(({ city, count }) => (
                  <Link key={city.id} href={`/search?category=${category.slug}&city=${city.slug}`} className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs text-muted transition hover:bg-surface hover:text-foreground">
                    <MapPin className="h-3.5 w-3.5 text-brand" />
                    <span className="flex-1">{city.name}</span>
                    <span className="text-[10px] font-semibold">{Number(count)}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                ))}
                {!categoryCities.length ? <p className="text-xs text-muted">No city data yet.</p> : null}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-bold text-foreground">Category snapshot</h2>
              <div className="mt-3 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Average rating</span>
                  <span className="inline-flex items-center gap-1 font-bold text-foreground"><Star className="h-3.5 w-3.5 fill-warning text-warning" /> {stats.reviews > 0 ? stats.avgRating.toFixed(1) : "—"}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Verification coverage</span>
                  <span className="font-bold text-foreground">{stats.businesses ? `${Math.round((stats.verified / stats.businesses) * 100)}%` : "—"}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Published reviews</span>
                  <span className="font-bold text-foreground">{stats.reviews.toLocaleString()}</span>
                </div>
              </div>
              <p className="mt-4 rounded-xl bg-brand-50 p-3 text-[11px] leading-5 text-brand-700 dark:text-brand">
                A verified profile means identity and at least one trade document were reviewed. It is not a guarantee of workmanship.
              </p>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-bold text-foreground">Related categories</h2>
              <div className="mt-3 space-y-1">
                {!related.length && <Link href="/categories" className="text-sm text-brand">View all categories</Link>}
                {related.map(({ category: item, count }) => (
                  <Link key={item.id} href={`/categories/${item.slug}`} className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs text-muted transition hover:bg-surface hover:text-foreground">
                    <CategoryIcon name={item.icon} className="h-3.5 w-3.5 text-brand" />
                    <span className="flex-1">{item.name}</span>
                    <span className="text-[10px]">{Number(count)}</span>
                  </Link>
                ))}
              </div>
            </Card>
          </aside>
        </div>
      </section>
    </>
  );
}
