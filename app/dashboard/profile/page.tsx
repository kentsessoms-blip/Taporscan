import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, ExternalLink, XCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getCategories, getCities, getCityById } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { BusinessForm } from "@/components/dashboard/business-form";
import { buttonClasses } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Profile editor" };
export const dynamic = "force-dynamic";

export default async function DashboardProfilePage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/profile");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) {
    return (
      <div className="py-10 text-center">
        <h1 className="font-display text-2xl font-extrabold text-foreground">Add a business first</h1>
        <p className="mt-2 text-sm text-muted">The profile editor needs a listing to edit.</p>
        <Link href="/dashboard/new" className={buttonClasses({ className: "mt-4" })}>Create a business</Link>
      </div>
    );
  }
  const [categories, activeCities, currentCity] = await Promise.all([
    getCategories(),
    getCities(),
    getCityById(business.cityId),
  ]);
  const cities = currentCity && !activeCities.some((city) => city.id === currentCity.id)
    ? [...activeCities, currentCity]
    : activeCities;
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Public profile"
        title="Edit profile"
        description={`Update what customers see on /business/${business.slug}. Changes to a published listing stay live while you edit.`}
        actions={<Link href={`/business/${business.slug}`} target="_blank" className={buttonClasses({ variant: "outline", size: "sm" })}><ExternalLink className="h-3.5 w-3.5" /> View live</Link>}
      />
      {business.status === "DRAFT" ? (
        <div className="mb-5 rounded-2xl border border-warning/20 bg-warning/5 p-4 text-xs leading-5 text-foreground">
          <strong className="font-bold">This listing is a draft.</strong> Saving the profile submits it for review. You can keep editing after it is approved.
        </div>
      ) : null}
      {currentCity && currentCity.status !== "ACTIVE" ? (
        <div className={`mb-5 flex items-start gap-3 rounded-2xl border p-4 text-xs leading-5 ${currentCity.status === "PENDING" ? "border-warning/20 bg-warning/5 text-foreground" : "border-danger/20 bg-danger/5 text-foreground"}`}>
          {currentCity.status === "PENDING" ? <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-warning" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />}
          <div>
            <strong className="font-bold">{currentCity.name} is {currentCity.status === "PENDING" ? "waiting for city approval." : "not approved."}</strong>{" "}
            {currentCity.status === "PENDING"
              ? "Your listing stays in review until an admin approves the city. The city page publishes automatically after approval."
              : "Choose an approved city or request a corrected city below before publishing."}
          </div>
        </div>
      ) : null}
      <BusinessForm business={business} categories={categories} cities={cities} />
    </div>
  );
}
