import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  CircleDollarSign,
  Compass,
  FileCheck2,
  MapPin,
  MessageSquareText,
  MousePointerClick,
  QrCode,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  Users,
  Zap,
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
import { SITE_TAGLINE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Find trusted local businesses",
  description:
    "Tap or Scan is the local business directory and AI search engine built on verified profiles, real reviews, and a visibility score that rewards good business.",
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
              <ShieldCheck className="h-3.5 w-3.5" /> The trust layer for local business
            </Badge>
            <h1 className="mt-5 text-balance font-display text-[42px] font-extrabold leading-[1.03] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-[62px]">
              Find the local business your neighbors{" "}
              <span className="relative whitespace-nowrap text-brand">
                already trust.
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
              Verified profiles. Real reviews. AI search that understands the job, not just the
              keyword. Tap or Scan helps you choose with confidence — and helps good businesses get
              found.
            </p>

            <SearchBar
              categories={categories.map((item) => item.category)}
              cities={cities}
              className="mt-7"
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

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted">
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

          <div className="relative mx-auto w-full max-w-[540px] animate-fade-in lg:max-w-none">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-line bg-surface shadow-lift lg:aspect-[4/4.7]">
              <Image
                src="/images/hero-home.webp"
                alt="A local business owner welcoming customers at her shop"
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">On Tap or Scan</p>
                  <p className="mt-1 font-display text-xl font-bold">The people behind the storefront.</p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur">
                  <ScanLine className="h-5 w-5" />
                </span>
              </div>
            </div>

            <div className="absolute -left-3 top-6 w-[210px] rounded-2xl border border-line bg-card/95 p-3 shadow-lift backdrop-blur sm:-left-8 sm:top-10">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-success/10 text-success">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-foreground">Verified business</p>
                  <p className="text-[10px] text-muted">License + insurance checked</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-2 text-[10px] text-muted">
                <FileCheck2 className="h-3 w-3 text-success" /> 3 documents reviewed
              </div>
            </div>

            <div className="absolute -bottom-5 -right-2 w-[230px] rounded-2xl border border-line bg-card/95 p-3 shadow-lift backdrop-blur sm:-right-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-warning">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-[11px] font-bold text-foreground">4.9</span>
              </div>
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-muted">
                “They showed up when they said they would, explained the work, and left the place
                cleaner than they found it.”
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                <TapScoreRing score={92} size={32} label="Tap" />
                <span className="text-[10px] font-semibold text-success">Top-rated in Marin</span>
              </div>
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
              <Link href="/search?ai=1" className={buttonClasses({ className: "mt-6 bg-white text-[#07152f] hover:bg-white/90" })}>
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
                    I found 3 verified options in San Rafael and nearby.
                  </p>
                </div>
                <div className="mt-3 space-y-2">
                  {[
                    { name: "Tamalpais Roofing", meta: "Verified · 4.8 · 41 reviews", score: 94 },
                    { name: "Golden Gate HVAC", meta: "Verified · 4.7 · 33 reviews", score: 86 },
                    { name: "Bayview Auto", meta: "4.6 · 28 reviews", score: 78 },
                  ].map((row, index) => (
                    <div key={row.name} className="flex items-center gap-2 rounded-lg border border-line p-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface text-[10px] font-bold text-muted">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-foreground">{row.name}</p>
                        <p className="truncate text-[10px] text-muted">{row.meta}</p>
                      </div>
                      <span className="text-[10px] font-bold text-success">{row.score}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[10px] text-muted">Answers are generated from published profile data. Always confirm details with the business.</p>
              </div>
            </div>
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
              One tap. One scan. Your whole business card.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
              Give customers a digital card that opens your profile, review link, or booking page.
              Order NFC cards, QR standees, apparel, and merch with your Tap or Scan profile built in.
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
              { src: "/images/products/product-nfc-card.webp", label: "NFC business card", price: "$24" },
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
                Your next customer is already searching.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
                Claim a free profile, add your services and hours, invite your first reviews, and
                see your TapScore. Upgrade only when you want the AI tools, digital card, and
                verification workflow.
              </p>
              <p className="mt-3 text-xs font-semibold text-white/60">{SITE_TAGLINE}</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/register" className={buttonClasses({ className: "bg-white text-brand hover:bg-white/90" })}>
                Claim your free profile <ArrowRight className="h-4 w-4" />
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
