import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getCategoriesWithCounts, getCitiesWithCounts } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";

export const metadata: Metadata = { title: "Categories & cities" };
export const dynamic = "force-dynamic";

export default async function AdminTaxonomyPage() {
  await requireAdmin();
  const [categories, cities] = await Promise.all([
    getCategoriesWithCounts(),
    getCitiesWithCounts({ includePending: true }),
  ]);
  return (
    <div>
      <PageHeader eyebrow="Directory" title="Categories & cities" description="These pages carry most of the SEO surface. Keep names clear, descriptions specific, and featured entries limited to the strongest markets." />
      <TaxonomyManager
        categories={categories.map((row) => ({ id: row.category.id, name: row.category.name, slug: row.category.slug, description: row.category.description, featured: row.category.featured, count: Number(row.count) }))}
        cities={cities.map((row) => ({ id: row.city.id, name: row.city.name, slug: row.city.slug, description: row.city.description, featured: row.city.featured, count: Number(row.count), state: row.city.state, stateCode: row.city.stateCode, country: row.city.country, countryCode: row.city.countryCode, postalCode: row.city.postalCode, lat: row.city.lat, lng: row.city.lng, status: row.city.status }))}
      />
    </div>
  );
}
