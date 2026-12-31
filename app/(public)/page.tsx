import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  BatteryFull,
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
  Signal,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  Users,
  Wifi,
  XCircle,
  Youtube,
} from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { BusinessCard } from "@/components/business-card";
import { CategoryIcon, LogoMark } from "@/components/logo";
import { PlatformMark } from "@/components/platform-mark";
import { StarRating, TapScoreRing } from "@/components/ratings";
import { SearchBar } from "@/components/search-bar";
import { buttonClasses, Badge, EmptyState, SectionHeading } from "@/components/ui/primitives";
import {
  getCategoriesWithCounts,
  getCitiesWithCounts,
  getFeaturedBusinesses,
  getPublicStats,
} from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { cityRegionLabel, isUnitedStates } from "@/lib/location";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "All your business reviews. One powerful platform.",
  description:
    "TapOrScan brings every business review, listing, link, and customer conversation into one powerful platform. Get found, get reviewed, and get more customers.",
  path: "/",
});

export default async function HomePage() {
  const [featured, categories, cityRows, stats] = await Promise.all([
    getFeaturedBusinesses(6),
    getCategoriesWithCounts(),
    getCitiesWithCounts(),
    getPublicStats(),
  ]);
  const cities = cityRows.map((row) => row.city);
  const marinCities = cityRows.filter(({ city }) => city.countryCode === "US" && city.stateCode === "CA" && city.featured)
    .sort((a, b) => Number(b.count) - Number(a.count)).map((row) => row.city);
  const homepageCities = [...marinCities, ...cities.filter((city) => !city.featured)];

  const featuredCategories = categories.slice(0, 8);
  const popular = ["Solar installers", "Dentists", "Coffee shops", "HVAC repair", "Auto repair"];

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="absolute inset-0 grid-lines opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="container relative grid items-center gap-8 py-9 sm:gap-12 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="max-w-2xl animate-fade-up">
            <Badge tone="brand" className="normal-case tracking-normal">
              <Sparkles className="h-3.5 w-3.5" /> AI search + review headquarters
            </Badge>
            <h1 className="mt-4 text-balance font-display text-[38px] font-extrabold leading-[1.04] tracking-[-0.045em] text-foreground sm:mt-5 sm:text-5xl lg:text-[62px]">
              All your business reviews.{" "}
              <span className="relative inline-block text-brand">
                One powerful platform.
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
            <p className="mt-4 max-w-xl text-pretty text-[15.5px] leading-[1.7] text-muted sm:mt-6 sm:text-[17px] sm:leading-7">
              Bring every review, listing, link, and customer conversation together. TapOrScan helps
              local businesses get found, get reviewed, and get chosen — without juggling ten tabs.
            </p>
            <p className="mt-2 text-[13px] font-bold text-foreground sm:text-sm">
              Get found. Get reviewed. Get customers.
            </p>

            <div className="mt-5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand">
              <Sparkles className="h-3.5 w-3.5" /> AI business search — reviews, services, and local businesses
            </div>
            <SearchBar
              categories={categories.map((item) => item.category)}
              cities={homepageCities}
              className="mt-2"
            />

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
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

            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/register" className={buttonClasses({ size: "lg" })}>
                Create your free business profile <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#how-it-works" className={buttonClasses({ variant: "outline", size: "lg" })}>
                See how it works
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted">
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

          <div className="relative mx-auto w-full max-w-[348px] animate-fade-in lg:max-w-[382px]">
            <div className="absolute -inset-10 rounded-full bg-brand/10 blur-3xl" />
            <div className="absolute -left-5 top-16 h-24 w-24 rounded-full bg-[#FF1A1A]/10 blur-2xl" />
            <div className="relative rounded-[50px] bg-gradient-to-b from-slate-500 via-slate-950 to-slate-700 p-[2px] shadow-[0_55px_110px_-35px_rgba(2,6,23,0.72)]">
              <div className="rounded-[48px] bg-slate-950 p-[7px]">
                <div className="relative overflow-hidden rounded-[41px] bg-white">
                  <div className="relative flex h-9 items-center justify-between bg-[#07152f] px-5 pt-1 text-white">
                    <span className="text-[9px] font-semibold">9:41</span>
                    <span className="absolute left-1/2 top-1.5 h-[19px] w-[76px] -translate-x-1/2 rounded-full bg-black shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" />
                    <span className="flex items-center gap-1 text-white/80">
                      <Signal className="h-3 w-3" />
                      <Wifi className="h-3 w-3" />
                      <BatteryFull className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="relative overflow-hidden bg-[#07152f] px-4 pb-4 pt-2 text-white">
                    <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-[#0B5CFF]/35 blur-3xl" />
                    <div className="relative flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.16em] text-white/60">
                        <LogoMark className="h-5 w-5 rounded-md bg-white/15 shadow-none" />
                        TapOrScan
                      </span>
                      <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.12em] text-white/75">NFC + QR</span>
                    </div>
                    <div className="relative mt-4 flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-display text-[11px] font-extrabold shadow-inner">SS</span>
                      <div>
                        <p className="font-display text-[14px] font-extrabold tracking-tight">Sunridge Solar</p>
                        <p className="mt-0.5 flex items-center gap-1 text-[8px] text-white/55"><BadgeCheck className="h-3 w-3 text-[#6ee7b7]" /> Verified · San Rafael, CA</p>
                      </div>
                    </div>
                    <div className="relative mt-3 flex items-center gap-2 text-[8px] text-white/60">
                      <span className="flex items-center gap-1"><Star className="h-2.5 w-2.5 fill-[#FBBF24] text-[#FBBF24]" /> 4.9 · 58 reviews</span>
                      <span className="h-0.5 w-0.5 rounded-full bg-white/30" />
                      <span>Solar & Energy</span>
                      <span className="ml-auto rounded-full border border-white/15 bg-white/10 px-1.5 py-0.5 text-[7px] font-bold text-white/80">TapScore 94</span>
                    </div>
                  </div>

                  <div className="space-y-2 bg-[#F6F8FC] p-3">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.22)]">
                      <div className="flex items-center justify-between px-0.5 pb-2">
                        <p className="text-[7px] font-bold uppercase tracking-[0.16em] text-slate-400">All your business links</p>
                        <span className="text-[7px] font-bold text-[#0B5CFF]">14 connected</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {["Google", "Yelp", "Facebook", "Instagram", "TikTok", "LinkedIn"].map((platform) => (
                          <span key={platform} className="flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-1.5 py-1.5 shadow-[0_1px_1px_rgba(15,23,42,0.02)]">
                            <PlatformMark platform={platform} size="xs" />
                            <span className="text-[8px] font-semibold text-slate-700">{platform}</span>
                            <ArrowUpRight className="ml-auto h-2.5 w-2.5 text-slate-300" />
                          </span>
                        ))}
                      </div>
                      <div className="mt-1.5 flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1.5">
                        <span className="text-[7px] font-semibold text-slate-500">Website · Store · Book online</span>
                        <span className="text-[7px] font-bold text-[#0B5CFF]">+8 more</span>
                      </div>
                    </div>

                    <div className="relative overflow-hidden rounded-2xl bg-[#07152f] p-3 text-white shadow-[0_14px_30px_-18px_rgba(7,21,47,0.8)]">
                      <div className="absolute -right-8 -top-10 h-24 w-24 rounded-full bg-[#0B5CFF]/40 blur-2xl" />
                      <div className="relative flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[7px] font-bold uppercase tracking-[0.16em] text-white/45">Review headquarters</p>
                          <p className="mt-0.5 text-[10px] font-bold">One review. Every platform.</p>
                        </div>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FBBF24]/15 text-[#FBBF24]"><Star className="h-3 w-3 fill-current" /></span>
                      </div>
                      <div className="relative mt-2 flex gap-1">
                        {["Google", "Yelp", "Facebook", "Instagram", "Bing", "Yahoo"].map((platform) => (
                          <PlatformMark key={platform} platform={platform} size="xs" className="h-4 w-4 rounded-[5px] border-white/15 text-[6px]" />
                        ))}
                      </div>
                      <div className="relative mt-2.5 flex items-center justify-center gap-1 rounded-lg bg-white py-1.5 text-[8px] font-bold text-[#07152f] shadow-sm">
                        <MessageSquareText className="h-2.5 w-2.5" /> Leave a review
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -right-2 hidden w-[158px] rounded-2xl border border-white/70 bg-white/95 p-3 shadow-[0_22px_50px_-22px_rgba(2,6,23,0.5)] backdrop-blur sm:block">
              <div className="flex items-center gap-2">
                <TapScoreRing score={94} size={40} label="Tap" />
                <div>
                  <p className="text-[7px] font-bold uppercase tracking-[0.14em] text-slate-400">TapScore</p>
                  <p className="font-display text-sm font-extrabold leading-none text-slate-900">94<span className="ml-0.5 text-[8px] font-semibold text-slate-400">/100</span></p>
                </div>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[94%] rounded-full bg-gradient-to-r from-[#0B5CFF] to-[#4F9BFF]" />
              </div>
              <p className="mt-1.5 text-[7px] leading-3 text-slate-500">Reviews, verification, and response signals — not guesses.</p>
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

      <section id="review-stand" className="relative scroll-mt-24 overflow-hidden border-y border-line bg-[#061A4A] py-14 text-white lg:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(29,112,255,0.42),transparent_38%),radial-gradient(circle_at_82%_72%,rgba(0,184,255,0.16),transparent_42%)]" />
        <div className="container relative grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
          <div className="relative mx-auto w-full max-w-[430px]">
            <div className="absolute -inset-5 rounded-[2rem] bg-brand/25 blur-3xl" />
            <div className="relative overflow-hidden rounded-[1.6rem] border border-white/15 bg-white/5 p-2 shadow-[0_30px_90px_rgba(0,0,0,0.45)] backdrop-blur">
              <Image src="/images/products/taporscan-review-stand.webp" alt="TapOrScan illuminated acrylic NFC and QR review stand with Google, Yelp, Facebook, Tripadvisor, Trustpilot, BBB, YellowPages, Angi, and Foursquare" width={1199} height={1312} priority={false} className="h-auto w-full rounded-[1.2rem] object-cover" />
            </div>
            <div className="absolute -bottom-4 -right-3 rounded-xl border border-white/20 bg-[#0B255F]/95 px-3 py-2 shadow-xl backdrop-blur sm:-right-6">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-200">New counter kit</p>
              <p className="mt-0.5 text-xs font-extrabold">Tap, scan, or open the link.</p>
            </div>
          </div>
          <div>
            <Badge className="border-white/20 bg-white/10 text-white normal-case tracking-normal"><Nfc className="h-3.5 w-3.5" /> The physical front door</Badge>
            <h2 className="mt-4 max-w-xl text-balance font-display text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl lg:text-[44px] lg:leading-[1.06]">
              Put the whole review hub on your counter.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100/85">
              An illuminated acrylic stand, a tap-with-your-phone NFC target, and a dynamic QR code. Customers choose Google, Yelp, Facebook, Tripadvisor, Trustpilot, BBB, YellowPages, Angi, or Foursquare — then leave a review in their own words. You can change the destination from your dashboard without reprinting the stand.
            </p>
            <div className="mt-5 grid max-w-xl grid-cols-2 gap-2 sm:grid-cols-3">
              {[
                { title: "Tap", body: "NFC opens your Review HQ." },
                { title: "Scan", body: "The QR code does the same." },
                { title: "Review", body: "One customer. Every platform." },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-white/10 bg-white/[0.06] p-3">
                  <p className="text-xs font-extrabold text-white">{item.title}</p>
                  <p className="mt-1 text-[10px] leading-4 text-blue-100/70">{item.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {["Google", "Yelp", "Facebook", "Tripadvisor", "Trustpilot", "BBB", "YellowPages", "Angi", "Foursquare"].map((platform) => <span key={platform} className="rounded-full border border-white/15 bg-white p-1.5 shadow-sm"><PlatformMark platform={platform} size="lg" surface="white" /></span>)}
              <span className="text-[10px] font-semibold text-blue-200/70">+ many more</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/contact" className={buttonClasses({ className: "bg-white text-[#061A4A] hover:bg-blue-50" })}>Ask about the review stand <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/how-reviews-work" className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/25 px-4 text-sm font-bold text-white transition hover:bg-white/10">See how the hub works</Link>
            </div>
            <p className="mt-3 text-[10px] text-blue-200/60">$79 · Includes dynamic QR and NFC activation. Contact us for availability and Business Pro setup.</p>
          </div>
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
                Describe the job in plain language. TapOrScan AI reads the intent, filters by city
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
              A customer taps your card or scans your QR code, lands on your TapOrScan profile, and
              writes one honest review. Then they copy it once and open Google, Facebook, Yelp, Bing,
              Yahoo, Tripadvisor, or Trustpilot — without retyping a word.
            </p>
            <ol className="mt-5 grid gap-2.5 text-sm text-muted">
              {[
                "Tap an NFC card or scan a QR code.",
                "Write the review once on TapOrScan.",
                "Publish it on your TapOrScan profile.",
                "Copy it and post on any platform they choose.",
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-xl bg-surface px-3 py-2 text-[11px] leading-5 text-muted">
              Platforms require customers to post through their own accounts. TapOrScan never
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
                <MessageSquareText className="h-3.5 w-3.5" /> Published on TapOrScan · ready to copy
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
                { name: "TapOrScan", mark: "TS" },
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
          description="A link hub gets you shared. A directory gets you found. A review tool gets you trusted. TapOrScan connects all three around one profile."
          className="max-w-3xl"
        />
        <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-card shadow-card">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-surface/60 text-[10px] uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-bold">Feature</th>
                <th className="px-4 py-3 text-center font-bold">Linktree</th>
                <th className="px-4 py-3 text-center font-bold">Yelp</th>
                <th className="px-4 py-3 text-center font-bold text-brand">TapOrScan</th>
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
          description="TapOrScan is built around a simple idea: trust should be visible before you spend money."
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
            eyebrow="Nationwide. Worldwide."
            title="From Marin to the world."
            description={`Explore ${stats.cities.toLocaleString()} discovery cities across the United States and around the world. Search by city, state or country.`}
            action={
              <Link href="/cities" className={buttonClasses({ variant: "outline" })}>
                All cities <ChevronRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[...homepageCities.slice(0, 6), ...["JP", "FR"].map((countryCode) => cities.find((city) => city.countryCode === countryCode)).filter((city): city is NonNullable<typeof city> => Boolean(city))].map((city) => {
              return (
                <Link
                  key={city.id}
                  href={`/cities/${city.slug}`}
                  className="group relative overflow-hidden rounded-2xl border border-line bg-background p-5 transition hover:border-brand/25 hover:shadow-soft"
                >
                  <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-brand/5 transition group-hover:bg-brand/10" />
                  <MapPin className="h-5 w-5 text-brand" />
                  <p className="mt-3 font-display text-lg font-bold text-foreground">{city.name}</p>
                  <p className="text-xs text-muted">{cityRegionLabel(city)}</p>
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
        <div className="rounded-3xl border border-line bg-card p-7 shadow-card sm:p-9">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <Badge tone="warning"><QrCode className="h-3.5 w-3.5" /> Digital cards + scan tags</Badge>
              <h2 className="mt-4 text-balance font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                One tap. One scan. Your entire business.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
                Give customers one link that opens your website, social profiles, booking page, reviews,
                and contact details. Create a digital card, generate a QR code, and update every
                destination from your dashboard without reprinting.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/dashboard/card" className={buttonClasses()}>
                  Create a digital card
                </Link>
                <Link href="/how-reviews-work" className={buttonClasses({ variant: "outline" })}>
                  See how the hub works
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: MousePointerClick, title: "Tap to open", body: "NFC-ready cards and tags" },
                { icon: QrCode, title: "Scan to review", body: "Dynamic QR destinations" },
                { icon: Nfc, title: "Change anytime", body: "No reprinting required" },
                { icon: TrendingUp, title: "Track every scan", body: "See what customers use" },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl bg-surface p-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand"><item.icon className="h-4 w-4" /></span>
                  <p className="mt-3 text-xs font-bold text-foreground">{item.title}</p>
                  <p className="mt-1 text-[10px] leading-4 text-muted">{item.body}</p>
                </div>
              ))}
            </div>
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
              <p className="mt-3 text-xs font-semibold text-white/60">TapOrScan — Get discovered. Get reviewed. Get trusted.</p>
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
