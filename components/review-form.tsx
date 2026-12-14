"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Camera, Loader2, Star } from "lucide-react";
import { ReviewHub, type ReviewHubPlatform } from "@/components/review-hub";
import { Button, Input, Label, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { MAX_REVIEW_PHOTOS, REVIEW_JOB_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ReviewForm({
  businessId,
  businessName,
  businessSlug,
  platforms = [],
  defaultName = "",
  defaultEmail = "",
  isLoggedIn = false,
  invitationToken,
}: {
  businessId: string;
  businessName: string;
  businessSlug: string;
  platforms?: ReviewHubPlatform[];
  defaultName?: string;
  defaultEmail?: string;
  isLoggedIn?: boolean;
  invitationToken?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [jobType, setJobType] = useState("");
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [files, setFiles] = useState<FileList | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [published, setPublished] = useState<{ rating: number; body: string; title: string } | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rating) {
      toast({ title: "Choose a star rating", tone: "error" });
      return;
    }
    if (!isLoggedIn && (!name.trim() || !email.trim())) {
      toast({ title: "Add your name and email", description: "Guest reviews need a way to verify the visit.", tone: "error" });
      return;
    }
    setSubmitting(true);
    try {
      const photos: string[] = [];
      if (isLoggedIn && files?.length) {
        for (const file of Array.from(files).slice(0, MAX_REVIEW_PHOTOS)) {
          const form = new FormData();
          form.append("file", file);
          form.append("businessId", businessId);
          form.append("alt", `Customer photo of ${businessName}`);
          const upload = await fetch("/api/upload", { method: "POST", body: form });
          const data = (await upload.json()) as { url?: string; error?: string };
          if (!upload.ok || !data.url) throw new Error(data.error ?? "Photo upload failed");
          photos.push(data.url);
        }
      }
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          rating,
          title: title.trim() || undefined,
          body: body.trim(),
          jobType: jobType || undefined,
          photos,
          authorName: isLoggedIn ? undefined : name.trim(),
          authorEmail: isLoggedIn ? undefined : email.trim(),
          verifiedVisit: isLoggedIn,
          invitationToken,
        }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not submit review");
      toast({ title: "Review submitted", description: data.message, tone: "success" });
      setPublished({ rating, body: body.trim(), title: title.trim() });
      setRating(0);
      setTitle("");
      setBody("");
      setJobType("");
      setFiles(null);
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not submit review",
        description: error instanceof Error ? error.message : "Try again.",
        tone: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (published) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-success/25 bg-success/5 p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
              <Star className="h-4 w-4 fill-current" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-foreground">Your review is live on TapOrScan</h3>
              <p className="mt-1 text-xs leading-5 text-muted">
                {published.title ? `“${published.title}” · ` : ""}{published.rating} stars. Now take the same words to the platforms your neighbors use.
              </p>
              <button type="button" onClick={() => setPublished(null)} className="mt-2 text-[11px] font-bold text-brand hover:underline">
                Write another review
              </button>
            </div>
          </div>
        </div>
        <ReviewHub
          businessId={businessId}
          businessName={businessName}
          businessSlug={businessSlug}
          platforms={platforms}
          rating={published.rating}
          reviewCount={1}
          initialText={published.body}
          source="REVIEW_HQ"
        />
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-card p-5 shadow-card">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-display text-lg font-bold text-foreground">Share your experience</h3>
          <p className="mt-0.5 text-xs leading-5 text-muted">
            Reviews are tied to a real visit when possible. Business owners can respond, but they cannot edit your review.
          </p>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">About {businessName}</span>
      </div>

      <div className="mt-4">
        <Label>Your rating</Label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              className="rounded-md p-0.5"
            >
              <Star
                className={cn(
                  "h-7 w-7 transition",
                  (hover || rating) >= star ? "fill-warning text-warning" : "fill-none text-line",
                )}
                strokeWidth={1.8}
              />
            </button>
          ))}
          <span className="ml-2 text-xs font-semibold text-muted">
            {rating ? ["", "Poor", "Fair", "Good", "Very good", "Excellent"][rating] : "Select a rating"}
          </span>
        </div>
      </div>

      {!isLoggedIn ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="review-name">Your name</Label>
            <Input id="review-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="First and last name" required />
          </div>
          <div>
            <Label htmlFor="review-email">Email (not public)</Label>
            <Input id="review-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />
          </div>
        </div>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <div>
          <Label htmlFor="review-title">Headline (optional)</Label>
          <Input id="review-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={180} placeholder="Sum up your experience" />
        </div>
        <div>
          <Label htmlFor="review-job">What did you hire them for?</Label>
          <select
            id="review-job"
            value={jobType}
            onChange={(event) => setJobType(event.target.value)}
            className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground shadow-sm outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
          >
            <option value="">Choose one</option>
            {REVIEW_JOB_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <Label htmlFor="review-body">Your review</Label>
        <Textarea
          id="review-body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          minLength={10}
          maxLength={4000}
          required
          placeholder="What went well? What should the next customer know? Be specific and fair."
        />
      </div>

      <div className="mt-4">
        <Label>Photos (optional)</Label>
        {isLoggedIn ? (
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line bg-surface/60 px-4 py-3 text-xs text-muted transition hover:border-brand/30">
            <Camera className="h-4 w-4 text-brand" />
            {files?.length ? `${files.length} photo${files.length === 1 ? "" : "s"} selected` : `Add up to ${MAX_REVIEW_PHOTOS} photos`}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="sr-only"
              onChange={(event) => setFiles(event.target.files)}
            />
          </label>
        ) : (
          <p className="rounded-xl bg-surface px-4 py-3 text-xs text-muted">Sign in to add photos to your review.</p>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[10px] leading-4 text-muted">
          By submitting, you confirm this reflects a real experience. Reviews that violate our policy may be removed.
        </p>
        <Button type="submit" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? "Submitting..." : "Publish review"}
        </Button>
      </div>
    </form>
  );
}
