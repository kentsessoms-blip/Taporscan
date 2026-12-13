"use client";

import Image from "next/image";
import { useState } from "react";
import { BadgeCheck, Flag, MessageSquare, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { StarRating } from "@/components/ratings";
import { useToast } from "@/components/ui/toast";
import { SOURCE_LABELS } from "@/lib/constants";
import { cn, formatDate, initials } from "@/lib/utils";

export type ReviewCardData = {
  id: string;
  authorName: string;
  rating: number;
  title: string | null;
  body: string;
  photos: string[] | null;
  jobType: string | null;
  source: string;
  verifiedVisit: boolean;
  helpfulCount: number;
  createdAt: string;
  response: { body: string; createdAt: string } | null;
};

export function ReviewCard({
  review,
  className,
  showBusinessReply = true,
}: {
  review: ReviewCardData;
  className?: string;
  showBusinessReply?: boolean;
}) {
  const [helpful, setHelpful] = useState(review.helpfulCount);
  const [voted, setVoted] = useState(false);
  const [reporting, setReporting] = useState(false);
  const { toast } = useToast();

  async function markHelpful() {
    if (voted) return;
    const response = await fetch(`/api/reviews/${review.id}/helpful`, { method: "POST" });
    const data = (await response.json()) as { helpfulCount?: number; error?: string };
    if (!response.ok) {
      toast({ title: "Sign in to vote", description: data.error, tone: "error" });
      return;
    }
    setHelpful(data.helpfulCount ?? helpful + 1);
    setVoted(true);
  }

  async function report() {
    const reason = window.prompt("Why are you reporting this review? (spam, conflict of interest, personal information, or inaccurate)");
    if (!reason) return;
    setReporting(true);
    const response = await fetch(`/api/reviews/${review.id}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reason.slice(0, 80), details: "" }),
    });
    const data = (await response.json()) as { message?: string; error?: string };
    setReporting(false);
    toast({
      title: response.ok ? "Report received" : "Could not report review",
      description: data.message ?? data.error,
      tone: response.ok ? "success" : "error",
    });
  }

  return (
    <article className={cn("rounded-2xl border border-line bg-card p-5 shadow-card", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 dark:text-brand">
            {initials(review.authorName)}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-foreground">{review.authorName}</p>
              {review.verifiedVisit ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-success">
                  <BadgeCheck className="h-3 w-3" /> Verified visit
                </span>
              ) : null}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
              <span>{formatDate(review.createdAt, "MMM d, yyyy")}</span>
              <span>·</span>
              <span>{SOURCE_LABELS[review.source] ?? review.source}</span>
              {review.jobType ? (
                <>
                  <span>·</span>
                  <span>{review.jobType}</span>
                </>
              ) : null}
            </div>
          </div>
        </div>
        <StarRating rating={review.rating} />
      </div>

      {review.title ? <h3 className="mt-4 font-display text-base font-bold text-foreground">{review.title}</h3> : null}
      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">{review.body}</p>

      {review.photos?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.photos.map((photo) => (
            <a
              key={photo}
              href={photo}
              target="_blank"
              rel="noreferrer"
              className="relative h-20 w-24 overflow-hidden rounded-lg border border-line bg-surface"
            >
              <Image src={photo} alt="Customer photo" fill sizes="96px" className="object-cover" />
            </a>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={markHelpful}
          disabled={voted}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
            voted
              ? "border-brand/20 bg-brand-50 text-brand"
              : "border-line text-muted hover:border-brand/25 hover:text-foreground",
          )}
        >
          <ThumbsUp className="h-3.5 w-3.5" /> Helpful {helpful > 0 ? `(${helpful})` : ""}
        </button>
        <button
          type="button"
          onClick={report}
          disabled={reporting}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-muted transition hover:text-danger"
        >
          <Flag className="h-3.5 w-3.5" /> {reporting ? "Reporting..." : "Report"}
        </button>
      </div>

      {showBusinessReply && review.response ? (
        <div className="mt-4 rounded-xl border border-brand/15 bg-brand-50/70 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
              <MessageSquare className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="text-xs font-bold text-foreground">Response from the business</p>
              <p className="text-[10px] text-muted">{formatDate(review.response.createdAt, "MMM d, yyyy")}</p>
            </div>
            <Badge tone="brand" className="ml-auto">Owner</Badge>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted">{review.response.body}</p>
        </div>
      ) : null}
    </article>
  );
}
