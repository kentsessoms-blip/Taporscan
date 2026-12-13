import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  CircleDashed,
  ExternalLink,
  Globe2,
  Link2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  XCircle,
} from "lucide-react";
import { Badge, buttonClasses, Card } from "@/components/ui/primitives";
import type { PlatformResult, VisibilityScanReport } from "@/lib/visibility";

const statusMeta = {
  FOUND: { label: "Found", tone: "success" as const, icon: CheckCircle2 },
  LINKED: { label: "Linked", tone: "brand" as const, icon: Link2 },
  NOT_FOUND: { label: "Not located", tone: "danger" as const, icon: XCircle },
  CHECK_REQUIRED: { label: "Check required", tone: "warning" as const, icon: AlertCircle },
  NOT_CONFIGURED: { label: "API not connected", tone: "neutral" as const, icon: CircleDashed },
};

const priorityTone = {
  high: "danger" as const,
  medium: "warning" as const,
  low: "neutral" as const,
};

function ScoreDial({ score }: { score: number }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const filled = (Math.max(0, Math.min(100, score)) / 100) * circumference;
  return (
    <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
      <svg viewBox="0 0 110 110" className="h-36 w-36 -rotate-90" aria-hidden>
        <circle cx="55" cy="55" r={radius} fill="none" stroke="currentColor" strokeWidth="9" className="text-surface" />
        <circle
          cx="55"
          cy="55"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference - filled}`}
          className="text-brand"
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-4xl font-extrabold tracking-tight text-foreground">{score}</div>
        <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Visibility score</div>
      </div>
    </div>
  );
}

function PlatformCard({ platform }: { platform: PlatformResult }) {
  const meta = statusMeta[platform.status];
  const Icon = meta.icon;
  return (
    <div className="rounded-xl border border-line bg-background p-3.5">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-muted">
          <Search className="h-4 w-4" />
        </span>
        <span className="text-sm font-bold text-foreground">{platform.platform}</span>
      </div>
      <Badge tone={meta.tone} className="mt-2 gap-1 px-2 py-0.5 text-[9px]">
        <Icon className="h-3 w-3" /> {meta.label}
      </Badge>
      <p className="mt-2 text-[11px] leading-5 text-muted">{platform.detail}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[9px] font-semibold uppercase tracking-wide text-muted/70">
          {platform.source.replaceAll("_", " ")}
        </span>
        <div className="flex items-center gap-2">
          {typeof platform.rating === "number" ? (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-foreground">
              <Star className="h-3 w-3 fill-warning text-warning" /> {platform.rating.toFixed(1)}
              {typeof platform.reviewCount === "number" ? <span className="font-medium text-muted">({platform.reviewCount})</span> : null}
            </span>
          ) : null}
          {platform.url ? (
            <a href={platform.url} target="_blank" rel="noopener noreferrer" className="text-muted transition hover:text-brand" aria-label={`Open ${platform.platform}`}>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function VisibilityReport({ report }: { report: VisibilityScanReport }) {
  const checks = [
    { label: "Website reachable", ok: report.websiteAudit.reachable, detail: report.websiteAudit.statusCode ? `HTTP ${report.websiteAudit.statusCode}` : "No response" },
    { label: "HTTPS", ok: report.websiteAudit.https, detail: report.websiteAudit.https ? "Secure connection" : "Not detected" },
    { label: "Page title", ok: Boolean(report.websiteAudit.title), detail: report.websiteAudit.title ?? "Missing" },
    { label: "Meta description", ok: Boolean(report.websiteAudit.metaDescription), detail: report.websiteAudit.metaDescription ?? "Missing" },
    { label: "One H1 heading", ok: report.websiteAudit.h1Count === 1, detail: `${report.websiteAudit.h1Count} found` },
    { label: "Click-to-call phone", ok: report.websiteAudit.hasPhone, detail: report.websiteAudit.hasPhone ? "Detected" : "Not detected" },
    { label: "Street address", ok: report.websiteAudit.hasAddress, detail: report.websiteAudit.hasAddress ? "Detected" : "Not detected" },
    { label: "LocalBusiness schema", ok: report.websiteAudit.hasLocalBusinessSchema, detail: report.websiteAudit.hasLocalBusinessSchema ? "Detected" : "Not detected" },
    { label: "Mobile viewport", ok: report.websiteAudit.hasViewport, detail: report.websiteAudit.hasViewport ? "Detected" : "Missing" },
    { label: "Canonical URL", ok: report.websiteAudit.hasCanonical, detail: report.websiteAudit.hasCanonical ? "Detected" : "Not detected" },
  ];
  const foundCount = report.platforms.filter((platform) => platform.status === "FOUND" || platform.status === "LINKED").length;

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <div className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
          <ScoreDial score={report.score} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand" className="normal-case tracking-normal">
                <Sparkles className="h-3.5 w-3.5" /> Free visibility scan
              </Badge>
              <span className="text-[11px] font-medium text-muted">
                Scanned {new Date(report.scannedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
            <h2 className="mt-3 truncate text-2xl font-bold text-foreground sm:text-3xl">{report.businessName}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
              {report.website ? (
                <a href={report.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-brand">
                  <Globe2 className="h-4 w-4" /> {report.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                </a>
              ) : (
                <span className="inline-flex items-center gap-1"><Globe2 className="h-4 w-4" /> No website provided</span>
              )}
              {report.city || report.state ? (
                <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {[report.city, report.state].filter(Boolean).join(", ")}</span>
              ) : null}
            </p>
            <p className="mt-3 text-lg font-bold text-foreground">{report.grade}</p>
            <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
              {foundCount} of {report.platforms.length} listing signals found. Your score combines a live website audit with verified and linked listing signals — not guesses.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/register" className={buttonClasses({ size: "sm" })}>
                Fix this on my free profile <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/pricing" className={buttonClasses({ variant: "outline", size: "sm" })}>
                See visibility plans
              </Link>
            </div>
          </div>
        </div>
        <div className="grid border-t border-line bg-surface/50 sm:grid-cols-3">
          <div className="border-b border-line p-4 text-center sm:border-b-0 sm:border-r">
            <div className="text-xl font-bold text-foreground">{report.websiteAudit.score}/100</div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">Website health</div>
          </div>
          <div className="border-b border-line p-4 text-center sm:border-b-0 sm:border-r">
            <div className="text-xl font-bold text-foreground">{foundCount}/{report.platforms.length}</div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">Listing signals</div>
          </div>
          <div className="p-4 text-center">
            <div className="text-xl font-bold text-foreground">{report.profile.found ? "Listed" : "Not yet"}</div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">Tap or Scan profile</div>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Website audit</p>
              <h3 className="mt-1 text-lg font-bold text-foreground">What your homepage says</h3>
            </div>
            <Badge tone={report.websiteAudit.score >= 70 ? "success" : report.websiteAudit.score >= 40 ? "warning" : "danger"}>
              {report.websiteAudit.score}% healthy
            </Badge>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {checks.map((check) => (
              <div key={check.label} className="flex items-start gap-2 rounded-lg border border-line bg-background px-3 py-2.5">
                {check.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger/80" />}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">{check.label}</p>
                  <p className="truncate text-[10px] text-muted" title={check.detail}>{check.detail}</p>
                </div>
              </div>
            ))}
          </div>
          {report.websiteAudit.linkedPlatforms.length ? (
            <p className="mt-3 text-[11px] leading-5 text-muted">
              Linked from your site: <span className="font-semibold text-foreground">{report.websiteAudit.linkedPlatforms.join(", ")}</span>
            </p>
          ) : null}
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Listing discovery</p>
              <h3 className="mt-1 text-lg font-bold text-foreground">Where customers can find you</h3>
            </div>
            <Link2 className="h-5 w-5 text-muted" />
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {report.platforms.map((platform) => (
              <PlatformCard key={platform.platform} platform={platform} />
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-brand" />
          <h3 className="text-lg font-bold text-foreground">Your next best moves</h3>
        </div>
        <div className="mt-4 space-y-3">
          {report.recommendations.map((item, index) => (
            <div key={`${item.title}-${index}`} className="flex gap-3 rounded-xl border border-line bg-background p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 font-display text-sm font-extrabold text-brand-700 dark:text-brand">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-foreground">{item.title}</p>
                  <Badge tone={priorityTone[item.priority]} className="px-2 py-0.5 text-[9px]">{item.priority}</Badge>
                </div>
                <p className="mt-1 text-xs leading-5 text-muted">{item.detail}</p>
                {item.href ? (
                  <Link href={item.href} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">
                    Take action <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex items-start gap-3 p-5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <div>
            <p className="text-sm font-bold text-foreground">What is verified</p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Google: {report.integrations.googlePlaces ? "live Places API connected" : "API not connected"}. Yelp: {report.integrations.yelp ? "live Fusion API connected" : "API not connected"}. A platform is only marked found when it is returned by a connected API or linked from your site/profile.
            </p>
          </div>
        </Card>
        <Card className="flex items-start gap-3 p-5">
          <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <div>
            <p className="text-sm font-bold text-foreground">Make this report permanent</p>
            <p className="mt-1 text-xs leading-5 text-muted">
              {report.profile.found
                ? "Your Tap or Scan profile is already part of this scan. Keep links current and re-run the scan after updates."
                : "Create a free profile to put every link, review platform, and contact detail in one place — then track the improvement."}
            </p>
            <Link href={report.profile.found && report.profile.slug ? `/business/${report.profile.slug}` : "/register"} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">
              {report.profile.found ? "View my profile" : "Create free profile"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Card>
      </div>

      <p className="px-1 text-[10px] leading-5 text-muted">{report.notes} Scores are directional and should be re-checked after changes. This is not a guarantee of search ranking or review placement.</p>
    </div>
  );
}
