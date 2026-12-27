import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getCategories, getCities } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { BusinessForm } from "@/components/dashboard/business-form";

export const metadata: Metadata = { title: "Add a business" };
export const dynamic = "force-dynamic";

export default async function NewBusinessPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const { category } = await searchParams;
  const slug = typeof category === "string" && category.length <= 160 ? category : "";
  await requireUser(slug ? `/dashboard/new?category=${encodeURIComponent(slug)}` : "/dashboard/new");
  const [categories, cities] = await Promise.all([getCategories(), getCities()]);
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Free listing"
        title="Add a business"
        description="Start with the public profile. You can add photos, verification, a digital card, and tags after the listing is created. New listings stay in draft until you submit them."
      />
      <div className="mb-5 rounded-2xl border border-brand/15 bg-brand-50/60 p-4 text-xs leading-5 text-brand-700 dark:bg-brand/10 dark:text-brand">
        <strong className="font-bold">One listing per real location.</strong> Use the exact business name and address customers will see. If your city is not listed, request it with your ZIP code and coordinates; new cities are reviewed before their pages publish automatically.
      </div>
      <BusinessForm categories={categories} cities={cities} initialCategoryId={categories.find(item => item.slug === slug)?.id} />
    </div>
  );
}
