"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clipboard,
  MessageSquareText,
  Share2,
  Sparkles,
  Star,
} from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { absoluteUrl, cn } from "@/lib/utils";

export type ReviewHubPlatform = {
  platform: string;
  url: string;
  reviewUrl?: string;
  rating?: number;
  reviewCount?: number;
};

type ReviewHubProps = {
  businessId: string;
  businessName: string;
  businessSlug: string;
  platforms?: ReviewHubPlatform[];
  rating?: number;
  reviewCount?: number;
  initialText?: string;
  compact?: boolean;
  source?: "PROFILE" | "CARD" | "REVIEW_HQ";
};

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  }
}

function platformMark(platform: string) {
  const normalized = platform.toLowerCase();
  if (normalized.includes("google")) return "G";
  if (normalized.includes("facebook")) return "f";
  if (normalized.includes("yelp")) return "Y";
  if (normalized.includes("bing")) return "b";
  if (normalized.includes("yahoo")) return "y";
  if (normalized.includes("trip")) return "T";
  return platform.slice(0, 1).toUpperCase();
}

export function ReviewHub({
  businessId,
  businessName,
  businessSlug,
  platforms = [],
  rating = 0,
  reviewCount = 0,
  initialText = "",
  compact = false,
  source = "PROFILE",
}: ReviewHubProps) {
  const { toast } = useToast();
  const [draft, setDraft] = useState(initialText);
  const [copied, setCopied] = useState(false);
  const uniquePlatforms = useMemo(() => {
    const seen = new Set<string>();
    return platforms.filter((platform) => {
      const key = platform.platform.trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [platforms]);
  const reviewText = useMemo(
    () => draft.trim() || `I had a great experience with ${businessName}. I recommend them to neighbors looking for a trusted local business.`,
    [businessName, draft],
  );
  const reviewPage = `/business/${businessSlug}#write-review`;
  const absoluteReviewPage = absoluteUrl(reviewPage) ?? `http://localhost:3000${reviewPage}`;

  async function copyReview() {
    const ok = await copyText(reviewText);
    setCopied(ok);
    window.setTimeout(() => setCopied(false), 2500);
    toast({
      title: ok ? "Review copied" : "Copy this review",
      description: ok ? "Paste it into any review box, or share it with the buttons below." : reviewText,
      tone: ok ? "success" : "info",
    });
  }

  async function shareViaApps() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `Review ${businessName} on Tap or Scan`,
          text: reviewText,
          url: absoluteReviewPage,
        });
        return;
      } catch {
        // The user closed the share sheet; fall back to copying.
      }
    }
    await copyReview();
  }

  function openPlatform(platform: ReviewHubPlatform) {
    const href = platform.reviewUrl ?? platform.url;
    if (!href) return;
    // Open synchronously so browsers do not treat this as a popup.
    window.open(href, "_blank", "noopener,noreferrer");
    void copyText(reviewText).then((ok) => {
      toast({
        title: ok ? `Review copied for ${platform.platform}` : `Opening ${platform.platform}`,
        description: ok
          ? "Paste it into the review box. Your words, your choice — Tap or Scan never posts without you."
          : "Copy your review from the box, then paste it on the platform.",
        tone: "info",
      });
    });
    void fetch("/api/reviews/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, platform: platform.platform, source }),
      keepalive: true,
    }).catch(() => undefined);
  }

  const totalExternalReviews = uniquePlatforms.reduce((total, platform) => total + (platform.reviewCount ?? 0), 0);

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <div className="relative overflow-hidden bg-[#07152f] px-5 py-5 text-white sm:px-6">
        <div className="absolute inset-0 opacity-15 grid-lines" />
        <div className="absolute -right-16 -top-20 h-52 w-52 rounded-full bg-brand/40 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white/75">
              <Sparkles className="h-3 w-3 text-[#8ab6ff]" /> Review headquarters
            </span>
            <h2 className="mt-3 font-display text-xl font-extrabold tracking-tight sm:text-2xl">
              One review. Every platform.
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-5 text-white/65">
              Write it once on Tap or Scan, then carry the same words to Google, Facebook, Yelp, Bing,
              Yahoo, and more. Your review stays yours — we prepare it and open the right page.
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-center backdrop-blur">
            <p className="font-display text-xl font-extrabold">{reviewCount ? rating.toFixed(1) : "New"}</p>
            <div className="mt-0.5 flex justify-center gap-0.5 text-warning">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className={cn("h-2.5 w-2.5", index < Math.round(rating) ? "fill-current" : "opacity-25")} />
              ))}
            </div>
            <p className="mt-1 text-[9px] text-white/55">{reviewCount} on Tap or Scan</p>
          </div>
        </div>
      </div>

      <div className={cn("space-y-4 p-5 sm:p-6", compact && "p-4 sm:p-4")}>
        <div className="grid gap-2 sm:grid-cols-2">
          <Link href={reviewPage} className={buttonClasses({ className: "w-full" })}>
            <MessageSquareText className="h-4 w-4" /> Write a Tap or Scan review
          </Link>
          <Button type="button" variant="outline" onClick={copyReview} className="w-full">
            {copied ? <Check className="h-4 w-4 text-success" /> : <Clipboard className="h-4 w-4" />}
            {copied ? "Copied" : "Copy review"}
          </Button>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={`review-draft-${businessId}`} className="text-xs font-bold text-foreground">
              Write once. Share everywhere.
            </label>
            <span className="text-[10px] text-muted">{draft.length}/1200</span>
          </div>
          <textarea
            id={`review-draft-${businessId}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value.slice(0, 1200))}
            rows={compact ? 3 : 4}
            placeholder={`What stood out about ${businessName}? The service, the team, the result…`}
            className="mt-2 w-full resize-y rounded-xl border border-line bg-background px-3.5 py-3 text-sm leading-6 text-foreground shadow-sm outline-none transition placeholder:text-muted/70 focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
          />
          <p className="mt-1.5 text-[10px] leading-4 text-muted">
            Tap a platform below: we copy this review and open its review page. Paste, check, and post.
            No third-party site lets another app post a review for you without your login.
          </p>
        </div>

        {uniquePlatforms.length ? (
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Post on every platform</p>
              <span className="text-[10px] text-muted">{totalExternalReviews.toLocaleString()} external reviews linked</span>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {uniquePlatforms.map((platform) => (
                <button
                  key={`${platform.platform}-${platform.url}`}
                  type="button"
                  onClick={() => openPlatform(platform)}
                  className="group flex items-center gap-2.5 rounded-xl border border-line bg-background p-2.5 text-left transition hover:border-brand/30 hover:bg-brand-50/50"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-card font-display text-sm font-extrabold text-foreground">
                    {platformMark(platform.platform)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-foreground">Review on {platform.platform}</span>
                    <span className="flex items-center gap-1 text-[10px] text-muted">
                      {platform.rating ? (
                        <>
                          <Star className="h-2.5 w-2.5 fill-warning text-warning" /> {platform.rating.toFixed(1)}
                          {platform.reviewCount ? ` · ${platform.reviewCount.toLocaleString()} reviews` : ""}
                        </>
                      ) : (
                        "Open the review page"
                      )}
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:text-brand" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-line bg-surface/60 p-3 text-[11px] leading-5 text-muted">
            This business has not added its external review links yet. Write a Tap or Scan review now;
            the owner can add Google, Facebook, Yelp, Bing, Yahoo, and Tripadvisor links from the dashboard.
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <Button type="button" variant="outline" size="sm" onClick={shareViaApps}>
            <Share2 className="h-3.5 w-3.5" /> Share via apps
          </Button>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(absoluteReviewPage)}&quote=${encodeURIComponent(reviewText)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-muted transition hover:bg-surface hover:text-foreground"
          >
            Facebook <ArrowUpRight className="h-3 w-3" />
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(reviewText)}&url=${encodeURIComponent(absoluteReviewPage)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-muted transition hover:bg-surface hover:text-foreground"
          >
            X / Twitter <ArrowUpRight className="h-3 w-3" />
          </a>
          <Link href="/reviews" className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline">
            Browse all reviews <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}
