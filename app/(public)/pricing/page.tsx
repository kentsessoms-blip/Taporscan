import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Minus, ShieldCheck, Sparkles, Star, Zap } from "lucide-react";
import { Badge, buttonClasses, Card, SectionHeading } from "@/components/ui/primitives";
import { PLANS, type PlanKey } from "@/lib/constants";
import { buildMetadata, faqJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Plans and pricing for local businesses",
  description:
    "Start with a free Tap or Scan business profile for all your links and reviews. Upgrade for AI review replies, digital cards, QR and NFC tags, cross-platform reputation analytics, and advertising tools.",
  path: "/pricing",
});

const comparison = [
  { feature: "Personalized business page", free: true, pro: true, business: true },
  { feature: "All business links hub", free: true, pro: true, business: true },
  { feature: "Review headquarters + platform links", free: true, pro: true, business: true },
  { feature: "Customer reviews + owner replies", free: "3 / month", pro: "Unlimited", business: "Unlimited" },
  { feature: "Cross-platform reputation dashboard", free: "Summary", pro: "Standard", business: "Full + analytics" },
  { feature: "TapScore + ranking signals", free: "Basic", pro: "Full breakdown", business: "Full + history" },
  { feature: "Verification application", free: true, pro: true, business: "Priority review" },
  { feature: "AI reply + promotion tools", free: false, pro: true, business: true },
  { feature: "Digital business card", free: false, pro: true, business: true },
  { feature: "QR + NFC tags", free: "1 QR", pro: "5 tags", business: "Custom kit" },
  { feature: "Advertising campaigns", free: false, pro: false, business: true },
  { feature: "Team members", free: "1", pro: "3", business: "Unlimited" },
  { feature: "Advanced visibility report", free: false, pro: false, business: true },
];

const faqs = [
  {
    question: "Is the free profile really free?",
    answer:
      "Yes. A complete business profile, all your links, the review headquarters, review collection, owner replies, and a basic TapScore cost nothing. Paid plans add tools and reach; they do not buy a better rating or a guaranteed ranking.",
  },
  {
    question: "Does paying improve my TapScore?",
    answer:
      "No. TapScore is calculated from profile completeness, verification, review quality and recency, responsiveness, and reach. Plan level is not a scoring input. Sponsored placements are labeled separately.",
  },
  {
    question: "How does billing work?",
    answer:
      "Subscriptions are monthly and handled by Stripe when Stripe keys are configured. The app also includes a mock checkout for local demos. You can change or cancel a plan from the billing page in your dashboard.",
  },
  {
    question: "What does verification include?",
    answer:
      "Businesses can submit identity, address, license, and insurance evidence. A reviewer checks the document, records the reference number and expiry date, and assigns a verification level. Expired documents downgrade the level.",
  },
  {
    question: "Can I use my own domain and VPS?",
    answer:
      "Yes. Tap or Scan is built with Next.js, MySQL, Drizzle, and standard Docker. The included Docker Compose stack runs the app, database, uploads volume, and optional Caddy reverse proxy on your own VPS.",
  },
];

export default function PricingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }} />
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="container relative py-14 text-center lg:py-20">
          <Badge tone="brand" className="normal-case tracking-normal"><Sparkles className="h-3.5 w-3.5" /> Free to start. Paid when it pays off.</Badge>
          <h1 className="mx-auto mt-5 max-w-3xl text-balance font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            One business. All your links. All your reviews.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-7 text-muted">
            Create your profile, connect every link and review platform, and see your TapScore for free. Upgrade for the AI tools, digital card, scan tags, and reputation analytics that help good work get found.
          </p>
          <p className="mt-3 text-xs font-semibold text-muted">No setup fee · Cancel anytime · Stripe-secured checkout when configured</p>
        </div>
      </section>

      <section className="container -mt-2 py-12 lg:py-16">
        <div className="grid gap-5 lg:grid-cols-3">
          {(Object.keys(PLANS) as PlanKey[]).map((key) => {
            const plan = PLANS[key];
            const highlighted = key === "PRO";
            return (
              <div
                key={key}
                className={cn(
                  "relative flex flex-col rounded-3xl border bg-card p-6 shadow-card",
                  highlighted ? "border-brand/40 ring-4 ring-brand/10" : "border-line",
                )}
              >
                {highlighted ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">Most popular</span>
                ) : null}
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-foreground">{plan.name}</h2>
                    <p className="mt-1 text-xs leading-5 text-muted">{plan.description}</p>
                  </div>
                  {key === "FREE" ? <Zap className="h-5 w-5 text-muted" /> : key === "PRO" ? <Sparkles className="h-5 w-5 text-brand" /> : <Star className="h-5 w-5 text-warning" />}
                </div>
                <div className="mt-5 flex items-end gap-1">
                  <span className="font-display text-4xl font-extrabold tracking-tight text-foreground">${plan.price}</span>
                  <span className="pb-1 text-xs text-muted">/ month</span>
                </div>
                <p className="mt-1 text-[11px] text-muted">{key === "FREE" ? "No card required" : "Billed monthly · cancel anytime"}</p>
                <Link
                  href={key === "FREE" ? "/register" : `/register?plan=${key}`}
                  className={buttonClasses({ variant: highlighted ? "primary" : "outline", className: "mt-5 w-full" })}
                >
                  {plan.cta} <ArrowRight className="h-4 w-4" />
                </Link>
                <ul className="mt-6 space-y-2.5 border-t border-line pt-5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-muted">
                      <Check className={cn("mt-0.5 h-4 w-4 shrink-0", highlighted ? "text-brand" : "text-success")} />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="mt-5 text-center text-[11px] text-muted">
          Plan features are enforced in the app. Advertising budgets are separate from subscriptions and are always labeled as sponsored.
        </p>
      </section>

      <section className="border-y border-line bg-card py-14">
        <div className="container">
          <SectionHeading
            eyebrow="Compare"
            title="What changes with a paid plan"
            description="The trust layer stays the same on every plan. Paid tools save time and extend reach; they do not change review scores or organic ranking."
          />
          <div className="mt-7 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface">
                  <th className="px-5 py-3 font-semibold text-foreground">Feature</th>
                  <th className="px-5 py-3 text-center font-semibold text-foreground">Free</th>
                  <th className="px-5 py-3 text-center font-semibold text-brand">Business Pro</th>
                  <th className="px-5 py-3 text-center font-semibold text-foreground">AI suite</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.feature} className="border-b border-line last:border-0">
                    <td className="px-5 py-3 text-muted">{row.feature}</td>
                    {[row.free, row.pro, row.business].map((value, index) => (
                      <td key={index} className="px-5 py-3 text-center">
                        {value === true ? (
                          <Check className="mx-auto h-4 w-4 text-success" />
                        ) : value === false ? (
                          <Minus className="mx-auto h-4 w-4 text-muted/40" />
                        ) : (
                          <span className="text-xs font-semibold text-foreground">{value}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="container py-14">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Questions</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">Before you upgrade</h2>
            <p className="mt-3 text-sm leading-6 text-muted">If something is not clear, ask before you pay. The dashboard includes a billing page where you can change or cancel a plan.</p>
            <Card className="mt-5 p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                <div>
                  <p className="text-sm font-bold text-foreground">The trust promise</p>
                  <p className="mt-1 text-xs leading-5 text-muted">Paid placement is labeled. Reviews cannot be bought. Verification is based on evidence. Ranking rules are public.</p>
                </div>
              </div>
            </Card>
          </div>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <details key={faq.question} className="group rounded-2xl border border-line bg-card p-5 shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-foreground">
                  {faq.question}
                  <span className="text-xl text-muted transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-6 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
