import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ExternalLink, Flag } from "lucide-react";
import { db } from "@/lib/db";
import { businesses, reviewReports, reviews } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getAdminReviews } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { AdminActionButton } from "@/components/admin/action-button";
import { StarRating } from "@/components/ratings";
import { Badge, Card } from "@/components/ui/primitives";
import { cn, formatDate, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Reviews & reports" };
export const dynamic = "force-dynamic";

export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const rows = await getAdminReviews();
  const filtered = params.status ? rows.filter((row) => row.review.status === params.status) : rows;
  const reports = await db
    .select({ report: reviewReports, review: reviews, business: businesses })
    .from(reviewReports)
    .innerJoin(reviews, eq(reviewReports.reviewId, reviews.id))
    .innerJoin(businesses, eq(reviews.businessId, businesses.id))
    .orderBy(desc(reviewReports.createdAt))
    .limit(50);
  const openReports = reports.filter((row) => row.report.status === "OPEN");

  return (
    <div>
      <PageHeader eyebrow="Moderation" title="Reviews & reports" description="Publish, hide, or remove reviews. Every change recalculates the business rating and writes an audit record." />

      <Card className="mb-5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line p-5"><h2 className="inline-flex items-center gap-2 font-display text-base font-extrabold text-foreground"><Flag className="h-4 w-4 text-danger" /> Open reports ({openReports.length})</h2></div>
        {openReports.length === 0 ? <p className="p-6 text-center text-xs text-muted">No open reports.</p> : (
          <div className="divide-y divide-line">
            {openReports.map((row) => (
              <div key={row.report.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><p className="text-xs font-bold text-foreground">{row.business.name}</p><StarRating rating={row.review.rating} size="sm" /><Badge tone="danger">{row.report.reason}</Badge></div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted">{row.review.body}</p>
                  <p className="mt-1 text-[10px] text-muted">Reported {formatDate(row.report.createdAt)} {row.report.details ? `· ${row.report.details}` : ""}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1.5">
                  <AdminActionButton endpoint={`/api/admin/reviews/${row.review.id}`} body={{ status: "HIDDEN", notes: `Report: ${row.report.reason}` }} label="Hide review" tone="danger" />
                  <AdminActionButton endpoint={`/api/admin/reports/${row.report.id}`} body={{ status: "RESOLVED" }} label="Resolve" tone="success" />
                  <AdminActionButton endpoint={`/api/admin/reports/${row.report.id}`} body={{ status: "DISMISSED" }} label="Dismiss" tone="outline" />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {["", "PUBLISHED", "PENDING", "HIDDEN", "REMOVED"].map((status) => (
          <Link key={status || "all"} href={`/admin/reviews${status ? `?status=${status}` : ""}`} className={cn("rounded-full border px-3 py-1.5 text-[10px] font-bold", params.status === status || (!params.status && !status) ? "border-foreground bg-foreground text-background" : "border-line text-muted hover:text-foreground")}>{status || "All reviews"}</Link>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="divide-y divide-line">
          {filtered.map((row) => (
            <div key={row.review.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-[10px] font-bold text-muted">{initials(row.review.authorName)}</span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold text-foreground">{row.review.authorName}</p>
                      <StarRating rating={row.review.rating} size="sm" />
                      <Badge tone={row.review.status === "PUBLISHED" ? "success" : row.review.status === "PENDING" ? "warning" : "danger"}>{row.review.status}</Badge>
                      <Badge tone="neutral">{row.review.source}</Badge>
                    </div>
                    <p className="text-[10px] text-muted">{row.business.name} · {formatDate(row.review.createdAt)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {row.review.status !== "PUBLISHED" ? <AdminActionButton endpoint={`/api/admin/reviews/${row.review.id}`} body={{ status: "PUBLISHED" }} label="Publish" tone="success" /> : null}
                  {row.review.status !== "HIDDEN" ? <AdminActionButton endpoint={`/api/admin/reviews/${row.review.id}`} body={{ status: "HIDDEN" }} label="Hide" tone="outline" /> : null}
                  <Link href={`/business/${row.business.slug}#reviews`} target="_blank" className="inline-flex h-7 items-center gap-1 rounded-lg border border-line px-2 text-[10px] font-semibold text-muted hover:text-brand"><ExternalLink className="h-3 w-3" /> View</Link>
                </div>
              </div>
              <p className="mt-2 line-clamp-3 pl-10 text-[11px] leading-5 text-muted">{row.review.body}</p>
            </div>
          ))}
        </div>
        {filtered.length === 0 ? <p className="p-8 text-center text-xs text-muted">No reviews with this status.</p> : null}
      </Card>
    </div>
  );
}
