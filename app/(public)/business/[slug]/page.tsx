import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  ExternalLink,
  FileCheck2,
  Globe,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { BusinessCard } from "@/components/business-card";
import { BusinessLinks } from "@/components/business-links";
import { LeadForm } from "@/components/lead-form";
import { CategoryIcon } from "@/components/logo";
import { RatingBar, StarRating, TapScoreRing } from "@/components/ratings";
import { ReviewCard, type ReviewCardData } from "@/components/review-card";
import { ReviewForm } from "@/components/review-form";
import { ReviewHub } from "@/components/review-hub";
import { CopyButton, ShareButton, ViewTracker } from "@/components/trackers";
import { Badge, buttonClasses, Card } from "@/components/ui/primitives";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import {
  getActiveCoupons,
  getBusinessBySlug,
  getBusinessLocations,
  getBusinessReviews,
  getDigitalCardBySlug,
  getRelatedBusinesses,
  getReviewSummary,
  getVerificationRecords,
} from "@/lib/queries";
import { businessJsonLd, breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { calculateTapScore } from "@/lib/tapscore";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getBusinessBySlug(slug);
  if (!data) {
    return { title: "Business not found", robots: { index: false, follow: false } };
  }
  const { business, category, city } = data;
  return buildMetadata({
    title: `${business.name} — ${category.name} in ${city.name}`,
    description:
      business.tagline ??
      `${business.name} is a ${category.name.toLowerCase()} business in ${city.name}, CA. See reviews, verification details, hours, and contact information on TapOrScan.`,
    path: `/business/${business.slug}`,
    image: business.coverUrl,
  });
}

function toReviewCard(review: Awaited<ReturnType<typeof getBusinessReviews>>[number]): ReviewCardData {
  return {
    id: review.id,
    authorName: review.authorName,
    rating: review.rating,
    title: review.title,
    body: review.body,
    photos: review.photos,
    jobType: review.jobType,
    source: review.source,
    verifiedVisit: review.verifiedVisit,
    helpfulCount: review.helpfulCount,
    createdAt: review.createdAt.toISOString(),
    response: review.response
      ? { body: review.response.body, createdAt: review.response.createdAt.toISOString() }
      : null,
  };
}

export default async function BusinessProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getBusinessBySlug(slug);
  if (!data) notFound();
  const { business, category, city } = data;

  const [reviews, summary, related, verifications, card, user, offers, locations] = await Promise.all([
    getBusinessReviews(business.id, 60),
    getReviewSummary(business.id),
    getRelatedBusinesses(business.id, business.categoryId, 3),
    getVerificationRecords(business.id),
    getDigitalCardBySlug(business.slug),
    getCurrentUser(),
    getActiveCoupons(business.id),
    getBusinessLocations(business),
  ]);
  const isOwner = user ? await isBusinessOwner(user.id, business.id) : false;
  const rating = summary.ratingAvg || Number(business.ratingAvg);
  const score = calculateTapScore({
    business,
    ratingAvg: rating,
    reviewCount: summary.total,
    responseRate: summary.responseRate,
    avgResponseHours: summary.avgResponseHours,
    recentReviewCount: summary.recent,
  });
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const mapQuery = business.lat && business.lng
    ? `${business.lat},${business.lng}`
    : `${business.address}, ${city.name}, ${city.stateCode}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const jsonLd = businessJsonLd({
    business,
    category,
    city,
    reviews: reviews.slice(0, 10),
    ratingAvg: rating,
    reviewCount: summary.total,
  });

  return (
    <>
      <ViewTracker businessId={business.id} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: city.name, path: `/cities/${city.slug}` },
              { name: category.name, path: `/categories/${category.slug}` },
              { name: business.name, path: `/business/${business.slug}` },
            ]),
          ),
        }}
      />

      <div className="container pt-5">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={`/cities/${city.slug}`} className="hover:text-foreground">{city.name}</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={`/categories/${category.slug}`} className="hover:text-foreground">{category.name}</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground">{business.name}</span>
        </nav>
      </div>

      <div className="container mt-4">
        <div className="relative h-[260px] overflow-hidden rounded-[24px] border border-line bg-surface shadow-card sm:h-[320px] lg:h-[380px]">
          {business.coverUrl ? (
            <Image
              src={business.coverUrl}
              alt={`${business.name} in ${city.name}`}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-50 to-surface">
              <CategoryIcon name={category.icon} className="h-20 w-20 text-brand/40" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/5 to-transparent" />
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-2 sm:bottom-6 sm:left-6">
            {business.verified ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1.5 text-[11px] font-bold text-success shadow-sm backdrop-blur">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified business
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1.5 text-[11px] font-bold text-foreground shadow-sm backdrop-blur">
              <CategoryIcon name={category.icon} className="h-3.5 w-3.5 text-brand" /> {category.name}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1.5 text-[11px] font-bold text-foreground shadow-sm backdrop-blur">
              <MapPin className="h-3.5 w-3.5 text-brand" /> {city.name}
            </span>
          </div>
        </div>
      </div>

      <div className="container relative -mt-14">
        <div className="rounded-2xl border border-line bg-card p-5 shadow-lift sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex gap-4">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-brand text-2xl font-extrabold text-white shadow-sm">
                {business.logoUrl ? (
                  <Image src={business.logoUrl} alt={`${business.name} logo`} fill sizes="80px" className="object-cover" />
                ) : (
                  business.name.split(" ").slice(0, 2).map((word) => word[0]).join("")
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{business.name}</h1>
                  {business.verified ? <BadgeCheck className="h-5 w-5 text-success" /> : null}
                  {business.plan !== "FREE" ? <Badge tone="brand">{business.plan}</Badge> : null}
                  {business.locationLabel ? <Badge tone="neutral"><MapPin className="h-3 w-3" /> {business.locationLabel}</Badge> : null}
                  {business.isDemo ? <Badge tone="warning">Demo listing — sample data</Badge> : null}
                </div>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{business.tagline}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <StarRating rating={rating} size="sm" showValue />
                    <span>({summary.total} reviews)</span>
                  </span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {business.address}, {city.name}</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {business.employees ?? "Local team"}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {business.phone ? (
                <a href={`tel:${business.phone.replace(/[^\d+]/g, "")}`} className={buttonClasses()}>
                  <Phone className="h-4 w-4" /> Call
                </a>
              ) : null}
              {business.website ? (
                <a href={business.website} target="_blank" rel="noreferrer" className={buttonClasses({ variant: "outline" })}>
                  <Globe className="h-4 w-4" /> Website <ExternalLink className="h-3 w-3" />
                </a>
              ) : null}
              <Link href="#write-review" className={buttonClasses({ variant: "outline" })}>
                <Star className="h-4 w-4" /> Review
              </Link>
              <ShareButton title={business.name} />
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-6 grid gap-6 lg:grid-cols-[1fr_350px]">
        <div className="min-w-0 space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand"><Sparkles className="h-4 w-4" /></span>
              <h2 className="font-display text-xl font-bold text-foreground">About {business.name}</h2>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">{business.description}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-surface p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Years in business</p>
                <p className="mt-1 text-sm font-bold text-foreground">{business.yearsInBusiness ?? "New"}</p>
              </div>
              <div className="rounded-xl bg-surface p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Team size</p>
                <p className="mt-1 text-sm font-bold text-foreground">{business.employees ?? "Small team"}</p>
              </div>
              <div className="rounded-xl bg-surface p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Service area</p>
                <p className="mt-1 line-clamp-1 text-sm font-bold text-foreground">{business.serviceArea ?? city.name}</p>
              </div>
            </div>
          </Card>

          <ReviewHub
            businessId={business.id}
            businessName={business.name}
            businessSlug={business.slug}
            platforms={business.directoryLinks ?? []}
            rating={rating}
            reviewCount={summary.total}
            source="PROFILE"
          />

          {offers.length ? (
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line bg-gradient-to-r from-brand-50 to-card px-5 py-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand">Offers for neighbors</p>
                  <h2 className="mt-1 font-display text-xl font-bold text-foreground">A reason to book today.</h2>
                </div>
                <span className="rounded-full bg-card px-2.5 py-1 text-[10px] font-bold text-muted">{offers.length} active</span>
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                {offers.map((offer) => (
                  <div key={offer.id} className="rounded-xl border border-brand/15 bg-background p-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-lg bg-brand-50 px-2 py-1 font-mono text-[11px] font-extrabold text-brand">{offer.code}</span>
                      <span className="text-[10px] font-bold text-success">{offer.discountType === "PERCENT" ? `${Number(offer.discountValue)}% off` : `$${Number(offer.discountValue).toFixed(0)} off`}</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-foreground">{offer.title}</p>
                    {offer.description ? <p className="mt-1 text-[11px] leading-5 text-muted">{offer.description}</p> : null}
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-muted">{offer.endsAt ? `Ends ${formatDate(offer.endsAt)}` : "Limited-time offer"}</span>
                      <CopyButton value={offer.code} label="Code" />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          <BusinessLinks business={business} card={card?.card} city={city} />

          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">Services</h2>
                <p className="mt-0.5 text-xs text-muted">What this business actually does, in its own words.</p>
              </div>
              <Badge tone="neutral">{(business.services ?? []).length} listed</Badge>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(business.services ?? []).map((service) => (
                <div key={service.name} className="rounded-xl border border-line bg-background p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-foreground">{service.name}</h3>
                    {service.price ? <span className="shrink-0 text-[10px] font-bold text-brand">{service.price}</span> : null}
                  </div>
                  {service.description ? <p className="mt-1.5 text-xs leading-5 text-muted">{service.description}</p> : null}
                </div>
              ))}
            </div>
          </Card>

          {(business.gallery?.length ?? 0) > 1 ? (
            <Card className="p-5 sm:p-6">
              <h2 className="font-display text-xl font-bold text-foreground">Work gallery</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {business.gallery!.slice(0, 6).map((image) => (
                  <a key={image} href={image} target="_blank" rel="noreferrer" className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-surface">
                    <Image src={image} alt={`${business.name} work sample`} fill sizes="(min-width: 640px) 30vw, 50vw" className="object-cover transition duration-300 hover:scale-105" />
                  </a>
                ))}
              </div>
            </Card>
          ) : null}

          <section id="reviews" className="scroll-mt-24">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Reviews</p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground">What customers say</h2>
              </div>
              <a href="#write-review" className={buttonClasses({ variant: "outline", size: "sm" })}>
                <MessageSquareText className="h-4 w-4" /> Write a review
              </a>
            </div>

            <Card className="mt-4 p-5 sm:p-6">
              <div className="grid gap-6 sm:grid-cols-[160px_1fr]">
                <div className="text-center sm:text-left">
                  <p className="font-display text-5xl font-extrabold tracking-tight text-foreground">{rating.toFixed(1)}</p>
                  <StarRating rating={rating} size="md" className="mt-1 justify-center sm:justify-start" />
                  <p className="mt-1 text-xs text-muted">{summary.total} published reviews</p>
                  {business.verified ? (
                    <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-success">
                      <ShieldCheck className="h-3 w-3" /> {business.verificationLevel.toLowerCase()} verified
                    </span>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  {[5, 4, 3, 2, 1].map((stars) => (
                    <RatingBar key={stars} label={`${stars}★`} count={summary.distribution[stars]} total={summary.total} />
                  ))}
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 divide-x divide-line border-t border-line pt-4 text-center">
                <div>
                  <p className="font-display text-lg font-bold text-foreground">{summary.responseRate}%</p>
                  <p className="text-[10px] font-medium text-muted">response rate</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-foreground">{summary.avgResponseHours ?? "—"}h</p>
                  <p className="text-[10px] font-medium text-muted">avg. response</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-foreground">{summary.recent}</p>
                  <p className="text-[10px] font-medium text-muted">in last 90 days</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-surface p-3 text-[11px] text-muted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
                Reviews come from TapOrScan customers. Google reviews stay on Google and may be viewed through an authorized owner connection; review text is not permanently imported or republished.
                <Link href="/how-reviews-work" className="font-semibold text-brand hover:underline">How reviews work</Link>
              </div>
            </Card>

            {isOwner ? (
              <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-brand/20 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-foreground">You own this profile</p>
                  <p className="mt-0.5 text-xs text-muted">Reply to reviews, update your profile, and check your TapScore in the dashboard.</p>
                </div>
                <Link href="/dashboard" className={buttonClasses({ size: "sm" })}>Open dashboard <ArrowRight className="h-4 w-4" /></Link>
              </div>
            ) : !business.isDemo && !business.claimedAt ? (
              <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-brand/20 bg-card p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
                <div><p className="text-sm font-bold text-foreground">Own this business?</p><p className="mt-1 text-xs leading-5 text-muted">Claim this listing by verifying its published business contact. Ownership review and approval follow proof verification.</p></div>
                <Link href={`/claim/${business.slug}`} className={buttonClasses({ size: "sm", variant: "outline" })}><ShieldCheck className="h-4 w-4" /> Claim this business <ArrowRight className="h-4 w-4" /></Link>
              </div>
            ) : null}
            {!isOwner ? (
              <div id="write-review" className="mt-4 scroll-mt-24">
                <ReviewForm
                  businessId={business.id}
                  businessName={business.name}
                  businessSlug={business.slug}
                  platforms={business.directoryLinks ?? []}
                  defaultName={user?.name ?? ""}
                  defaultEmail={user?.email ?? ""}
                  isLoggedIn={Boolean(user)}
                />
              </div>
            ) : null}

            <div className="mt-4 space-y-3">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={toReviewCard(review)} />
              ))}
              {!reviews.length ? (
                <div className="rounded-2xl border border-dashed border-line bg-card p-8 text-center">
                  <MessageSquareText className="mx-auto h-7 w-7 text-brand/50" />
                  <p className="mt-3 text-sm font-bold text-foreground">No reviews yet</p>
                  <p className="mt-1 text-xs text-muted">Be the first customer to share a real experience.</p>
                </div>
              ) : null}
            </div>
          </section>

          <Card className="p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Verification</p>
                <h2 className="mt-1 font-display text-xl font-bold text-foreground">What we checked</h2>
                <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
                  Verification is evidence-based. A reviewer checks the document and records the reference number and expiry date.
                </p>
              </div>
              <Badge tone={business.verified ? "success" : "neutral"}>
                <ShieldCheck className="h-3 w-3" /> {business.verificationLevel === "NONE" ? "Not verified" : business.verificationLevel}
              </Badge>
            </div>
            {verifications.length ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {verifications.map((record) => (
                  <div key={record.id} className="flex gap-3 rounded-xl border border-line bg-background p-3.5">
                    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", record.status === "VERIFIED" ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>
                      {record.status === "VERIFIED" ? <Check className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground">{record.type.charAt(0) + record.type.slice(1).toLowerCase()}</p>
                      <p className="mt-0.5 truncate text-[11px] text-muted">{record.referenceNumber ?? "Reference on file"}</p>
                      <p className="mt-1 text-[10px] text-muted">
                        {record.status === "VERIFIED" ? `Verified ${record.verifiedAt ? formatDate(record.verifiedAt) : ""}` : "Under review"}
                        {record.expiresAt ? ` · expires ${formatDate(record.expiresAt)}` : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-surface p-4 text-xs text-muted">This business has not submitted verification evidence yet.</p>
            )}
            <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
              <Link href="/verification" className="font-semibold text-brand hover:underline">How verification works</Link>
              <span className="text-muted">·</span>
              <Link href={`/dispute?business=${business.slug}`} className="font-semibold text-muted hover:text-foreground">Report a profile issue</Link>
            </div>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="overflow-hidden">
            <div className="border-b border-line bg-gradient-to-r from-brand-50 to-card p-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">TapScore</p>
              <div className="mt-3 flex items-center gap-4">
                <TapScoreRing score={business.tapScore || score.score} size={92} />
                <div>
                  <p className="font-display text-lg font-bold text-foreground">{business.tapScore >= 85 ? "Excellent visibility" : business.tapScore >= 70 ? "Strong visibility" : "Building visibility"}</p>
                  <p className="mt-1 text-[11px] leading-4 text-muted">Built from profile, verification, reviews, responsiveness, and reach.</p>
                </div>
              </div>
            </div>
            <div className="space-y-2.5 p-4">
              {[
                { label: "Profile", value: score.breakdown.profile, max: 20 },
                { label: "Verification", value: score.breakdown.verification, max: 25 },
                { label: "Reviews", value: score.breakdown.reviews, max: 25 },
                { label: "Responsiveness", value: score.breakdown.responsiveness, max: 15 },
                { label: "Reach", value: score.breakdown.reach, max: 15 },
              ].map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between text-[10px] font-semibold">
                    <span className="text-muted">{item.label}</span>
                    <span className="text-foreground">{item.value}/{item.max}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${Math.round((item.value / item.max) * 100)}%` }} />
                  </div>
                </div>
              ))}
              <Link href="/ranking-policy" className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-brand hover:underline">
                How TapScore works <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-base font-bold text-foreground">Contact and hours</h2>
            <div className="mt-3 space-y-2.5 text-xs">
              <a href={mapUrl} target="_blank" rel="noreferrer" className="flex items-start gap-2.5 text-muted hover:text-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{business.address}<br />{city.name}, {city.stateCode} {business.postalCode}</span>
              </a>
              {business.lat && business.lng ? (
                <p className="pl-6 text-[10px] text-muted">Map pin: {Number(business.lat).toFixed(5)}, {Number(business.lng).toFixed(5)}</p>
              ) : null}
              {business.phone ? (
                <a href={`tel:${business.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2.5 text-muted hover:text-foreground">
                  <Phone className="h-4 w-4 shrink-0 text-brand" /> {business.phone}
                </a>
              ) : null}
              {business.email ? (
                <a href={`mailto:${business.email}`} className="flex items-center gap-2.5 text-muted hover:text-foreground">
                  <Mail className="h-4 w-4 shrink-0 text-brand" /> {business.email}
                </a>
              ) : null}
              {business.website ? (
                <a href={business.website} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 text-muted hover:text-foreground">
                  <Globe className="h-4 w-4 shrink-0 text-brand" /> Visit website <ExternalLink className="h-3 w-3" />
                </a>
              ) : null}
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold text-foreground">Hours</p>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-success"><Clock className="h-3 w-3" /> {today}</span>
              </div>
              <div className="space-y-1">
                {(business.hours ?? []).map((entry) => (
                  <div key={entry.day} className={cn("flex items-center justify-between rounded-md px-2 py-1 text-[11px]", entry.day === today && "bg-brand-50 font-semibold text-brand-700 dark:text-brand")}>
                    <span>{entry.day}</span>
                    <span>{entry.closed ? "Closed" : `${entry.open} – ${entry.close}`}</span>
                  </div>
                ))}
                {!business.hours?.length ? <p className="text-[11px] text-muted">Call for current hours.</p> : null}
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <a href={mapUrl} target="_blank" rel="noreferrer" className={buttonClasses({ variant: "outline", size: "sm", className: "flex-1" })}>
                <MapPin className="h-3.5 w-3.5" /> Directions
              </a>
              <CopyButton value={`${business.address}, ${city.name}, ${city.stateCode}${business.postalCode ? ` ${business.postalCode}` : ""}`} label="Address" />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-brand" />
              <h2 className="font-display text-base font-bold text-foreground">Request a quote</h2>
            </div>
            <p className="mt-1 text-[11px] leading-5 text-muted">Send a private inquiry. It goes straight to the business inbox, not the public reviews.</p>
            <div className="mt-4"><LeadForm businessId={business.id} businessName={business.name} /></div>
          </Card>

          <Card className="overflow-hidden">
            <div className="relative h-32 bg-[#e8f0e3]">
              <div className="absolute inset-0 grid-lines opacity-70" />
              <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white shadow-lift"><MapPin className="h-4 w-4" /></span>
                <span className="mt-1 rounded-full bg-card px-2 py-0.5 text-[9px] font-bold text-foreground shadow-sm">{city.name}</span>
              </div>
              <span className="absolute bottom-2 right-2 rounded bg-card/80 px-1.5 py-0.5 text-[8px] text-muted">Map illustration</span>
            </div>
            <div className="p-4">
              <p className="text-xs font-bold text-foreground">Serving {business.serviceArea ?? city.name}</p>
              <p className="mt-1 text-[11px] leading-4 text-muted">Open the address in Google Maps for live directions and traffic.</p>
            </div>
          </Card>

          {card ? (
            <Card className="p-5">
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-brand" />
                <h2 className="text-sm font-bold text-foreground">Digital business card</h2>
              </div>
              <p className="mt-1 text-[11px] leading-4 text-muted">Share contact details, social links, and this profile in one tap.</p>
              <Link href={`/card/${card.card.slug}`} className={buttonClasses({ variant: "outline", size: "sm", className: "mt-3 w-full" })}>
                Open digital card <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          ) : null}

          <div className="flex items-center justify-center gap-2 text-[10px] text-muted">
            <FileCheck2 className="h-3.5 w-3.5" /> Profile last updated {formatDate(business.updatedAt)}
            <CalendarDays className="ml-2 h-3.5 w-3.5" /> Claimed {business.claimedAt ? formatDate(business.claimedAt) : "not yet"}
          </div>
        </aside>
      </div>

      {locations.length ? (
        <section className="container py-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">More locations</p>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground">Same team. Another neighborhood.</h2>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {locations.map(({ business: location, city: locationCity }) => (
              <Link key={location.id} href={`/business/${location.slug}`} className="group rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-brand/30 hover:shadow-lift">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brand">{location.locationLabel ?? "Location"}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted transition group-hover:text-brand" />
                </div>
                <p className="mt-2 text-sm font-bold text-foreground">{location.name}</p>
                <p className="mt-1 flex items-start gap-1 text-[11px] leading-4 text-muted"><MapPin className="mt-0.5 h-3 w-3 shrink-0" /> {location.address}, {locationCity.name}</p>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-2 text-[10px] font-semibold text-muted"><span>{Number(location.ratingAvg).toFixed(1)} stars · {location.reviewCount} reviews</span><span>TapScore {location.tapScore}</span></div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="container py-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">More in {category.name}</p>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground">Compare nearby options</h2>
            </div>
            <Link href={`/categories/${category.slug}`} className={buttonClasses({ variant: "outline", size: "sm" })}>
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => <BusinessCard key={item.business.id} data={item} compact />)}
          </div>
        </section>
      ) : null}
    </>
  );
}
