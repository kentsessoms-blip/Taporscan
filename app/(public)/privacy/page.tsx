import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy policy",
  description: "What data TapOrScan collects, why we collect it, how long we keep it, and the choices you have.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Privacy policy"
      intro="This policy explains what TapOrScan collects when you use the directory, claim a business, write a review, buy a card or tag, or run an ad. It applies to taporscan.app and the self-hosted versions of the product."
      updated="December 2026"
      sections={[
        {
          title: "Information we collect",
          body: (
            <>
              <p><strong>Account data.</strong> Name, email address, password hash, role, and the businesses you belong to. Passwords are hashed with bcrypt and never stored in plain text.</p>
              <p><strong>Business data.</strong> Profile details, hours, services, photos, contact information, social and directory links, license and insurance records, and verification status. Business contact details are public by design; verification documents are not.</p>
              <p><strong>Review data.</strong> Star rating, review text, optional photos, service date, source, helpful votes, reports, and owner responses. Reviews are public and may be indexed by search engines.</p>
              <p><strong>Contact exchange and inquiries.</strong> If you choose to submit your contact details, we store the name, contact method, optional message and consent in the private inbox of the business you selected. Authorized workspace members can follow up about that exchange and export consented contacts. Contact exchange is not a requirement for a review or permission for unrelated marketing.</p>
              <p><strong>Order and payment data.</strong> Cart contents, shipping address, order status, and Stripe payment identifiers. Card numbers never touch our servers; Stripe processes them.</p>
              <p><strong>Usage data.</strong> Pages viewed, search queries, business views, scan tag taps, card views, ad impressions, and clicks. We use this to operate the product, prevent abuse, and report aggregate performance to businesses.</p>
            </>
          ),
        },
        {
          title: "Cookies and sessions",
          body: (
            <p>We use a single first-party session cookie, <code>tos_session</code>, to keep you signed in. It is HttpOnly and expires after seven days. We use a theme preference in local storage. The product does not include third-party advertising trackers. If you connect a third-party directory or analytics service, that service’s own policy applies.</p>
          ),
        },
        {
          title: "How we use information",
          body: (
            <ul>
              <li>Operate the directory, authenticate accounts, and publish profiles and reviews.</li>
              <li>Calculate TapScore and rank search results.</li>
              <li>Process orders, subscriptions, and advertising through Stripe.</li>
              <li>Send transactional email such as verification, receipts, and review notifications.</li>
              <li>Detect fraud, spam, fake reviews, and abuse.</li>
              <li>Improve the product using aggregated, de-identified usage data.</li>
            </ul>
          ),
        },
        {
          title: "Sharing",
          body: (
            <p>We share data with service providers that help us run the product, including Stripe for payments, an email provider for transactional messages, and an object storage or CDN provider for images. We do not sell personal data. We disclose data when required by law or to protect the safety of users. Business profile data and published reviews are public.</p>
          ),
        },
        {
          title: "Retention",
          body: (
            <p>Account data is kept while the account is active. Reviews and owner responses stay published unless removed through moderation. Verification documents are kept for the life of the verification plus two years for audit purposes, then deleted. Order and payment records are kept for seven years to meet tax and accounting requirements. Usage events are aggregated after twenty-four months.</p>
          ),
        },
        {
          title: "Your choices",
          body: (
            <p>You can edit your account and business profile from the dashboard, delete your reviews, and request account deletion by emailing <a href="mailto:privacy@taporscan.app">privacy@taporscan.app</a>. If you are in California or the EEA, you may have additional rights to access, correct, delete, or port your data, or to object to certain processing. We honor verified requests within the time required by law.</p>
          ),
        },
        {
          title: "Security",
          body: (
            <p>We use HTTPS, hashed passwords, signed sessions, rate limiting, least-privilege database access, and audit logging for administrative actions. No system is perfectly secure. If we become aware of a breach affecting personal data, we will notify affected users and regulators as required.</p>
          ),
        },
        {
          title: "Contact",
          body: (
            <p>Questions about this policy can go to <a href="mailto:privacy@taporscan.app">privacy@taporscan.app</a> or the <Link href="/contact" className="font-semibold text-brand hover:underline">contact page</Link>. This policy is part of our <Link href="/terms" className="font-semibold text-brand hover:underline">terms of service</Link>.</p>
          ),
        },
      ]}
    />
  );
}
