import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  MessageSquareText,
  PenLine,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { StarRating } from "@/components/ratings";
import { Badge, buttonClasses, Card, EmptyState } from "@/components/ui/primitives";
import { getLatestReviews, getPublicStats } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { formatCityLabel } from "@/lib/location-display";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Business reviews across every platform",
  description:
    "TapOrScan is the review headquarters for local business. Read real customer reviews, write one review, and carry it to Google, Facebook, Yelp, Bing, Yahoo, Tripadvisor, and Trustpilot.",
  path: "/reviews",
});

const PLATFORMS = ["Google", "Facebook", "Yelp", "Bing", "Yahoo", "Tripadvisor", "Trustpilot"];

export default async function ReviewsPage() {
  const [reviews, stats] = await Promise.all([getLatestReviews(24), getPublicStats()]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="absolute inset-0 grid-lines opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="container relative py-14 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <Badge tone="brand" className="normal-case tracking-normal">
              <MessageSquareText className="h-3.5 w-3.5" /> TapOrScan review headquarters
            </Badge>
            <h1 className="mt-5 text-balance font-display text-4xl font-extrabold tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">
              Real reviews. One place.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-[17px] leading-7 text-muted">
              Read what neighbors say about local businesses, then write one honest review and carry
              it to every platform that matters. No retyping. No guesswork.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <Link href="/search" className={buttonClasses({ size: "lg" })}>
                Find a business <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/register" className={buttonClasses({ variant: "outline", size: "lg" })}>
                Add your business
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container -mt-8">
        <div className="grid gap-3 rounded-2xl border border-line bg-card p-4 shadow-lift sm:grid-cols-3">
          {[
            { value: stats.reviews.toLocaleString(), label: "Published reviews", icon: MessageSquareText },
            { value: stats.averageRating ? `${stats.averageRating}★` : "New", label: "Average rating", icon: Star },
            { value: stats.verified.toLocaleString(), label: "Verified businesses", icon: ShieldCheck },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 rounded-xl bg-surface/60 p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand"><item.icon className="h-4 w-4" /></span>
              <div>
                <p className="font-display text-xl font-extrabold text-foreground">{item.value}</p>
                <p className="text-[10px] font-medium text-muted">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-12 lg:py-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Latest reviews</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">What customers are saying</h2>
            <p className="mt-1 text-sm text-muted">Every review below was written on TapOrScan and published by a real customer.</p>
          </div>
          <Link href="/search" className={buttonClasses({ variant: "outline", size: "sm" })}>
            Browse the directory <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {reviews.length ? (
          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map(({ review, business, category, city }) => (
              <Card key={review.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/business/${business.slug}`} className="flex items-center gap-1.5 text-sm font-bold text-foreground hover:text-brand">
                      <span className="truncate">{business.name}</span>
                      {business.verified ? <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-success" /> : null}
                    </Link>
                    <p className="mt-0.5 truncate text-[10px] text-muted">{category.name} · {formatCityLabel(city)}</p>
                  </div>
                  <Badge tone="neutral">{formatDate(review.createdAt)}</Badge>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <StarRating rating={review.rating} size="sm" />
                  <span className="text-[10px] font-semibold text-muted">{review.rating.toFixed(1)}</span>
                  {review.verifiedVisit ? <span className="inline-flex items-center gap-1 text-[9px] font-bold text-success"><ShieldCheck className="h-3 w-3" /> Verified visit</span> : null}
                </div>
                {review.title ? <p className="mt-3 text-sm font-bold text-foreground">{review.title}</p> : null}
                <p className="mt-1 line-clamp-4 flex-1 text-xs leading-6 text-muted">{review.body}</p>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                  <span className="inline-flex items-center gap-1 text-[10px] text-muted"><Sparkles className="h-3 w-3 text-brand" /> Published on TapOrScan</span>
                  <Link href={`/business/${business.slug}#reviews`} className="inline-flex items-center gap-1 text-[10px] font-bold text-brand hover:underline">
                    Read review <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="mt-7">
            <EmptyState
              icon={<MessageSquareText className="h-6 w-6" />}
              title="The first reviews are on the way"
              description="Open a business profile and share your experience. Your review could be the first one a neighbor reads."
              action={<Link href="/search" className={buttonClasses()}>Find a business to review</Link>}
            />
          </div>
        )}
      </section>

      <section className="border-y border-line bg-card py-12 lg:py-16">
        <div className="container grid items-center gap-8 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">One review. Every platform.</p>
            <h2 className="mt-2 text-balance font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Write it once. Share it where it counts.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
              TapOrScan is where the review lives. Your customers copy their words once and open the
              review page for Google, Facebook, Yelp, Bing, Yahoo, Tripadvisor, or Trustpilot. Each
              platform still requires their own account — we never post without them.
            </p>
            <Link href="/register" className={buttonClasses({ className: "mt-5" })}>
              Put your review links on one page <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PLATFORMS.map((platform) => (
              <div key={platform} className="flex items-center gap-2 rounded-xl border border-line bg-background p-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface font-display text-xs font-extrabold text-foreground">{platform.slice(0, 1)}</span>
                <span className="text-[11px] font-bold text-foreground">{platform}</span>
              </div>
            ))}
            <div className="flex items-center gap-2 rounded-xl border border-brand/20 bg-brand-50 p-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-xs font-extrabold text-white">TS</span>
              <span className="text-[11px] font-bold text-brand">TapOrScan</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-12">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-card p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand"><PenLine className="h-5 w-5" /></span>
            <div>
              <p className="text-sm font-bold text-foreground">Own a business? Make this your review page.</p>
              <p className="mt-1 text-xs leading-5 text-muted">Add every review platform, a digital card, and an NFC or QR tag so customers can review you in one tap.</p>
            </div>
          </div>
          <Link href="/register" className={buttonClasses()}>Create your free profile <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
