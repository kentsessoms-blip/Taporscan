import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock3, MessageSquareText, ShieldCheck, Star } from "lucide-react";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, reviewInvitations } from "@/lib/db/schema";
import { ReviewForm } from "@/components/review-form";
import { StarRating, TapScoreRing } from "@/components/ratings";
import { Badge, buttonClasses, Card } from "@/components/ui/primitives";
import { getPlatformBrand } from "@/lib/platform-brands";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Share your experience",
  description: "A personal review invitation from a local business on TapOrScan.",
  robots: { index: false, follow: false },
};

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [invitation] = await db
    .select()
    .from(reviewInvitations)
    .where(eq(reviewInvitations.token, token))
    .limit(1);
  if (!invitation) notFound();
  const [business] = await db
    .select()
    .from(businesses)
    .where(eq(businesses.id, invitation.businessId))
    .limit(1);
  if (!business || business.status !== "ACTIVE") notFound();

  const expired = Date.now() - invitation.createdAt.getTime() > 120 * 86_400_000;
  const completed = invitation.status === "COMPLETED";
  const platforms = business.directoryLinks ?? [];

  return (
    <div className="min-h-[70vh] bg-surface/40">
      <section className="container max-w-4xl py-8 lg:py-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link href={`/business/${business.slug}`} className="text-xs font-bold text-muted hover:text-foreground">
            ← Back to {business.name}
          </Link>
          <Badge tone="brand" className="normal-case tracking-normal"><ShieldCheck className="h-3.5 w-3.5" /> Personal review request</Badge>
        </div>

        <Card className="overflow-hidden">
          <div className="relative overflow-hidden bg-[#071B4D] px-6 py-7 text-white sm:px-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(11,92,255,0.55),transparent_40%)]" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-200">A note from {business.name}</p>
                <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {completed ? "Thank you for your review." : `How was your experience, ${invitation.customerName.split(" ")[0]}?`}
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                  {completed
                    ? "Your review is already on TapOrScan. You can still share the same experience on the platforms your neighbors use."
                    : `A few honest words help other neighbors choose ${business.name} with confidence. It takes about a minute.`}
                </p>
              </div>
              <div className="shrink-0 rounded-2xl border border-white/15 bg-white p-2 shadow-lg">
                <TapScoreRing score={business.tapScore} size={88} />
              </div>
            </div>
          </div>

          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_250px]">
            <div>
              {expired && !completed ? (
                <div className="rounded-2xl border border-warning/30 bg-warning/5 p-5">
                  <p className="flex items-center gap-2 text-sm font-bold text-foreground"><Clock3 className="h-4 w-4 text-warning" /> This invitation has expired</p>
                  <p className="mt-2 text-xs leading-5 text-muted">Review requests are valid for 120 days. You can still leave a review from the business profile.</p>
                  <Link href={`/business/${business.slug}#write-review`} className={buttonClasses({ className: "mt-4" })}>Leave a review <ArrowRight className="h-4 w-4" /></Link>
                </div>
              ) : completed ? (
                <div className="rounded-2xl border border-success/25 bg-success/5 p-5">
                  <p className="flex items-center gap-2 text-sm font-bold text-foreground"><CheckCircle2 className="h-4 w-4 text-success" /> Review received</p>
                  <p className="mt-2 text-xs leading-5 text-muted">Your review is linked to this invitation. The business can reply, but cannot edit it.</p>
                  <Link href={`/business/${business.slug}#reviews`} className={buttonClasses({ className: "mt-4" })}>Read your review <ArrowRight className="h-4 w-4" /></Link>
                </div>
              ) : (
                <ReviewForm
                  businessId={business.id}
                  businessName={business.name}
                  businessSlug={business.slug}
                  platforms={platforms}
                  invitationToken={token}
                  defaultName={invitation.customerName}
                  defaultEmail={invitation.customerEmail ?? ""}
                />
              )}
            </div>

            <aside className="space-y-4">
              <div className="rounded-2xl border border-line bg-surface/60 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Your business</p>
                <p className="mt-2 font-display text-lg font-extrabold text-foreground">{business.name}</p>
                <div className="mt-2 flex items-center gap-2"><StarRating rating={Number(business.ratingAvg)} size="sm" /><span className="text-[11px] font-semibold text-muted">{Number(business.ratingAvg).toFixed(1)} · {business.reviewCount} reviews</span></div>
                <p className="mt-2 text-[11px] leading-5 text-muted">{business.tagline}</p>
              </div>
              <div className="rounded-2xl border border-line bg-card p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-foreground"><Star className="h-3.5 w-3.5 text-warning" /> One review. Every platform.</p>
                <p className="mt-1.5 text-[11px] leading-5 text-muted">Publish here first, then copy the same review to Google, Yelp, Facebook, and the other platforms you trust.</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {platforms.slice(0, 8).map((platform) => {
                    const brand = getPlatformBrand(platform.platform);
                    return <span key={platform.platform} className="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold" style={{ color: brand.color === "#FFFFFF" ? "#111" : brand.color, backgroundColor: brand.tint, borderColor: brand.border }}>{platform.platform}</span>;
                  })}
                </div>
              </div>
              <div className="rounded-2xl border border-brand/15 bg-brand-50/60 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-brand"><MessageSquareText className="h-3.5 w-3.5" /> Owned by the business</p>
                <p className="mt-1.5 text-[11px] leading-5 text-muted">This review request was created by the business through its TapOrScan dashboard. TapOrScan never buys or filters reviews.</p>
              </div>
            </aside>
          </div>
        </Card>
      </section>
    </div>
  );
}
