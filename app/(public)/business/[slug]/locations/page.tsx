import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { MapPin } from "lucide-react";
import { getBusinessBySlug, getBusinessLocations } from "@/lib/queries";
import { LocationPicker } from "@/components/location-picker";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Choose your review location",
  robots: { index: false, follow: true },
};

export default async function ReviewLocations({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const root = await getBusinessBySlug(slug);
  if (!root || root.business.status !== "ACTIVE" || root.city.status !== "ACTIVE"
    || root.business.isDemo || root.business.parentBusinessId) notFound();

  const branches = await getBusinessLocations(root.business);
  const options = [root, ...branches.filter(({ business,city }) =>
    business.parentBusinessId === root.business.id && !business.isDemo &&
    business.status === "ACTIVE" && city.status === "ACTIVE"
  )].map(({ business,city }) => ({
    label: business.locationLabel || city.name + ", " + city.stateCode,
    address: [business.address, city.name, city.stateCode, business.postalCode, city.country].filter(Boolean).join(", "),
    slug: business.slug,
  }));
  if (options.length === 1) redirect("/business/" + encodeURIComponent(root.business.slug) + "#write-review");
  return (
    <div className="mx-auto max-w-lg px-5 py-10 sm:py-16">
      <div className="text-center">
        <span className="inline-flex rounded-full bg-brand/10 p-4 text-brand"><MapPin className="h-9 w-9" aria-hidden /></span>
        <p className="mt-4 text-sm font-bold text-brand">{root.business.name}</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-extrabold tracking-tight text-foreground">Which location did you visit?</h1>
      </div>
      <LocationPicker options={options} />
    </div>
  );
}
