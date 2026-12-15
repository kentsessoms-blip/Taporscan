import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "TapScore and ranking policy",
  description: "How TapOrScan calculates TapScore, how search ranking works, and why paid placement never changes ratings.",
  path: "/ranking-policy",
});

export default function RankingPolicyPage() {
  return (
    <LegalPage
      eyebrow="Ranking"
      title="A score you can explain, and a ranking you can inspect."
      intro="TapScore is a 0–100 visibility score built from five signals. It is designed to reward real reviews and complete profiles, not ad spend. Sponsored placements are always labeled and never alter organic rank."
      updated="December 2026"
      sections={[
        {
          title: "The five components",
          body: (
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>Component</th><th>Weight</th><th>What moves it</th></tr></thead>
                <tbody>
                  <tr><td><strong>Review quality</strong></td><td>35%</td><td>Average rating, volume, recency, and source diversity. A 5.0 with three reviews does not outrank a 4.7 with eighty.</td></tr>
                  <tr><td><strong>Profile completeness</strong></td><td>20%</td><td>Description, hours, services, photos, category, service area, and contact details.</td></tr>
                  <tr><td><strong>Verification</strong></td><td>20%</td><td>Email, business, and insurance checks. Expired evidence stops counting.</td></tr>
                  <tr><td><strong>Responsiveness</strong></td><td>15%</td><td>Share of reviews with an owner response and median response time.</td></tr>
                  <tr><td><strong>Freshness and engagement</strong></td><td>10%</td><td>Recent reviews, profile views, card taps, and review requests sent through TapOrScan.</td></tr>
                </tbody>
              </table>
            </div>
          ),
        },
        {
          title: "How the score is calculated",
          body: (
            <>
              <p>Each component is normalized to 0–100 and multiplied by its weight. The result is rounded to the nearest whole number. A brand-new profile with no reviews can still reach the high 40s by completing its profile and verifying its email; it cannot buy its way into the 90s.</p>
              <p>Review recency uses a twelve-month half-life. An old review still counts, but less than a recent one. Imported reviews count the same as first-party reviews, because the rating is the customer’s, not ours.</p>
            </>
          ),
        },
        {
          title: "How search ranking combines signals",
          body: (
            <p>Organic search ranks by a blend of text relevance, distance from the searched city, TapScore, verification, and review recency. A verified, responsive business with relevant services will usually outrank a closer but incomplete listing. Users can re-sort by rating, review count, or newest at any time.</p>
          ),
        },
        {
          title: "Sponsored placement",
          body: (
            <>
              <p>Sponsored slots are sold separately and appear in clearly labeled placements. They do not change the organic list, the star rating, the review order, or the TapScore. A sponsored listing that falls below a quality floor is not eligible to run.</p>
              <p>Every ad impression and click is logged. Advertisers see spend, impressions, clicks, and click-through rate in the dashboard. There is no “pay to remove a bad review” product.</p>
            </>
          ),
        },
        {
          title: "What we will never do",
          body: (
            <ul>
              <li>Sell a higher star rating or hide reviews because a business pays.</li>
              <li>Rank a business higher because it bought a subscription, advertising, or a digital card.</li>
              <li>Use a customer’s private contact details in a public ranking signal.</li>
              <li>Change the formula without publishing the change and its effective date.</li>
            </ul>
          ),
        },
        {
          title: "Formula history",
          body: (
            <p><strong>v1.0, December 2026.</strong> Initial five-component model. Weights: reviews 35, profile 20, verification 20, responsiveness 15, freshness 10. This is the model used on every profile today.</p>
          ),
        },
      ]}
    >
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/search" className="inline-flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-600">See it in search</Link>
        <Link href="/dashboard/tapscore" className="inline-flex h-11 items-center rounded-xl border border-line px-5 text-sm font-bold text-foreground hover:bg-surface">Improve your score</Link>
      </div>
    </LegalPage>
  );
}
