import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, Star, ThumbsUp } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getBusinessReviews, getReviewSummary } from "@/lib/queries";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { OwnerReply } from "@/components/dashboard/owner-reply";
import { StarRating } from "@/components/ratings";
import { CopyButton } from "@/components/trackers";
import { Badge, Card } from "@/components/ui/primitives";
import { absoluteUrl, cn, formatDate, initials } from "@/lib/utils";
import { SOURCE_LABELS } from "@/lib/constants";

export const metadata: Metadata = { title: "Reviews" };
export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "all", label: "All reviews" },
  { key: "unanswered", label: "Needs a reply" },
  { key: "answered", label: "Replied" },
  { key: "five", label: "5-star" },
  { key: "critical", label: "3-star and below" },
];

export default async function DashboardReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ business?: string; filter?: string; rating?: string }>;
}) {
  const user = await requireUser("/dashboard/reviews");
  const params = await searchParams;
  const { selected: business } = await getDashboardContext(user, params.business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to manage reviews.</p>;
  const [reviews, summary] = await Promise.all([getBusinessReviews(business.id, 200), getReviewSummary(business.id)]);
  const filter = params.filter ?? "all";
  const filtered = reviews.filter((review) => {
    if (filter === "unanswered") return !review.response;
    if (filter === "answered") return Boolean(review.response);
    if (filter === "five") return review.rating === 5;
    if (filter === "critical") return review.rating <= 3;
    if (params.rating) return review.rating === Number(params.rating);
    return true;
  });
  const reviewLink = absoluteUrl(`/business/${business.slug}#write-review`) ?? `/business/${business.slug}#write-review`;

  return (
    <div>
      <PageHeader
        eyebrow="Reputation"
        title="Reviews"
        description="Reply to every review, especially the critical ones. Responses are public and count toward your response rate and TapScore."
        actions={<CopyButton value={reviewLink} label="Copy review link" />}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Published" value={summary.total} hint="All sources" icon={<MessageSquare className="h-3.5 w-3.5" />} />
        <StatCard label="Average rating" value={summary.ratingAvg.toFixed(1)} hint={`${summary.recent} in the last 90 days`} icon={<Star className="h-3.5 w-3.5" />} tone="warning" />
        <StatCard label="Response rate" value={`${summary.responseRate}%`} hint={summary.avgResponseHours ? `Median ${summary.avgResponseHours}h` : "No responses yet"} tone="success" />
        <StatCard label="With photos" value={summary.photos} hint="Richer reviews" tone="muted" />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {FILTERS.map((item) => (
          <Link
            key={item.key}
            href={`/dashboard/reviews?business=${business.id}&filter=${item.key}`}
            className={cn("rounded-full border px-3 py-1.5 text-[11px] font-bold transition", filter === item.key ? "border-brand bg-brand text-white" : "border-line bg-card text-muted hover:border-brand/30 hover:text-brand")}
          >
            {item.label}
          </Link>
        ))}
        <span className="ml-auto text-[11px] text-muted">{filtered.length} shown</span>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 ? (
          <Card className="p-10 text-center">
            <MessageSquare className="mx-auto h-6 w-6 text-muted/50" />
            <p className="mt-2 text-sm font-bold text-foreground">No reviews match this filter.</p>
            <p className="mt-1 text-xs text-muted">Try another filter, or share your review link to collect more.</p>
          </Card>
        ) : filtered.map((review) => (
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
            <OwnerReply reviewId={review.id} existing={review.response?.body} />
          </Card>
        ))}
      </div>
    </div>
  );
}
