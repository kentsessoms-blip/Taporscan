import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "How reviews work",
  description: "How Tap or Scan collects, labels, moderates, and publishes customer reviews, and how businesses can respond.",
  path: "/how-reviews-work",
});

export default function HowReviewsWorkPage() {
  return (
    <LegalPage
      eyebrow="Review standards"
      title="Real reviews. Clear labels. No pay-to-play."
      intro="Reviews are the strongest signal in local search, and the easiest to fake. Tap or Scan publishes reviews with their source, keeps a moderation trail, and never lets a subscription change a rating."
      updated="December 2026"
      sections={[
        {
          title: "Where reviews come from",
          body: (
            <>
              <p>Tap or Scan accepts first-party reviews written on a business profile and imported reviews from connected public sources such as Google, Yelp, Facebook, and Bing. Each review carries a source label so customers can see where it originated.</p>
              <p>Imported reviews keep their original publication date and star rating. We do not rewrite, translate, or “improve” the text. If a source later removes a review, the next sync marks it as removed instead of silently deleting the record.</p>
            </>
          ),
        },
        {
          title: "What we publish",
          body: (
            <>
              <p>We publish reviews that describe a real experience with the business. Reviews should focus on the service, product, staff, price, or outcome. Helpful detail matters more than length.</p>
              <ul>
                <li>One review per customer per business per project or visit.</li>
                <li>Star rating, text, optional photos, and an optional service date.</li>
                <li>A source label and a “verified customer” label when the reviewer proved a transaction.</li>
                <li>Owner responses, shown directly below the review with a timestamp.</li>
              </ul>
            </>
          ),
        },
        {
          title: "What we remove",
          body: (
            <>
              <p>We remove or hide reviews that contain threats, harassment, hate speech, personal data about private individuals, spam links, promotional content, or content that is not about a genuine customer experience. We also remove reviews written by the business owner, employees, or competitors about their own or a rival business.</p>
              <p>Removal is not the same as disagreement. A negative review that is factual and relevant stays online, even if the business disputes it. Businesses can reply publicly and submit a dispute with evidence.</p>
            </>
          ),
        },
        {
          title: "Moderation and appeals",
          body: (
            <>
              <p>Every report creates a moderation record with a reason, the reviewer and business involved, and the decision. Reviewers and businesses can appeal a decision once. The reviewer is notified when a review is removed; the business is notified when a disputed review is restored.</p>
              <p>Moderators do not edit review text. They publish, hide, or mark a review as removed, and the audit log records who made the change and why.</p>
            </>
          ),
        },
        {
          title: "Owner responses",
          body: (
            <p>Business owners can respond once per review. Responses are public, signed by the business, and cannot be deleted after publication without a moderation record. We expect responses to be professional and specific. A response that harasses a reviewer or reveals private information is removed.</p>
          ),
        },
        {
          title: "Incentives and conflicts",
          body: (
            <p>Businesses may ask customers for reviews, but may not offer a discount, prize, or refund in exchange for a positive rating. We label reviews collected through a Tap or Scan review request as “invited.” Invited reviews are weighted the same as organic reviews. Paid plans never change review order or star ratings.</p>
          ),
        },
      ]}
    >
      <div className="mt-10 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg font-extrabold text-foreground">See something that does not belong?</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Use the report link on any review, or read the dispute process for business-side claims.</p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-bold">
          <Link href="/dispute" className="text-brand hover:underline">Business dispute process</Link>
          <Link href="/ranking-policy" className="text-brand hover:underline">How ranking works</Link>
        </div>
      </div>
    </LegalPage>
  );
}
