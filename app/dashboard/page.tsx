import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Circle,
  Clock3,
  ContactRound,
  Eye,
  MessageSquare,
  QrCode,
  ScanLine,
  Star,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getCityById, getDashboardData } from "@/lib/queries";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { TapScoreRing, StarRating } from "@/components/ratings";
import { buttonClasses, Card } from "@/components/ui/primitives";
import { formatDate, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);

  if (!business) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <PageHeader eyebrow="Welcome" title={`Let's set up ${user.name.split(" ")[0]}'s first listing.`} description="A free listing includes a public profile, reviews, a digital card, and a QR tag. It takes about ten minutes." />
        <Card className="p-6">
          <div className="space-y-4">
            {[
              ["Create the business", "Name, category, city, and a short description."],
              ["Add photos and hours", "A cover image and complete hours build trust."],
              ["Publish the profile", "Submit it for a quick review and go live."],
              ["Claim the card and tag", "Share a link, a QR code, or a tap."],
            ].map(([title, copy], index) => (
              <div key={title} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-extrabold text-brand">{index + 1}</span>
                <div><p className="text-sm font-bold text-foreground">{title}</p><p className="text-xs leading-5 text-muted">{copy}</p></div>
              </div>
            ))}
          </div>
          <Link href="/dashboard/new" className={buttonClasses({ className: "mt-6 w-full" })}>Create your business <ArrowRight className="h-4 w-4" /></Link>
        </Card>
      </div>
    );
  }

  const [data, city] = await Promise.all([getDashboardData(business.id), getCityById(business.cityId)]);
  const hasCard = Boolean(data.card);
  const hasTag = data.tags.length > 0;
  const checklist = [
    { label: "Business description", done: Boolean(business.description && business.description.length > 80), href: "/dashboard/profile" },
    { label: "Cover image and gallery", done: Boolean(business.coverUrl && (business.gallery?.length ?? 0) >= 2), href: "/dashboard/profile" },
    { label: "Hours and services", done: (business.hours?.length ?? 0) > 0 && (business.services?.length ?? 0) > 0, href: "/dashboard/profile" },
    { label: "Business verification", done: business.verified, href: "/dashboard/verification" },
    { label: "Digital card", done: hasCard, href: "/dashboard/card" },
    { label: "QR or NFC tag", done: hasTag, href: "/dashboard/tags" },
  ];
  const completed = checklist.filter((item) => item.done).length;

  return (
    <div>
      <PageHeader
        eyebrow={`${business.status === "ACTIVE" ? "Published" : business.status.toLowerCase()} · ${business.plan} plan`}
        title={business.name}
        description={business.tagline ?? "Your public profile, reviews, and growth tools in one place."}
        actions={
          <>
            <Link href={`/business/${business.slug}`} className={buttonClasses({ variant: "outline", size: "sm" })}><Eye className="h-3.5 w-3.5" /> View profile</Link>
            <Link href={`/dashboard/profile?business=${business.id}`} className={buttonClasses({ size: "sm" })}>Edit profile</Link>
          </>
        }
      />

      {city && city.status !== "ACTIVE" ? (
        <div className={`mb-5 flex items-start gap-3 rounded-2xl border p-4 text-xs leading-5 ${city.status === "PENDING" ? "border-warning/20 bg-warning/5 text-foreground" : "border-danger/20 bg-danger/5 text-foreground"}`}>
          {city.status === "PENDING" ? <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-warning" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />}
          <div>
            <strong className="font-bold">{city.name} is {city.status === "PENDING" ? "waiting for city approval." : "not approved."}</strong>{" "}
            {city.status === "PENDING"
              ? "Your profile will publish after an admin approves the city. The city page then goes live automatically."
              : "Edit the profile to choose an approved city or request a corrected one."}
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="flex flex-col items-center gap-5 p-6 sm:flex-row sm:items-center">
          <TapScoreRing score={business.tapScore} size={124} />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Visibility score</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{business.tapScore >= 85 ? "Top-tier profile" : business.tapScore >= 70 ? "Strong profile" : business.tapScore >= 50 ? "Getting there" : "Needs attention"}</p>
            <p className="mt-1 text-xs leading-5 text-muted">Built from reviews, profile completeness, verification, responsiveness, and freshness. Paid plans do not change it.</p>
            <Link href={`/dashboard/tapscore?business=${business.id}`} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand">See the breakdown <ArrowRight className="h-3 w-3" /></Link>
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Rating" value={Number(business.ratingAvg).toFixed(1)} hint={`${business.reviewCount} reviews`} icon={<Star className="h-3.5 w-3.5" />} tone="warning" />
          <StatCard label="Response rate" value={`${business.responseRate}%`} hint="Reviews with a reply" icon={<MessageSquare className="h-3.5 w-3.5" />} tone="success" />
          <StatCard label="Profile views" value={data.views30d.toLocaleString()} hint="Last 30 days" icon={<Eye className="h-3.5 w-3.5" />} />
          <StatCard label="Tag scans" value={data.scans.toLocaleString()} hint="All time" icon={<ScanLine className="h-3.5 w-3.5" />} />
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-extrabold text-foreground">Recent reviews</h2>
              <p className="text-[11px] text-muted">Respond to build trust and improve your response rate.</p>
            </div>
            <Link href={`/dashboard/reviews?business=${business.id}`} className="text-[11px] font-bold text-brand">View all</Link>
          </div>
          <div className="mt-4 divide-y divide-line">
            {data.recentReviews.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">No reviews yet. Share your review link to get started.</p>
            ) : data.recentReviews.slice(0, 4).map((review) => (
              <div key={review.id} className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-[10px] font-bold text-muted">{review.authorName.slice(0, 1)}</span>
                    <p className="text-xs font-bold text-foreground">{review.authorName}</p>
                    <StarRating rating={review.rating} size="sm" />
                  </div>
                  <span className="text-[10px] text-muted">{timeAgo(review.createdAt)}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{review.body}</p>
                <div className="mt-1.5">
                  {review.response ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-success"><CheckCircle2 className="h-3 w-3" /> Replied {formatDate(review.response.createdAt)}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-warning"><Circle className="h-3 w-3" /> Awaiting reply</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-foreground">Profile checklist</h2>
              <span className="text-[11px] font-bold text-brand">{completed}/{checklist.length}</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(completed / checklist.length) * 100}%` }} />
            </div>
            <div className="mt-3 space-y-2">
              {checklist.map((item) => (
                <Link key={item.label} href={`${item.href}?business=${business.id}`} className="flex items-center justify-between rounded-lg px-1 py-1 text-xs hover:bg-surface">
                  <span className="flex items-center gap-2 text-muted">
                    {item.done ? <CheckCircle2 className="h-3.5 w-3.5 text-success" /> : <Circle className="h-3.5 w-3.5 text-muted/50" />}
                    {item.label}
                  </span>
                  <ArrowRight className="h-3 w-3 text-muted/50" />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-base font-extrabold text-foreground">Quick actions</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link href={`/dashboard/ai-tools?business=${business.id}`} className="rounded-xl border border-line p-3 transition hover:border-brand/30 hover:bg-surface"><TrendingUp className="h-4 w-4 text-brand" /><p className="mt-1.5 text-[11px] font-bold text-foreground">Promote with AI</p></Link>
              <Link href={`/dashboard/card?business=${business.id}`} className="rounded-xl border border-line p-3 transition hover:border-brand/30 hover:bg-surface"><ContactRound className="h-4 w-4 text-brand" /><p className="mt-1.5 text-[11px] font-bold text-foreground">Edit card</p></Link>
              <Link href={`/dashboard/tags?business=${business.id}`} className="rounded-xl border border-line p-3 transition hover:border-brand/30 hover:bg-surface"><QrCode className="h-4 w-4 text-brand" /><p className="mt-1.5 text-[11px] font-bold text-foreground">Create QR</p></Link>
              <Link href={`/dashboard/verification?business=${business.id}`} className="rounded-xl border border-line p-3 transition hover:border-brand/30 hover:bg-surface"><BadgeCheck className="h-4 w-4 text-brand" /><p className="mt-1.5 text-[11px] font-bold text-foreground">Get verified</p></Link>
              <Link href={`/dashboard/visibility?business=${business.id}`} className="rounded-xl border border-line p-3 transition hover:border-brand/30 hover:bg-surface"><ScanLine className="h-4 w-4 text-brand" /><p className="mt-1.5 text-[11px] font-bold text-foreground">Visibility history</p></Link>
              <Link href={`/dashboard/reviews?business=${business.id}`} className="rounded-xl border border-line p-3 transition hover:border-brand/30 hover:bg-surface"><Star className="h-4 w-4 text-brand" /><p className="mt-1.5 text-[11px] font-bold text-foreground">Review HQ</p></Link>
            </div>
          </Card>
        </div>
      </div>

      {business.status !== "ACTIVE" ? (
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-warning/20 bg-warning/5 p-4">
          <Building2 className="h-5 w-5 text-warning" />
          <div className="flex-1"><p className="text-xs font-bold text-foreground">Your profile is {business.status.toLowerCase()}.</p><p className="text-[11px] text-muted">Add the missing details, then submit it for review. Most profiles are approved within one business day.</p></div>
        </div>
      ) : null}
    </div>
  );
}
