import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, Check, ExternalLink, MapPin, Phone, Star, X } from "lucide-react";
import { getBusinessBySlug } from "@/lib/queries";
import { StarRating, TapScoreRing } from "@/components/ratings";
import { Badge, buttonClasses, Card, EmptyState } from "@/components/ui/primitives";
import { buildMetadata } from "@/lib/seo";
import { cityAddressLabel, cityLocationLabel } from "@/lib/location";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Compare local businesses",
  description: "Compare verified local businesses side by side: ratings, reviews, TapScore, services, contact details, and profiles.",
  path: "/compare",
  noIndex: true,
});

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const params = await searchParams;
  if (!params.a || !params.b) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={<Star className="h-6 w-6" />}
          title="Pick two businesses to compare"
          description="Search for a service, then use the Compare businesses card to put two local profiles side by side."
          action={<Link href="/search" className={buttonClasses()}>Find businesses <ArrowRight className="h-4 w-4" /></Link>}
        />
      </div>
    );
  }

  const [first, second] = await Promise.all([getBusinessBySlug(params.a), getBusinessBySlug(params.b)]);
  if (!first || !second) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={<Star className="h-6 w-6" />}
          title="That business could not be found"
          description="One of the profiles is missing or no longer published. Pick two current listings from search."
          action={<Link href="/search" className={buttonClasses()}>Back to search <ArrowRight className="h-4 w-4" /></Link>}
        />
      </div>
    );
  }

  const businesses = [first, second];
  const sameBusiness = first.business.id === second.business.id;

  const rows = [
    { label: "Category", values: businesses.map(({ category }) => category.name) },
    { label: "City", values: businesses.map(({ city }) => cityLocationLabel(city)) },
    { label: "Rating", values: businesses.map(({ business }) => `${Number(business.ratingAvg).toFixed(1)} / 5`) },
    { label: "Reviews", values: businesses.map(({ business }) => business.reviewCount.toLocaleString()) },
    { label: "TapScore", values: businesses.map(({ business }) => String(business.tapScore)) },
    { label: "Verified", values: businesses.map(({ business }) => business.verified ? "Verified" : "Not verified") },
    { label: "Phone", values: businesses.map(({ business }) => business.phone ?? "Not listed") },
    { label: "Website", values: businesses.map(({ business }) => business.website ?? "Not listed") },
    { label: "Address", values: businesses.map(({ business, city }) => `${business.address}, ${cityAddressLabel(city, business.postalCode)}`) },
    { label: "Services", values: businesses.map(({ business }) => (business.services ?? []).map((service) => service.name).join(", ") || "Not listed") },
    { label: "Service area", values: businesses.map(({ business }) => business.serviceArea ?? "Not listed") },
  ];

  return (
    <div className="container py-8 lg:py-12">
      <Link href="/search" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to search
      </Link>
      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Side-by-side comparison</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Two local options. One clear decision.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Compare the signals that matter: verified status, review strength, TapScore, services, and direct contact details. TapScore is a visibility signal, not a guarantee of quality.</p>
      </div>

      {sameBusiness ? <p className="mt-4 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2 text-sm text-amber-700 dark:text-warning">You selected the same business twice. Choose a different second profile to compare.</p> : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {businesses.map(({ business, category, city }) => (
          <Card key={business.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 font-display text-sm font-extrabold text-brand">{business.name.slice(0, 2).toUpperCase()}</span>
                <div>
                  <Link href={`/business/${business.slug}`} className="font-display text-lg font-bold text-foreground hover:text-brand">{business.name}</Link>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted"><MapPin className="h-3 w-3" /> {category.name} · {cityLocationLabel(city)}</p>
                </div>
              </div>
              {business.verified ? <Badge tone="success"><BadgeCheck className="h-3 w-3" /> Verified</Badge> : <Badge tone="neutral">Unverified</Badge>}
            </div>
            <p className="mt-3 line-clamp-2 text-xs leading-5 text-muted">{business.tagline}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div>
                <StarRating rating={Number(business.ratingAvg)} showValue />
                <p className="mt-1 text-[10px] text-muted">{business.reviewCount} reviews</p>
              </div>
              <TapScoreRing score={business.tapScore} size={52} label="Tap" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/business/${business.slug}`} className={buttonClasses({ size: "sm" })}>View profile <ArrowRight className="h-3.5 w-3.5" /></Link>
              {business.phone ? <a href={`tel:${business.phone}`} className={buttonClasses({ variant: "outline", size: "sm" })}><Phone className="h-3.5 w-3.5" /> Call</a> : null}
              {business.website ? <a href={business.website} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "ghost", size: "sm" })}><ExternalLink className="h-3.5 w-3.5" /> Website</a> : null}
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="grid grid-cols-[140px_1fr_1fr] border-b border-line bg-surface/60 px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-muted sm:grid-cols-[220px_1fr_1fr]">
          <span>Signal</span>
          <span className="truncate">{first.business.name}</span>
          <span className="truncate">{second.business.name}</span>
        </div>
        <div className="divide-y divide-line">
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-[140px_1fr_1fr] gap-3 px-4 py-3 text-xs sm:grid-cols-[220px_1fr_1fr]">
              <span className="font-semibold text-muted">{row.label}</span>
              {row.values.map((value, index) => (
                <span key={`${row.label}-${index}`} className="flex min-w-0 items-start gap-1.5 break-words text-foreground">
                  {row.label === "Verified" ? (value === "Verified" ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />) : null}
                  {value}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-5 rounded-2xl border border-brand/15 bg-brand-50 p-5 sm:flex sm:items-center sm:justify-between sm:gap-4">
        <div>
          <p className="text-sm font-bold text-foreground">Need a quote from both?</p>
          <p className="mt-1 text-xs leading-5 text-muted">Open each profile, use the contact actions, and compare the written scope before choosing.</p>
        </div>
        <Link href="/search" className={buttonClasses({ variant: "outline", className: "mt-3 shrink-0 sm:mt-0" })}>Compare more businesses <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </div>
  );
}
