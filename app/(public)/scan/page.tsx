import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CheckCircle2, Globe2, Link2, Search, ShieldCheck, Sparkles, Star, TrendingUp } from "lucide-react";
import { VisibilityScanner } from "@/components/visibility-scanner";
import { buttonClasses, Card } from "@/components/ui/primitives";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Free AI business visibility scan",
  description:
    "Scan your business website and listing presence for free. See website health, Google and Yelp signals, missing links, and the next best visibility moves from Tap or Scan.",
  path: "/scan",
});

const checks = [
  {
    icon: Globe2,
    title: "Website health",
    description: "HTTPS, title, meta description, headings, mobile viewport, click-to-call, address, LocalBusiness schema, and canonical signals.",
  },
  {
    icon: Search,
    title: "Listing discovery",
    description: "Google and Yelp are checked live when API credentials are connected. Other platforms are marked found only when linked from your site or profile.",
  },
  {
    icon: TrendingUp,
    title: "Action plan",
    description: "A prioritized set of fixes, missing-profile recommendations, and a permanent Tap or Scan profile to track the improvement.",
  },
];

const platformNames = ["Google", "Yelp", "Facebook", "Instagram", "LinkedIn", "Tripadvisor", "Trustpilot", "Bing", "Apple Maps", "BBB"];

export default async function ScanPage({
  searchParams,
}: {
  searchParams: Promise<{ businessName?: string; website?: string; city?: string; state?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="absolute inset-0 grid-lines opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
        <div className="container relative py-12 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/15 bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700 dark:text-brand">
              <Sparkles className="h-3.5 w-3.5" /> Free AI business visibility scan
            </span>
            <h1 className="mt-5 text-balance font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] text-foreground sm:text-5xl">
              Is your business showing up <span className="text-brand">everywhere it should?</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-[16px] leading-7 text-muted">
              Get a real read on your website and listing presence in about 30 seconds. See what is working, what is missing, and the next moves that make your business easier to find, trust, and choose.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-muted">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-success" /> No login required</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-success" /> No credit card</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-success" /> No guessed results</span>
            </div>
          </div>

          <div className="mx-auto mt-8 max-w-4xl">
            <VisibilityScanner
              defaults={{
                businessName: params.businessName,
                website: params.website,
                city: params.city,
                state: params.state,
              }}
            />
          </div>

          <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Checks signals from</span>
            {platformNames.map((name) => (
              <span key={name} className="rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-muted">{name}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-14 lg:py-16">
        <div className="grid gap-4 md:grid-cols-3">
          {checks.map((check) => (
            <Card key={check.title} className="p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand dark:bg-brand/10">
                <check.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-base font-bold text-foreground">{check.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{check.description}</p>
            </Card>
          ))}
        </div>

        <Card className="mt-6 grid gap-6 overflow-hidden p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-brand"><BadgeCheck className="h-4 w-4" /> Turn the report into a customer-facing page</p>
            <h2 className="mt-2 text-2xl font-bold text-foreground">One business. One link. Every review and connection.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Your free Tap or Scan profile puts your contact details, directions, website, socials, booking link, review headquarters, and digital card on one page — with a QR code and NFC card ready to share.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/register" className={buttonClasses()}>Create your free profile <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/pricing" className={buttonClasses({ variant: "outline" })}>Compare plans</Link>
            </div>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-line bg-surface px-4 py-3">
              <Link2 className="mx-auto h-4 w-4 text-brand" />
              <div className="mt-1 text-lg font-extrabold text-foreground">All links</div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">One page</div>
            </div>
            <div className="rounded-xl border border-line bg-surface px-4 py-3">
              <Star className="mx-auto h-4 w-4 text-warning" />
              <div className="mt-1 text-lg font-extrabold text-foreground">Reviews</div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">One HQ</div>
            </div>
            <div className="rounded-xl border border-line bg-surface px-4 py-3">
              <Search className="mx-auto h-4 w-4 text-brand" />
              <div className="mt-1 text-lg font-extrabold text-foreground">AI search</div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">Get discovered</div>
            </div>
            <div className="rounded-xl border border-line bg-surface px-4 py-3">
              <TrendingUp className="mx-auto h-4 w-4 text-success" />
              <div className="mt-1 text-lg font-extrabold text-foreground">Insights</div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">Keep improving</div>
            </div>
          </div>
        </Card>
      </section>
    </>
  );
}
