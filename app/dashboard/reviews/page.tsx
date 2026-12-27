import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { reviewAlerts } from "@/lib/db/schema";
import { emailConfigured, smsConfigured } from "@/lib/notifications";
import { proAlerts } from "@/lib/review-triage";
import { ReviewAlertSettings } from "@/components/dashboard/review-alert-settings";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BarChart3, ChevronLeft, ChevronRight, ExternalLink, MailPlus, MessageSquare, QrCode, Send, Star, ThumbsUp } from "lucide-react";
import { requireUser, ownsReviewInbox } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getBusinessReviews, getReviewClickStats, getReviewSummary } from "@/lib/queries";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { OwnerReply } from "@/components/dashboard/owner-reply";
import { StarRating } from "@/components/ratings";
import { CopyButton } from "@/components/trackers";
import { PlatformMark } from "@/components/platform-mark";
import { Badge, Card } from "@/components/ui/primitives";
import { absoluteUrl, cn, formatDate, initials } from "@/lib/utils";
import { SOURCE_LABELS } from "@/lib/constants";
import { getPlatformBrand } from "@/lib/platform-brands";

export const metadata: Metadata = { title: "Reviews" };
export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "all", label: "All reviews" },
  { key: "unanswered", label: "Needs a reply" },
  { key: "answered", label: "Replied" },
  { key: "five", label: "5-star" },
  { key: "critical", label: "3-star and below" },
  { key: "alerts", label: "Urgent reviews" },
];

export default async function DashboardReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ business?: string; review?: string; filter?: string; rating?: string; page?: string }>;
}) {
  const user = await requireUser("/dashboard/reviews");
  const params = await searchParams;
  const { selected: business } = await getDashboardContext(user, params.business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to manage reviews.</p>;
  const focus = typeof params.review === "string" ? params.review.slice(0,32) : undefined;
  const [reviews, summary, clicks, owner] = await Promise.all([
    getBusinessReviews(business.id, 200, focus),
    getReviewSummary(business.id),
    getReviewClickStats(business.id, 30),
    ownsReviewInbox(user.id,business.id),
  ]);
  const pro = Boolean(owner) && proAlerts(business);
  const alerts = owner && reviews.length ? await db.select().from(reviewAlerts)
    .where(and(eq(reviewAlerts.businessId,business.id), inArray(reviewAlerts.reviewId,reviews.map(r => r.id)))) : [];
  const byReview = new Map(alerts.map(a => [a.reviewId, a]));
  const urgency = (id: string) => {
    const priority = byReview.get(id)?.priority;
    return priority === "CRITICAL" ? 2 : priority === "URGENT" ? 1 : 0;
  };
  const filter = params.filter ?? "all";
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const pageSize = 10;
  const filtered = reviews.filter((review) => {
    if (filter === "alerts") return urgency(review.id) > 0;
    if (filter === "unanswered") return !review.response;
    if (filter === "answered") return Boolean(review.response);
    if (filter === "five") return review.rating === 5;
    if (filter === "critical") return review.rating <= 3;
    if (params.rating) return review.rating === Number(params.rating);
    return true;
  });
  if (filter === "alerts") filtered.sort((a,b) => urgency(b.id) - urgency(a.id));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const reviewLink = absoluteUrl(`/business/${business.slug}#write-review`) ?? `/business/${business.slug}#write-review`;
  const platforms = business.directoryLinks ?? [];
  const externalReviews = platforms.reduce((total, platform) => total + (platform.reviewCount ?? 0), 0);
  const externalRatingSum = platforms.reduce((total, platform) => total + (platform.rating ?? 0) * (platform.reviewCount ?? 0), 0);
  const combinedReviews = summary.total + externalReviews;
  const combinedRating = combinedReviews
    ? (summary.ratingAvg * summary.total + externalRatingSum) / combinedReviews
    : 0;
  const clicksByPlatform = new Map(clicks.map((row) => [row.platform, Number(row.count)]));
  const totalClicks = clicks.reduce((total, row) => total + Number(row.count), 0);

  return (
    <div>
      <PageHeader
        eyebrow="Reputation"
        title="Reviews"
        description="Reply to every review, especially the critical ones. Responses are public and count toward your response rate and TapScore."
        actions={<div className="flex flex-wrap gap-2"><Link href={`/dashboard/invitations?business=${business.id}`} className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-brand-700"><MailPlus className="h-3.5 w-3.5" /> Send invitations</Link><CopyButton value={reviewLink} label="Copy review link" /></div>}
      />
      {owner && <ReviewAlertSettings key={business.id} businessId={business.id} enabled={Boolean(owner.consent)}
        pro={pro && !business.isDemo && business.status === "ACTIVE"} emailReady={emailConfigured()} smsReady={smsConfigured()} />}
      {focus && <Link href={`/dashboard/reviews?business=${business.id}`} className="mb-3 block text-sm font-semibold text-brand">Back to all reviews</Link>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Published" value={summary.total} hint="All sources" icon={<MessageSquare className="h-3.5 w-3.5" />} />
        <StatCard label="Average rating" value={summary.ratingAvg.toFixed(1)} hint={`${summary.recent} in the last 90 days`} icon={<Star className="h-3.5 w-3.5" />} tone="warning" />
        <StatCard label="Response rate" value={`${summary.responseRate}%`} hint={summary.avgResponseHours ? `Median ${summary.avgResponseHours}h` : "No responses yet"} tone="success" />
        <StatCard label="With photos" value={summary.photos} hint="Richer reviews" tone="muted" />
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-surface/60 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand"><BarChart3 className="h-4 w-4" /></span>
            <div>
              <h2 className="text-sm font-bold text-foreground">Across the web</h2>
              <p className="text-[11px] text-muted">Your reputation at a glance, including review-hub activity from the last 30 days.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/business/${business.slug}#reviews`} className="inline-flex items-center gap-1 rounded-lg border border-line bg-card px-3 py-1.5 text-[11px] font-bold text-foreground hover:border-brand/30">
              View Review HQ <ArrowUpRight className="h-3 w-3" />
            </Link>
            <Link href={`/dashboard/profile?business=${business.id}#review-platforms`} className="inline-flex items-center gap-1 rounded-lg bg-brand px-3 py-1.5 text-[11px] font-bold text-white hover:bg-brand-700">
              Update review links
            </Link>
          </div>
        </div>
        <div className="grid gap-4 p-5 lg:grid-cols-[1fr_240px]">
          <div className="grid gap-2 sm:grid-cols-2">
            {platforms.length ? platforms.map((platform) => (
              <div key={`${platform.platform}-${platform.url}`} className="flex items-center gap-3 rounded-xl border bg-background p-3" style={{ borderColor: getPlatformBrand(platform.platform).border }}>
                <PlatformMark platform={platform.platform} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold" style={{ color: getPlatformBrand(platform.platform).color }}>{platform.platform}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted">
                    {platform.rating ? <><Star className="h-2.5 w-2.5 fill-warning text-warning" /> {platform.rating.toFixed(1)}</> : "Rating not set"}
                    {platform.reviewCount ? ` · ${platform.reviewCount.toLocaleString()} reviews` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-foreground">{clicksByPlatform.get(platform.platform) ?? 0}</p>
                  <p className="text-[9px] text-muted">hub clicks</p>
                </div>
                <a href={platform.reviewUrl ?? platform.url} target="_blank" rel="noreferrer" aria-label={`Open ${platform.platform}`} className="rounded-lg p-1.5 text-muted transition hover:bg-surface" style={{ color: getPlatformBrand(platform.platform).color }}>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )) : (
              <div className="rounded-xl border border-dashed border-line bg-surface/50 p-4 text-xs leading-5 text-muted sm:col-span-2">
                Add your Google, Facebook, Yelp, Bing, Yahoo, and Tripadvisor review links so customers can review you everywhere from one page.
              </div>
            )}
          </div>
          <div className="rounded-xl border border-line bg-[#07152f] p-4 text-white">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/55">Combined reputation</p>
            <div className="mt-2 flex items-end gap-2">
              <p className="font-display text-4xl font-extrabold">{combinedReviews ? combinedRating.toFixed(1) : "—"}</p>
              <div className="pb-1">
                <div className="flex gap-0.5 text-warning">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className={`h-3 w-3 ${index < Math.round(combinedRating) ? "fill-current" : "opacity-25"}`} />
                  ))}
                </div>
                <p className="text-[10px] text-white/55">{combinedReviews.toLocaleString()} reviews tracked</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/15 pt-3 text-[10px]">
              <div>
                <p className="text-white/55">On TapOrScan</p>
                <p className="mt-0.5 font-bold">{summary.total} · {summary.ratingAvg.toFixed(1)}★</p>
              </div>
              <div>
                <p className="text-white/55">Review-hub clicks</p>
                <p className="mt-0.5 font-bold">{totalClicks} in 30 days</p>
              </div>
            </div>
            <p className="mt-3 text-[9px] leading-4 text-white/45">External ratings are supplied by your team or imported from a supported platform connection. We do not invent reviews.</p>
          </div>
        </div>
      </Card>

      <Card className="mt-5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-foreground"><Send className="h-4 w-4 text-brand" /> Turn a happy customer into a review</h2>
            <p className="mt-1 text-[11px] leading-5 text-muted">Send your review link after the job, print a QR card for the counter, or paste the invitation below into your follow-up message.</p>
          </div>
          <Badge tone="success">Free on every plan</Badge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-background p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Step 1 · Share your review link</p>
            <p className="mt-1 break-all text-[11px] text-muted">{reviewLink}</p>
            <div className="mt-2"><CopyButton value={reviewLink} label="Copy review link" /></div>
          </div>
          <div className="rounded-xl border border-line bg-background p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Step 2 · Invite by email or SMS</p>
            <p className="mt-1 text-[11px] text-muted">Create a unique link for each customer and track the review back to the invitation.</p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1"><Link href={`/dashboard/invitations?business=${business.id}`} className="inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline"><MailPlus className="h-3.5 w-3.5" /> Open invitations <ArrowUpRight className="h-3 w-3" /></Link><Link href={`/dashboard/tags?business=${business.id}`} className="inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline"><QrCode className="h-3.5 w-3.5" /> QR studio <ArrowUpRight className="h-3 w-3" /></Link></div>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-2 rounded-xl border border-dashed border-brand/25 bg-brand-50/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted">“Hi [customer name], thank you for choosing {business.name}. If you have a minute, would you share your experience? It helps other neighbors find us — and you can copy the same review to Google, Yelp, or Facebook.”</p>
          <CopyButton value={`Hi [customer name], thank you for choosing ${business.name}. If you have a minute, would you share your experience? It helps other neighbors find us — and you can copy the same review to Google, Yelp, or Facebook. ${reviewLink}`} label="Copy invitation" />
        </div>
      </Card>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {FILTERS.filter(item => item.key !== "alerts" || owner).map((item) => (
          <Link
            key={item.key}
            href={`/dashboard/reviews?business=${business.id}&filter=${item.key}`}
            className={cn("rounded-full border px-3 py-1.5 text-[11px] font-bold transition", filter === item.key ? "border-brand bg-brand text-white" : "border-line bg-card text-muted hover:border-brand/30 hover:text-brand")}
          >
            {item.label}
          </Link>
        ))}
        <span className="ml-auto text-[11px] text-muted">
          {filtered.length ? `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filtered.length)} of ${filtered.length}` : "0"} shown
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 ? (
          <Card className="p-10 text-center">
            <MessageSquare className="mx-auto h-6 w-6 text-muted/50" />
            <p className="mt-2 text-sm font-bold text-foreground">No reviews match this filter.</p>
            <p className="mt-1 text-xs text-muted">Try another filter, or share your review link to collect more.</p>
          </Card>
        ) : paged.map((review) => (
          <Card key={review.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-xs font-bold text-muted">{initials(review.authorName)}</span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-foreground">{review.authorName}</p>
                    <StarRating rating={review.rating} size="sm" />
                    {review.verifiedVisit ? <Badge tone="success">Verified visit</Badge> : null}
                    <Badge tone="neutral">{SOURCE_LABELS[review.source] ?? review.source}</Badge>
                  </div>
                  <p className="mt-0.5 text-[10px] text-muted">{formatDate(review.createdAt)}{review.jobType ? ` · ${review.jobType}` : ""}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] text-muted"><ThumbsUp className="h-3 w-3" /> {review.helpfulCount}</span>
            </div>
            {urgency(review.id) > 0 && (
              <div className="mt-3 rounded-lg border border-danger/30 p-3 text-sm">
                <strong className="text-danger">{byReview.get(review.id)?.priority === "CRITICAL" ? "Critical" : "Urgent"} · {byReview.get(review.id)?.topic}</strong>
                {pro && byReview.get(review.id)?.summary && <p className="mt-1">AI summary · {byReview.get(review.id)?.summary}</p>}
              </div>
            )}
            {review.title ? <p className="mt-3 text-sm font-bold text-foreground">{review.title}</p> : null}
            <p className="mt-1 whitespace-pre-line text-xs leading-6 text-muted">{review.body}</p>
            {review.photos?.length ? (
              <div className="mt-3 flex gap-2">
                {review.photos.map((photo) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={photo} src={photo} alt="Review attachment" className="h-16 w-16 rounded-lg border border-line object-cover" />
                ))}
              </div>
            ) : null}
            {owner ? <OwnerReply
              canDraft={pro && review.source === "TAPORSCAN"}
              draft={pro && review.source === "TAPORSCAN" ? byReview.get(review.id)?.draft : null}
              reviewId={review.id}
              businessId={business.id}
              review={{ authorName: review.authorName, rating: review.rating, title: review.title, body: review.body }}
              existing={review.response?.body}
            /> : <p className="mt-3 text-xs text-muted">{review.response?.body ?? "Only the business owner can publish a response."}</p>}
          </Card>
        ))}
      </div>

      {totalPages > 1 ? (
        <div className="mt-5 flex items-center justify-between gap-3">
          <Link
            href={`/dashboard/reviews?business=${business.id}&filter=${filter}&page=${Math.max(1, currentPage - 1)}`}
            aria-disabled={currentPage === 1}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border border-line bg-card px-3 py-2 text-xs font-bold text-foreground transition hover:border-brand/30",
              currentPage === 1 && "pointer-events-none opacity-40",
            )}
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Previous
          </Link>
          <span className="text-[11px] font-semibold text-muted">Page {currentPage} of {totalPages}</span>
          <Link
            href={`/dashboard/reviews?business=${business.id}&filter=${filter}&page=${Math.min(totalPages, currentPage + 1)}`}
            aria-disabled={currentPage === totalPages}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border border-line bg-card px-3 py-2 text-xs font-bold text-foreground transition hover:border-brand/30",
              currentPage === totalPages && "pointer-events-none opacity-40",
            )}
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
