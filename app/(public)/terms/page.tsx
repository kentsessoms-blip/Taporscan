import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms of service",
  description: "The terms that govern use of TapOrScan, including reviews, business listings, subscriptions, and advertising.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms of service"
      intro="These terms govern your use of TapOrScan. By creating an account, claiming a business, or writing a review, you agree to them. Plain language, no hidden arbitration clauses."
      updated="December 2026"
      sections={[
        {
          title: "The service",
          body: (
            <p>TapOrScan is a business directory, review platform, and local search product. We publish business profiles, reviews, city and category pages, digital cards, and scan tags. We sell subscriptions and advertising; the physical review stand is available by inquiry. The service is provided as-is; we work hard to keep it available but do not promise uninterrupted access.</p>
          ),
        },
        {
          title: "Accounts",
          body: (
            <p>You must be at least 18 years old to create an account or claim a business. Provide accurate information and keep your password secure. You are responsible for activity under your account. We may suspend accounts that are used for spam, fraud, harassment, or attempts to manipulate reviews or rankings.</p>
          ),
        },
        {
          title: "Business listings",
          body: (
            <p>You may claim a business only if you are authorized to represent it. You grant us a non-exclusive license to display the profile content, photos, and links you provide. Do not upload content you do not own or have permission to use. We may edit formatting, but we do not change the substance of a profile without your consent.</p>
          ),
        },
        {
          title: "Reviews",
          body: (
            <p>Reviews must reflect a genuine experience. Do not post fake reviews, offer incentives for positive reviews, review your own business, or post content that is unlawful, threatening, harassing, defamatory, or invasive of privacy. You retain ownership of your review text and grant us a license to publish, display, and distribute it on the platform and in search results. We may remove reviews that violate our review policy.</p>
          ),
        },
        {
          title: "Subscriptions and advertising",
          body: (
            <p>Paid plans renew automatically until canceled. Cancel from the billing page or by contacting support; cancellation stops future renewals but does not refund the current period unless required by law. Ad campaigns run for the booked term and budget. We may reject or pause an ad that is misleading, unlawful, or inconsistent with our quality standards. Sponsored placement does not affect organic rank or ratings.</p>
          ),
        },
        {
          title: "Hardware and scan tags",
          body: (
            <p>Review stands, NFC cards, and QR tags are quoted by inquiry. A quote may change if specifications or quantities change, and an order may be declined for suspected fraud. Defective hardware may be returned within thirty days of delivery. NFC cards and QR tags are configured to a business profile at activation; they have no cash value and cannot be transferred to another business without our consent.</p>
          ),
        },
        {
          title: "Intellectual property",
          body: (
            <p>The TapOrScan name, logo, software, and design are our property. You may not copy, resell, or reverse engineer the service. You keep ownership of your content and grant us the license described above. If you believe content infringes your rights, contact <a href="mailto:legal@taporscan.app">legal@taporscan.app</a> with the URL and proof of ownership.</p>
          ),
        },
        {
          title: "Disclaimers and liability",
          body: (
            <p>We do not guarantee the quality, safety, or legality of any business listed. Verification confirms identity and insurance, not workmanship. To the maximum extent permitted by law, TapOrScan is not liable for indirect, incidental, or consequential damages, and our total liability is limited to the amount you paid us in the twelve months before the claim.</p>
          ),
        },
        {
          title: "Changes and governing law",
          body: (
            <p>We may update these terms and will post the effective date. Continued use after a material change means you accept the new terms. These terms are governed by the laws of California, United States, without regard to conflict-of-law rules. Disputes will be handled in the state or federal courts located in Marin County, California.</p>
          ),
        },
      ]}
    >
      <p className="mt-8 text-xs text-muted">Questions? <Link href="/contact" className="font-semibold text-brand hover:underline">Contact us</Link> or read the <Link href="/privacy" className="font-semibold text-brand hover:underline">privacy policy</Link>.</p>
    </LegalPage>
  );
}
