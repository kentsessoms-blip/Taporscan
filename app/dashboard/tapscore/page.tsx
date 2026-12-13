import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { ArrowRight, CheckCircle2, TrendingUp } from "lucide-react";
import { db } from "@/lib/db";
import { tapScoreSnapshots } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getReviewSummary } from "@/lib/queries";
import { calculateTapScore } from "@/lib/tapscore";
import { PageHeader } from "@/components/dashboard/page-header";
import { TapScoreRing } from "@/components/ratings";
import { Card } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "TapScore" };
export const dynamic = "force-dynamic";

const COMPONENTS = [
  { key: "profile", label: "Profile completeness", max: 20, href: "/dashboard/profile", copy: "Description, hours, services, photos, contact details, and service area." },
  { key: "verification", label: "Verification", max: 25, href: "/dashboard/verification", copy: "Email, license, and insurance checks. Expired evidence stops counting." },
  { key: "reviews", label: "Review quality", max: 25, href: "/dashboard/reviews", copy: "Rating, review volume, and recent activity across connected sources." },
  { key: "responsiveness", label: "Responsiveness", max: 15, href: "/dashboard/reviews", copy: "Share of reviews with an owner response, plus median response time." },
  { key: "reach", label: "Freshness and reach", max: 15, href: "/dashboard/profile", copy: "Website, directory links, social profiles, and recent engagement." },
] as const;

export default async function DashboardTapScorePage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/tapscore");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to see its TapScore.</p>;
  const summary = await getReviewSummary(business.id);
  const snapshots = await db
    .select()
    .from(tapScoreSnapshots)
    .where(eq(tapScoreSnapshots.businessId, business.id))
    .orderBy(asc(tapScoreSnapshots.createdAt))
    .limit(24);
  const result = calculateTapScore({
    business,
    ratingAvg: summary.ratingAvg,
    reviewCount: summary.total,
    responseRate: summary.responseRate,
    avgResponseHours: summary.avgResponseHours,
    recentReviewCount: summary.recent,
  });

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader eyebrow="Visibility" title="TapScore" description="A 0–100 score built from five signals. It rewards real reviews and complete profiles, never ad spend." actions={<Link href="/ranking-policy" target="_blank" className="text-xs font-bold text-brand">Read the formula</Link>} />

      <Card className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
        <TapScoreRing score={result.score} size={156} />
        <div className="flex-1 text-center sm:text-left">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Current score</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-foreground">{result.score}/100</p>
          <p className="mt-2 text-xs leading-6 text-muted">
            {result.score >= 85 ? "Top-tier. Your profile is complete, verified, and responsive. Keep reviews fresh." : result.score >= 70 ? "Strong. A few fixes in the lowest component will move you into the top tier." : result.score >= 50 ? "Getting there. Focus on the largest gap below; profile and verification are the fastest wins." : "Early stage. Complete the profile, verify the business, and collect your first reviews."}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            <span className="rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-bold text-success">Rank #{business.tapScore >= 85 ? "top 10%" : business.tapScore >= 70 ? "top 25%" : "improving"}</span>
            <span className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-bold text-muted">Updated live</span>
          </div>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <h2 className="font-display text-base font-extrabold text-foreground">Component breakdown</h2>
          <div className="mt-4 space-y-5">
            {COMPONENTS.map((component) => {
              const value = result.breakdown[component.key];
              const pct = Math.round((value / component.max) * 100);
              return (
                <div key={component.key}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-foreground">{component.label}</p>
                    <span className="text-[11px] font-bold text-muted">{value}/{component.max}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
                    <div className={cn("h-full rounded-full", pct >= 85 ? "bg-success" : pct >= 60 ? "bg-brand" : pct >= 35 ? "bg-warning" : "bg-danger")} style={{ width: `${Math.max(2, pct)}%` }} />
                  </div>
                  <div className="mt-1 flex items-start justify-between gap-3">
                    <p className="text-[10px] leading-4 text-muted">{component.copy}</p>
                    <Link href={`${component.href}?business=${business.id}`} className="shrink-0 text-[10px] font-bold text-brand">Improve</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-display text-base font-extrabold text-foreground">Next best actions</h2>
            <div className="mt-3 space-y-3">
              {result.suggestions.length === 0 ? (
                <p className="flex items-start gap-2 text-xs leading-5 text-muted"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> Everything looks strong. Keep collecting recent reviews and responding within 24 hours.</p>
              ) : result.suggestions.map((suggestion, index) => (
                <div key={suggestion} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-extrabold text-brand">{index + 1}</span>
                  <p className="text-xs leading-5 text-muted">{suggestion}</p>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <TrendingUp className="h-4 w-4 text-brand" />
            <p className="mt-2 text-sm font-bold text-foreground">Score history</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">Snapshots are recorded when reviews, verification, or profile details change. The score is recalculated on every review and profile update.</p>
            <div className="mt-3 rounded-xl bg-surface p-3">
              {snapshots.length === 0 ? (
                <p className="py-4 text-center text-[10px] text-muted">No snapshots yet. They appear when your score changes.</p>
              ) : (
                <>
                  <div className="flex h-16 items-end gap-1">
                    {snapshots.map((snapshot) => (
                      <div key={snapshot.id} className="flex-1 rounded-t bg-brand/60" style={{ height: `${Math.max(8, snapshot.score)}%` }} title={`${snapshot.score} on ${snapshot.createdAt.toLocaleDateString()}`} />
                    ))}
                  </div>
                  <div className="mt-1 flex justify-between text-[9px] text-muted"><span>{snapshots[0]?.createdAt.toLocaleDateString()}</span><span>Now</span></div>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href={`/dashboard/profile?business=${business.id}`} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-bold text-white hover:bg-brand-600">Complete profile <ArrowRight className="h-3.5 w-3.5" /></Link>
        <Link href={`/dashboard/verification?business=${business.id}`} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line px-4 text-xs font-bold text-foreground hover:bg-surface">Add verification</Link>
        <Link href={`/dashboard/tags?business=${business.id}`} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line px-4 text-xs font-bold text-foreground hover:bg-surface">Get a review QR</Link>
      </div>
    </div>
  );
}
