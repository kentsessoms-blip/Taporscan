import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, gte, or } from "drizzle-orm";
import { ArrowDownRight, ArrowUpRight, ExternalLink, Gauge, Minus, RefreshCw, ScanLine, Sparkles, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { visibilityScans } from "@/lib/db/schema";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { Badge, buttonClasses, Card } from "@/components/ui/primitives";
import type { VisibilityScanReport } from "@/lib/visibility";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Visibility history" };
export const dynamic = "force-dynamic";

function scoreTone(score: number) {
  if (score >= 80) return "text-success";
  if (score >= 60) return "text-brand";
  if (score >= 40) return "text-warning";
  return "text-danger";
}

function scoreBg(score: number) {
  if (score >= 80) return "bg-success";
  if (score >= 60) return "bg-brand";
  if (score >= 40) return "bg-warning";
  return "bg-danger";
}

function rescanHref(scan: typeof visibilityScans.$inferSelect) {
  const params = new URLSearchParams({ businessName: scan.businessName });
  if (scan.website) params.set("website", scan.website);
  if (scan.city) params.set("city", scan.city);
  if (scan.state) params.set("state", scan.state);
  return `/scan?${params.toString()}`;
}

export default async function DashboardVisibilityPage({
  searchParams,
}: {
  searchParams: Promise<{ business?: string }>;
}) {
  const user = await requireUser("/dashboard/visibility");
  const params = await searchParams;
  const { selected: business } = await getDashboardContext(user, params.business);

  const scope = business
    ? or(eq(visibilityScans.userId, user.id), eq(visibilityScans.businessId, business.id))
    : eq(visibilityScans.userId, user.id);

  const scans = await db
    .select()
    .from(visibilityScans)
    .where(scope)
    .orderBy(desc(visibilityScans.createdAt))
    .limit(30);

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentCount = scans.filter((scan) => scan.createdAt >= thirtyDaysAgo).length;
  const latest = scans[0];
  const previous = scans[1];
  const best = scans.reduce((top, scan) => Math.max(top, scan.score), 0);
  const delta = latest && previous ? latest.score - previous.score : null;
  const trend = scans.slice(0, 12).reverse();
  const scanHref = business
    ? `/scan?${new URLSearchParams({
        businessName: business.name,
        ...(business.website ? { website: business.website } : {}),
      }).toString()}`
    : "/scan";

  return (
    <div>
      <PageHeader
        eyebrow="AI visibility"
        title="Visibility history"
        description="Every signed-in scan is saved here so you can watch your website and listing health improve over time. Scores come only from signals we can verify."
        actions={
          <>
            <Link href={scanHref} className={buttonClasses({ size: "sm" })}>
              <ScanLine className="h-4 w-4" /> Run a new scan
            </Link>
            {latest ? (
              <Link href={`/scan/${latest.id}`} className={buttonClasses({ variant: "outline", size: "sm" })}>
                Latest report <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Latest score"
          value={latest ? latest.score : "—"}
          hint={latest ? `${latest.grade} · ${formatDate(latest.createdAt)}` : "Run your first scan"}
          icon={<Gauge className="h-3.5 w-3.5" />}
        />
        <StatCard
          label="Since last scan"
          value={delta === null ? "—" : `${delta > 0 ? "+" : ""}${delta}`}
          hint={previous ? `Previous score ${previous.score}` : "Needs a second scan"}
          icon={delta === null || delta === 0 ? <Minus className="h-3.5 w-3.5" /> : delta > 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
          tone={delta === null ? "muted" : delta > 0 ? "success" : delta < 0 ? "warning" : "muted"}
        />
        <StatCard label="Best score" value={best || "—"} hint="Across saved scans" icon={<TrendingUp className="h-3.5 w-3.5" />} tone="success" />
        <StatCard label="Last 30 days" value={recentCount} hint={`${scans.length} total saved`} icon={<Sparkles className="h-3.5 w-3.5" />} tone="muted" />
      </div>

      {scans.length ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface/60 px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-foreground">Scan history</h2>
                <p className="text-[11px] text-muted">Newest first. Open any report to see the full action plan.</p>
              </div>
              <span className="rounded-full border border-line bg-card px-2.5 py-1 text-[10px] font-bold text-muted">{scans.length} report{scans.length === 1 ? "" : "s"}</span>
            </div>

            <div className="divide-y divide-line">
              {scans.map((scan) => {
                const report = scan.report as unknown as VisibilityScanReport | null;
                const signals = report ? report.platforms.filter((platform) => ["FOUND", "LINKED"].includes(platform.status)).length : 0;
                const topFix = report?.recommendations.find((item) => item.priority === "high") ?? report?.recommendations[0];
                return (
                  <div key={scan.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-line bg-background">
                        <span className={cn("font-display text-base font-extrabold leading-none", scoreTone(scan.score))}>{scan.score}</span>
                        <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wide text-muted">score</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-foreground">{scan.businessName}</p>
                          <Badge tone={scan.score >= 60 ? "success" : scan.score >= 40 ? "warning" : "danger"}>{scan.grade}</Badge>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted">
                          {formatDate(scan.createdAt)}
                          {scan.website ? ` · ${scan.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}` : ""}
                          {scan.city ? ` · ${scan.city}${scan.state ? `, ${scan.state}` : ""}` : ""}
                        </p>
                        {topFix ? <p className="mt-1 line-clamp-1 text-[11px] text-muted">Next fix: <span className="font-semibold text-foreground">{topFix.title}</span></p> : null}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-xs font-bold text-foreground">{signals} signals</p>
                        <p className="text-[10px] text-muted">verified or linked</p>
                      </div>
                      <Link href={`/scan/${scan.id}`} className="rounded-lg border border-line bg-card px-3 py-1.5 text-[11px] font-bold text-foreground transition hover:border-brand/30 hover:text-brand">Open</Link>
                      <Link href={rescanHref(scan)} aria-label={`Rescan ${scan.businessName}`} className="rounded-lg p-2 text-muted transition hover:bg-surface hover:text-brand"><RefreshCw className="h-3.5 w-3.5" /></Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="space-y-5">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-foreground">Score trend</h2>
                  <p className="text-[11px] text-muted">Last {trend.length} saved scan{trend.length === 1 ? "" : "s"}</p>
                </div>
                <TrendingUp className="h-4 w-4 text-brand" />
              </div>
              <div className="mt-5 flex h-36 items-end gap-1.5" role="img" aria-label={`Visibility score trend: ${trend.map((scan) => scan.score).join(", ")}`}>
                {trend.map((scan) => (
                  <div key={scan.id} className="group relative flex h-full max-w-9 flex-1 flex-col justify-end">
                    <div className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-1.5 py-0.5 text-[9px] font-bold text-white group-hover:block">{scan.score}</div>
                    <div className={cn("w-full rounded-t-md transition group-hover:opacity-80", scoreBg(scan.score))} style={{ height: `${Math.max(6, scan.score)}%` }} />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[9px] font-semibold text-muted">
                <span>{formatDate(trend[0].createdAt)}</span>
                <span>{formatDate(trend[trend.length - 1].createdAt)}</span>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-bold text-foreground">How the score works</h2>
              <p className="mt-2 text-[11px] leading-5 text-muted">
                Website health contributes 60 points across HTTPS, metadata, headings, contact details, schema, and mobile readiness. Verified or linked listing signals contribute the other 40.
              </p>
              <Link href="/scan" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline">See what we check <ArrowUpRight className="h-3 w-3" /></Link>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="mt-5 p-8 text-center sm:p-12">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand dark:bg-brand/10"><ScanLine className="h-6 w-6" /></span>
          <h2 className="mt-4 font-display text-xl font-extrabold text-foreground">No saved scans yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            Run a free visibility scan while signed in and it will appear here. Each report tracks website health, listing signals, and your next best fixes.
          </p>
          <Link href={scanHref} className={buttonClasses({ className: "mt-5" })}>Run my first scan <ScanLine className="h-4 w-4" /></Link>
        </Card>
      )}

      <p className="mt-5 text-[11px] leading-5 text-muted">
        Public scans run while signed out are not attached to your account. Google and Yelp checks are live only when the platform API credentials are configured; other platforms are marked found only when linked from your website or profile.
      </p>
    </div>
  );
}
