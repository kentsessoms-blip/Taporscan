import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CalendarCheck,
  Check,
  ChevronRight,
  CircleDollarSign,
  Compass,
  FileCheck2,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  MapPin,
  MessageSquareText,
  MessageCircle,
  MousePointerClick,
  Music2,
  Nfc,
  QrCode,
  ScanLine,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  Users,
  XCircle,
  Youtube,
} from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { BusinessCard } from "@/components/business-card";
import { CategoryIcon, LogoMark } from "@/components/logo";
import { StarRating, TapScoreRing } from "@/components/ratings";
import { SearchBar } from "@/components/search-bar";
import { buttonClasses, Badge, EmptyState, SectionHeading } from "@/components/ui/primitives";
import {
  getCategoriesWithCounts,
  getCities,
  getFeaturedBusinesses,
  getPublicStats,
} from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "All your business links. One powerful platform.",
  description:
    "Tap or Scan brings your website, social media, business listings, customer reviews, contact information, and online store together on one powerful business profile. Get discovered, get reviewed, and get more customers.",
  path: "/",
});

export default async function HomePage() {
  const [featured, categories, cities, stats] = await Promise.all([
    getFeaturedBusinesses(6),
    getCategoriesWithCounts(),
    getCities(),
    getPublicStats(),
  ]);

  const featuredCategories = categories.slice(0, 8);
  const popular = ["Solar installers", "Dentists", "Coffee shops", "HVAC repair", "Auto repair"];

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="absolute inset-0 grid-lines opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="container relative grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="max-w-2xl animate-fade-up">
            <Badge tone="brand" className="normal-case tracking-normal">
              <Sparkles className="h-3.5 w-3.5" /> AI business search + one link for everything
            </Badge>
            <h1 className="mt-5 text-balance font-display text-[42px] font-extrabold leading-[1.03] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-[62px]">
              One business. One link.{" "}
              <span className="relative inline-block text-brand">
                Unlimited connections.
                <svg
                  className="absolute -bottom-1 left-0 h-3 w-full text-brand/25"
                  viewBox="0 0 300 12"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path d="M2 9C74 2 208 1 298 7" stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none" />
                </svg>
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-[17px] leading-7 text-muted">
              Bring your entire business together with Tap or Scan. Connect your website, social media,
              business listings, customer reviews, contact information, and online store — all on one
              powerful business profile.
            </p>
            <p className="mt-2 text-sm font-bold text-foreground">
              Get discovered. Get connected. Get more customers.
            </p>

            <div className="mt-6 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand">
              <Sparkles className="h-3.5 w-3.5" /> AI business search — businesses, reviews, services, and more
            </div>
            <SearchBar
              categories={categories.map((item) => item.category)}
              cities={cities}
              className="mt-2"
            />

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="font-semibold text-foreground">Popular:</span>
              {popular.map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-line bg-card px-2.5 py-1 font-medium transition hover:border-brand/30 hover:text-brand"
                >
                  {term}
                </Link>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/register" className={buttonClasses({ size: "lg" })}>
                Create your free business profile <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#how-it-works" className={buttonClasses({ variant: "outline", size: "lg" })}>
                See how it works
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-2">
                <span className="flex -space-x-1.5">
                  {featured.slice(0, 4).map(({ business }) => (
                    <span
                      key={business.id}
                      className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-brand-100 text-[9px] font-bold text-brand-700 dark:text-brand"
                    >
                      {business.name.slice(0, 2).toUpperCase()}
                    </span>
                  ))}
                </span>
                Real local businesses
              </span>
              <span className="inline-flex items-center gap-1.5">
                <StarRating rating={stats.averageRating || 4.9} size="xs" />
                {stats.averageRating ? `${stats.averageRating} average` : "Built for trust"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-success" /> Verification on every profile
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[430px] animate-fade-in">
            <div className="absolute -inset-8 rounded-full bg-brand/10 blur-3xl" />
            <div className="relative rounded-[38px] border-[9px] border-[#0b1220] bg-[#0b1220] p-1.5 shadow-lift">
              <div className="absolute left-1/2 top-2.5 z-10 h-4 w-24 -translate-x-1/2 rounded-full bg-[#0b1220]" />
              <div className="relative overflow-hidden rounded-[29px] bg-background">
                <div className="bg-gradient-to-br from-[#07152f] via-[#0b3b8f] to-[#0B5CFF] px-4 pb-5 pt-8 text-white">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white/65">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/15"><ScanLine className="h-3 w-3" /></span>
                      Tap or Scan
                    </span>
                    <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide">NFC + QR</span>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/15 font-display text-sm font-extrabold">SS</span>
                    <div>
                      <p className="font-display text-base font-extrabold">Sunridge Solar</p>
                      <p className="flex items-center gap-1 text-[9px] text-white/65"><BadgeCheck className="h-3 w-3 text-[#6ee7b7]" /> Verified · Solar & Energy</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[9px] text-white/65">
                    <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-warning text-warning" /> 4.9 · 58 reviews</span>
                    <span>·</span>
                    <span>San Rafael, CA</span>
                  </div>
                </div>

                <div className="p-3">
                  <p className="px-1 text-[9px] font-bold uppercase tracking-[0.16em] text-muted">All your business links</p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {[
                      { label: "Google", icon: Star },
                      { label: "Facebook", icon: MessageSquareText },
                      { label: "Yelp", icon: Store },
                      { label: "Instagram", icon: Instagram },
                      { label: "TikTok", icon: Music2 },
                      { label: "LinkedIn", icon: Linkedin },
                      { label: "YouTube", icon: Youtube },
                      { label: "WhatsApp", icon: MessageCircle },
                      { label: "Tripadvisor", icon: MapPin },
                      { label: "Trustpilot", icon: BadgeCheck },
                    ].map((item) => (
                      <span key={item.label} className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-1.5 text-[9px] font-semibold text-foreground">
                        <item.icon className="h-3 w-3 text-brand" /> {item.label}
                      </span>
                    ))}
                  </div>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    {[
                      { label: "Website", icon: Globe },
                      { label: "Store", icon: ShoppingBag },
                      { label: "Book", icon: CalendarCheck },
                    ].map((item) => (
                      <span key={item.label} className="flex items-center justify-center gap-1 rounded-lg bg-surface px-1.5 py-1.5 text-[8px] font-bold text-muted">
                        <item.icon className="h-2.5 w-2.5" /> {item.label}
                      </span>
                    ))}
                  </div>

                  <div className="mt-2 rounded-xl bg-[#07152f] p-2.5 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-white/50">Review headquarters</p>
                        <p className="mt-0.5 text-[10px] font-bold">One review. Every platform.</p>
                      </div>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-warning/15 text-warning"><Star className="h-3.5 w-3.5 fill-current" /></span>
                    </div>
                    <div className="mt-2 flex gap-1">
                      {["G", "f", "Y", "b", "y", "T"].map((letter) => (
                        <span key={letter} className="flex h-5 flex-1 items-center justify-center rounded bg-white/10 text-[8px] font-bold">{letter}</span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-center gap-1 rounded-lg bg-brand py-2 text-[9px] font-bold text-white">
                    <MessageSquareText className="h-3 w-3" /> Leave a review
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 -right-3 w-[170px] rounded-2xl border border-line bg-card/95 p-3 shadow-lift backdrop-blur">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold text-foreground">TapScore</span>
                <span className="text-[10px] font-extrabold text-success">94 / 100</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
                <div className="h-full w-[94%] rounded-full bg-brand" />
              </div>
              <p className="mt-1.5 text-[8px] text-muted">Visibility built from real profile, review, and verification signals.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-card">
        <div className="container grid grid-cols-2 divide-line py-6 sm:grid-cols-4 sm:divide-x">
          {[
            { value: stats.businesses, label: "Local businesses", icon: Store },
            { value: stats.verified, label: "Verified profiles", icon: BadgeCheck },
            { value: stats.reviews, label: "Published reviews", icon: MessageSquareText },
            { value: stats.cities, label: "Cities covered", icon: MapPin },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3 px-2 py-2 sm:justify-center sm:px-5">
              <stat.icon className="h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="font-display text-xl font-extrabold tracking-tight text-foreground">
                  {stat.value > 0 ? stat.value.toLocaleString() : "New"}
                </p>
                <p className="text-[11px] font-medium text-muted">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-12 lg:py-16">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Everything your business needs. One tap away.</p>
          <h2 className="mx-auto mt-2 max-w-2xl text-balance font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Your profile is the front door. Every link is inside.
          </h2>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Link2, title: "All your links", body: "Website, socials, menus, store, booking, and reviews in one place." },
            { icon: Sparkles, title: "AI business search", body: "Natural-language search that understands the job, not just keywords." },
            { icon: MessageSquareText, title: "Review headquarters", body: "Write once, then carry the same review to every platform." },
            { icon: BadgeCheck, title: "Verified profiles", body: "Identity, license, and insurance evidence reviewed by a person." },
            { icon: TrendingUp, title: "TapScore visibility", body: "A transparent 100-point score that rewards a complete, trusted profile." },
            { icon: Nfc, title: "NFC business cards", body: "Tap a card to open your entire business, not just a phone number." },
            { icon: QrCode, title: "Custom QR codes", body: "Every tag and code can point to your profile, card, or review page." },
            { icon: BarChart3, title: "Visitor analytics", body: "See views, scans, review-hub clicks, and where customers engage." },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-card p-4 shadow-card">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand"><item.icon className="h-4 w-4" /></span>
              <p className="mt-3 text-sm font-bold text-foreground">{item.title}</p>
              <p className="mt-1 text-[11px] leading-5 text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden border-y border-line bg-card py-14 lg:py-16">
        <div className="container grid items-center gap-10 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/15 bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700 dark:text-brand">
              <ScanLine className="h-3.5 w-3.5" /> Free visibility scan
            </span>
            <h2 className="mt-4 text-balance font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              See what customers find before they call.
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted">
              Run a free scan of your website and listing presence. You get a real website health audit, verified Google and Yelp signals when connected, and a prioritized plan for the links and profiles you are missing.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-muted">
              {[
                "Website health: SEO, mobile, click-to-call, and LocalBusiness schema",
                "Listing discovery: found, not located, check required, or API not connected",
                "A shareable report with next best moves — no guessed results",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {line}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/scan" className={buttonClasses({ size: "lg" })}>
                Run my free scan <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/pricing" className={buttonClasses({ variant: "outline", size: "lg" })}>
                See visibility plans
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-6 rounded-full bg-brand/10 blur-3xl" />
            <div className="relative rounded-2xl border border-line bg-background p-5 shadow-lift">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground"><ScanLine className="h-4 w-4 text-brand" /> Visibility report</span>
                <Badge tone="neutral" className="normal-case tracking-normal">Illustrative sample</Badge>
              </div>
              <div className="mt-5 flex items-center gap-5">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-[7px] border-surface">
                  <div className="absolute inset-[-7px] rounded-full border-[7px] border-brand border-b-transparent border-l-transparent rotate-45" />
                  <div className="text-center">
                    <div className="font-display text-2xl font-extrabold text-foreground">68</div>
                    <div className="text-[8px] font-bold uppercase tracking-wide text-muted">of 100</div>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground">Getting there</p>
                  <p className="mt-1 text-[11px] leading-5 text-muted">Website is live. A few trust signals and listing links are missing.</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Badge tone="success" className="px-1.5 py-0.5 text-[8px]"><Check className="h-2.5 w-2.5" /> Google found</Badge>
                    <Badge tone="warning" className="px-1.5 py-0.5 text-[8px]"><AlertCircle className="h-2.5 w-2.5" /> Yelp check</Badge>
                    <Badge tone="danger" className="px-1.5 py-0.5 text-[8px]"><XCircle className="h-2.5 w-2.5" /> Bing missing</Badge>
                  </div>
                </div>
              </div>
              <div className="mt-5 space-y-2">
                {[
                  { label: "Website health", value: "72%", width: "72%", tone: "bg-brand" },
                  { label: "Listing coverage", value: "5/10", width: "50%", tone: "bg-warning" },
                  { label: "Profile completeness", value: "Needs links", width: "38%", tone: "bg-danger" },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex items-center justify-between text-[10px] font-semibold">
                      <span className="text-muted">{row.label}</span>
                      <span className="text-foreground">{row.value}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface">
                      <div className={`h-full rounded-full ${row.tone}`} style={{ width: row.width }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-xl border border-brand/15 bg-brand-50 px-3 py-2.5 text-[11px] font-medium text-brand-700 dark:text-brand">
                Next move: add your missing Google, Yelp, and Facebook links to one profile.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-16 lg:py-20">
        <SectionHeading
          eyebrow="Featured this week"
          title="Good local businesses, already vetted."
          description="A rotating set of profiles with strong reviews, complete information, and verification. No pay-to-win placement."
          action={
            <Link href="/search" className={buttonClasses({ variant: "outline" })}>
              Browse all businesses <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        {featured.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item, index) => (
              <BusinessCard key={item.business.id} data={item} priority={index < 2} />
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              icon={<Store className="h-6 w-6" />}
              title="The directory is warming up"
              description="Seed the sample businesses to see featured profiles, or add the first business in your city."
              action={
                <Link href="/register" className={buttonClasses()}>
                  Add your business
                </Link>
              }
            />
          </div>
        )}
        <AdSlot className="mt-6" />
      </section>

      <section className="container pb-16 lg:pb-20">
        <div className="relative overflow-hidden rounded-[28px] bg-[#07152f] px-6 py-10 text-white shadow-lift sm:px-10 lg:px-14 lg:py-14">
          <div className="absolute inset-0 opacity-[0.16] grid-lines" />
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-white/80">
                <Sparkles className="h-3.5 w-3.5 text-[#8ab6ff]" /> AI business search
              </span>
              <h2 className="mt-4 text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Search less. Decide faster.
              </h2>
              <p className="mt-3 max-w-md text-[15px] leading-7 text-white/65">
                Describe the job in plain language. Tap or Scan AI reads the intent, filters by city
                and category, and returns a short list with reasons — only from real, published
                profiles.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-white/75">
                {[
                  "Understands “my roof is leaking after the storm”",
                  "Explains why each business made the shortlist",
                  "Falls back to keyword search when AI is unavailable",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6ee7b7]" /> {line}
                  </li>
                ))}
              </ul>
              <Link href={`/search?ai=1&q=${encodeURIComponent("my roof is leaking after the storm")}`} className={buttonClasses({ className: "mt-6 bg-white text-[#07152f] hover:bg-white/90" })}>
                Try AI search <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur">
              <div className="rounded-xl bg-white p-4 text-foreground">
                <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-muted">
                  <Search className="h-4 w-4 text-brand" />
                  my roof is leaking after the storm in San Rafael
                  <span className="ml-auto rounded-md bg-brand px-1.5 py-0.5 text-[9px] font-bold text-white">AI</span>
                </div>
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-brand-50 p-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <p className="text-xs leading-5 text-brand-700 dark:text-brand">
                    Start with a roofer who handles storm damage and offers emergency inspections.
                    I found 1 verified roofer in San Rafael. Here is the relevant match.
                  </p>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2 rounded-lg border border-line p-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface text-[10px] font-bold text-muted">1</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-foreground">Tamalpais Roofing</p>
                      <p className="truncate text-[10px] text-muted">Verified · Roofing · 4.8 · 41 reviews</p>
                    </div>
                    <span className="text-[10px] font-bold text-success">94</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-dashed border-brand/25 bg-brand-50/60 p-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-card text-brand"><MessageCircle className="h-3.5 w-3.5" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-foreground">Want a second quote?</p>
                      <p className="truncate text-[10px] text-muted">Compare scope, availability, and price.</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-brand" />
                  </div>
                </div>
                <p className="mt-3 text-[10px] text-muted">Only relevant roofing matches are shown. Answers use published profile data; always confirm details with the business.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container pb-16 lg:pb-20">
        <div className="grid items-center gap-10 rounded-[28px] border border-line bg-card p-6 shadow-card sm:p-9 lg:grid-cols-[1fr_0.9fr] lg:p-12">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand">
              <MessageSquareText className="h-3.5 w-3.5" /> Review headquarters
            </span>
            <h2 className="mt-4 text-balance font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              One review. Every platform.
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted">
              A customer taps your card or scans your QR code, lands on your Tap or Scan profile, and
              writes one honest review. Then they copy it once and open Google, Facebook, Yelp, Bing,
              Yahoo, Tripadvisor, or Trustpilot — without retyping a word.
            </p>
            <ol className="mt-5 grid gap-2.5 text-sm text-muted">
              {[
                "Tap an NFC card or scan a QR code.",
                "Write the review once on Tap or Scan.",
                "Publish it on your Tap or Scan profile.",
                "Copy it and post on any platform they choose.",
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-xl bg-surface px-3 py-2 text-[11px] leading-5 text-muted">
              Platforms require customers to post through their own accounts. Tap or Scan never
              pretends otherwise — we make the honest version effortless, and we never filter out
              unhappy customers.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/reviews" className={buttonClasses()}>
                Explore the review hub <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/register" className={buttonClasses({ variant: "outline" })}>
                Add your review links
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-background p-4 shadow-soft">
            <div className="rounded-2xl bg-[#07152f] p-4 text-white">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/55">Customer review</p>
                  <p className="mt-1 text-sm font-bold">“Fast, fair, and they cleaned up after.”</p>
                </div>
                <div className="flex gap-0.5 text-warning">
                  {Array.from({ length: 5 }).map((_, index) => <Star key={index} className="h-3 w-3 fill-current" />)}
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-2 text-[10px] text-white/70">
                <MessageSquareText className="h-3.5 w-3.5" /> Published on Tap or Scan · ready to copy
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { name: "Google", mark: "G" },
                { name: "Facebook", mark: "f" },
                { name: "Yelp", mark: "Y" },
                { name: "Bing", mark: "b" },
                { name: "Yahoo", mark: "y" },
                { name: "Tripadvisor", mark: "T" },
                { name: "Trustpilot", mark: "★" },
                { name: "Tap or Scan", mark: "TS" },
              ].map((platform) => (
                <div key={platform.name} className="flex items-center gap-2 rounded-xl border border-line bg-card p-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface font-display text-[10px] font-extrabold text-foreground">{platform.mark}</span>
                  <span className="text-[10px] font-bold text-foreground">{platform.name}</span>
                  <ArrowRight className="ml-auto h-3 w-3 text-muted" />
                </div>
              ))}
            </div>
            <p className="mt-3 text-center text-[10px] text-muted">One tap copies the review and opens the platform.</p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-card py-16 lg:py-20">
        <div className="container">
          <SectionHeading
            eyebrow="Browse by category"
            title="Whatever the job is, start here."
            description="From emergency repairs to the Saturday ritual. Explore categories built around what people actually need."
            action={
              <Link href="/categories" className={buttonClasses({ variant: "outline" })}>
                All categories <ChevronRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {featuredCategories.map(({ category, count }) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group flex items-center gap-3 rounded-2xl border border-line bg-background p-4 transition hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-soft"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand transition group-hover:bg-brand group-hover:text-white">
                  <CategoryIcon name={category.icon} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">{category.name}</p>
                  <p className="text-[11px] text-muted">{Number(count)} {Number(count) === 1 ? "business" : "businesses"}</p>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted/50 transition group-hover:translate-x-0.5 group-hover:text-brand" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-16 lg:py-20">
        <SectionHeading
          eyebrow="What makes it different?"
          title="Linktree, Yelp, Yext, and Popl — in one business platform."
          description="A link hub gets you shared. A directory gets you found. A review tool gets you trusted. Tap or Scan connects all three around one profile."
          className="max-w-3xl"
        />
        <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-card shadow-card">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-surface/60 text-[10px] uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-bold">Feature</th>
                <th className="px-4 py-3 text-center font-bold">Linktree</th>
                <th className="px-4 py-3 text-center font-bold">Yelp</th>
                <th className="px-4 py-3 text-center font-bold text-brand">Tap or Scan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[
                ["All business links", "Yes", "Limited", "Yes"],
                ["Business directory", "No", "Yes", "Yes"],
                ["NFC business cards", "Limited", "No", "Yes"],
                ["Customer reviews", "Limited", "Yes", "Yes"],
                ["AI business ranking", "No", "Limited", "Yes"],
                ["SEO business pages", "Yes", "Yes", "Yes"],
                ["Cross-platform listing audit", "No", "No", "Yes"],
                ["Business advertising", "Limited", "Yes", "Yes"],
                ["Digital contact card", "Yes", "Limited", "Yes"],
              ].map(([feature, linktree, yelp, taporscan]) => (
                <tr key={feature}>
                  <td className="px-4 py-3 font-semibold text-foreground">{feature}</td>
                  <td className="px-4 py-3 text-center text-muted">{linktree}</td>
                  <td className="px-4 py-3 text-center text-muted">{yelp}</td>
                  <td className="bg-brand-50/50 px-4 py-3 text-center font-bold text-brand">{taporscan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[10px] text-muted">Proposed feature comparison, not a live audit of competitor products.</p>
      </section>

      <section id="how-it-works" className="scroll-mt-24 border-y border-line bg-card py-16 lg:py-20">
        <div className="container">
        <SectionHeading
          eyebrow="How it works"
          title="Proof before the phone call."
          description="Tap or Scan is built around a simple idea: trust should be visible before you spend money."
          className="max-w-3xl"
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: Search,
              title: "Tell us what you need",
              body: "Search by category or describe the job. AI translates everyday language into a relevant local shortlist.",
            },
            {
              step: "02",
              icon: ScanLine,
              title: "Scan the proof",
              body: "See verification level, review history, response rate, and the TapScore breakdown — not just a star average.",
            },
            {
              step: "03",
              icon: Users,
              title: "Choose and support local",
              body: "Contact the business directly, leave a review after the work, and help the next neighbor decide.",
            },
          ].map((item) => (
            <div key={item.step} className="relative rounded-2xl border border-line bg-card p-6 shadow-card">
              <span className="absolute right-5 top-5 font-display text-4xl font-extrabold text-brand/10">{item.step}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand">
                <item.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
            </div>
          ))}
        </div>
        </div>
      </section>

      <section className="border-y border-line bg-card py-16 lg:py-20">
        <div className="container grid items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">TapScore</p>
            <h2 className="mt-3 max-w-lg text-balance font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              A visibility score that rewards good business.
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted">
              TapScore is a 100-point signal built from profile completeness, verification,
              review quality and recency, responsiveness, and reach. It is not a pay-to-win
              ranking. Every business starts with the same rules.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { icon: FileCheck2, title: "Profile + verification", body: "Complete information and documents reviewed by a human." },
                { icon: Star, title: "Review quality + recency", body: "Recent, detailed reviews carry more weight than old stars." },
                { icon: MessageSquareText, title: "Responsiveness", body: "Reply rate and median response time are visible to buyers." },
                { icon: TrendingUp, title: "Reach", body: "Directory and social links show where else the business shows up." },
              ].map((item) => (
                <div key={item.title} className="flex gap-3 rounded-xl border border-line bg-background p-3.5">
                  <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div>
                    <p className="text-xs font-bold text-foreground">{item.title}</p>
                    <p className="mt-0.5 text-[11px] leading-4 text-muted">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/ranking-policy" className={buttonClasses({ variant: "outline", className: "mt-6" })}>
              Read the ranking policy <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mx-auto w-full max-w-md rounded-3xl border border-line bg-background p-6 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted">Example profile</p>
                <p className="font-display text-lg font-bold text-foreground">Sunridge Solar</p>
              </div>
              <Badge tone="success"><ShieldCheck className="h-3 w-3" /> Full</Badge>
            </div>
            <div className="mt-6 flex items-center gap-6">
              <TapScoreRing score={92} size={124} />
              <div className="flex-1 space-y-3">
                {[
                  { label: "Profile", value: 92 },
                  { label: "Verification", value: 100 },
                  { label: "Reviews", value: 88 },
                  { label: "Responsiveness", value: 96 },
                  { label: "Reach", value: 80 },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="mb-1 flex items-center justify-between text-[10px] font-semibold">
                      <span className="text-muted">{row.label}</span>
                      <span className="text-foreground">{row.value}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${row.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6 rounded-xl bg-brand-50 p-3 text-[11px] leading-5 text-brand-700 dark:text-brand">
              “Full verification” means identity, license, and insurance were reviewed. It does not
              guarantee workmanship — always confirm scope and price in writing.
            </div>
          </div>
        </div>
      </section>

      <section className="container py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
            <div className="relative aspect-[4/3]">
              <Image
                src="/images/businesses/sunridge-solar.webp"
                alt="Sunridge Solar crew installing rooftop solar"
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute left-4 top-4 rounded-xl border border-line bg-card/95 px-3 py-2 shadow-soft backdrop-blur">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-success">
                <BadgeCheck className="h-4 w-4" /> Verified in 3 categories
              </p>
              <p className="mt-0.5 text-[10px] text-muted">Identity · License · Insurance</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Verification</p>
            <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              “Verified” should mean something.
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-muted">
              Businesses submit identity, license, insurance, and address evidence. A reviewer
              checks the documents, records the reference number, and sets an expiry date. The
              profile shows exactly what was verified — and what was not.
            </p>
            <ul className="mt-5 space-y-3">
              {[
                "Evidence is reviewed by a person, not an automated badge.",
                "Expired documents downgrade the verification level automatically.",
                "Buyers can report a profile that no longer matches reality.",
                "Reviews and verification are separate signals. Neither is for sale.",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-sm text-muted">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                    <Check className="h-3 w-3" />
                  </span>
                  {line}
                </li>
              ))}
            </ul>
            <Link href="/verification" className={buttonClasses({ className: "mt-6" })}>
              See how verification works <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-card py-16 lg:py-20">
        <div className="container">
          <SectionHeading
            eyebrow="Nearby"
            title="Start with your own ZIP code."
            description="Local means local. Browse a city page to see the businesses, categories, and reviews closest to you."
            action={
              <Link href="/cities" className={buttonClasses({ variant: "outline" })}>
                All cities <ChevronRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cities.slice(0, 8).map((city) => {
              return (
                <Link
                  key={city.id}
                  href={`/cities/${city.slug}`}
                  className="group relative overflow-hidden rounded-2xl border border-line bg-background p-5 transition hover:border-brand/25 hover:shadow-soft"
                >
                  <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-brand/5 transition group-hover:bg-brand/10" />
                  <MapPin className="h-5 w-5 text-brand" />
                  <p className="mt-3 font-display text-lg font-bold text-foreground">{city.name}</p>
                  <p className="text-xs text-muted">{city.state}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-brand">
                    Explore <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container py-16 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-line bg-card p-7 shadow-card sm:p-9">
            <Badge tone="warning"><QrCode className="h-3.5 w-3.5" /> Digital cards + scan tags</Badge>
            <h2 className="mt-4 text-balance font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              One tap. One scan. Your entire business.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
              Give customers one link that opens your website, social profiles, online store, booking
              page, reviews, and contact details. Order NFC cards, QR standees, apparel, and merch with
              your Tap or Scan profile built in.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/store" className={buttonClasses()}>
                Shop the store <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/dashboard/card" className={buttonClasses({ variant: "outline" })}>
                Create a digital card
              </Link>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { icon: MousePointerClick, label: "Tap to open" },
                { icon: QrCode, label: "Scan to review" },
                { icon: TrendingUp, label: "Track scans" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 rounded-xl bg-surface p-3 text-xs font-semibold text-muted">
                  <item.icon className="h-4 w-4 text-brand" /> {item.label}
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { src: "/images/products/product-nfc-card.webp", label: "NFC business card", price: "$19.99" },
              { src: "/images/products/product-tee.webp", label: "Tap or Scan tee", price: "$32" },
            ].map((product) => (
              <Link key={product.label} href="/store" className="group overflow-hidden rounded-2xl border border-line bg-card shadow-card">
                <div className="relative aspect-square bg-surface">
                  <Image src={product.src} alt={product.label} fill sizes="(min-width: 1024px) 20vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="p-3">
                  <p className="text-xs font-bold text-foreground">{product.label}</p>
                  <p className="text-[11px] text-muted">{product.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container pb-20">
        <div className="relative overflow-hidden rounded-[28px] bg-brand px-6 py-10 text-white shadow-lift sm:px-10 lg:px-14 lg:py-12">
          <div className="absolute inset-0 opacity-20 grid-lines" />
          <div className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <LogoMark className="h-8 w-8 bg-white/15 shadow-none" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">For business owners</span>
              </div>
              <h2 className="mt-4 text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                All your business links. One tap. One scan.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
                Create your free profile, add every link and review platform, invite your first
                reviews, and see your TapScore. Upgrade only when you want the AI visibility tools,
                digital card, and verification workflow.
              </p>
              <p className="mt-3 text-xs font-semibold text-white/60">Tap or Scan — Get discovered. Get reviewed. Get trusted.</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/register" className={buttonClasses({ className: "bg-white text-brand hover:bg-white/90" })}>
                Create your free business profile <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/pricing" className={buttonClasses({ variant: "outline", className: "border-white/25 bg-transparent text-white hover:bg-white/10" })}>
                Compare plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container pb-20">
        <div className="grid gap-4 rounded-2xl border border-line bg-card p-6 sm:grid-cols-3 sm:p-8">
          {[
            { icon: ShieldCheck, title: "Trust is the product", body: "Reviews, verification, and ranking rules are published and consistently applied." },
            { icon: CircleDollarSign, title: "Free to start", body: "A complete profile costs nothing. Paid plans add reach and tools, not a better reputation." },
            { icon: Compass, title: "Portable by design", body: "Built to run on your own VPS with Docker, MySQL, and standard open-source components." },
          ].map((item) => (
            <div key={item.title} className="flex gap-3">
              <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="text-sm font-bold text-foreground">{item.title}</p>
                <p className="mt-1 text-xs leading-5 text-muted">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
