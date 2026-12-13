import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SupportForm } from "@/components/support-form";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Dispute a review or profile",
  description: "How businesses can dispute a review, report impersonation, or challenge a verification claim on Tap or Scan.",
  path: "/dispute",
});

export default function DisputePage() {
  return (
    <LegalPage
      eyebrow="Disputes"
      title="Challenge the record, not the reviewer."
      intro="If a review is fake, irrelevant, or contains private information, tell us. We review evidence, keep the listing live while we investigate unless there is a safety issue, and record the outcome."
      updated="December 2026"
      sections={[
        {
          title: "What we can act on",
          body: (
            <ul>
              <li><strong>Not a customer.</strong> The reviewer never bought from or visited the business, or reviewed the wrong location.</li>
              <li><strong>Fake or incentivized.</strong> The review was bought, traded, or written by an employee or competitor.</li>
              <li><strong>Private or defamatory content.</strong> The review exposes personal data, makes a criminal accusation without evidence, or contains threats.</li>
              <li><strong>Impersonation.</strong> Someone created a profile pretending to be your business.</li>
              <li><strong>False verification.</strong> A profile claims a license, insurance, or address it does not have.</li>
            </ul>
          ),
        },
        {
          title: "What we cannot act on",
          body: (
            <p>We do not remove a review because it is negative, because the customer was difficult, or because you disagree with their account. A factual negative review is part of the record. The right response is a professional owner reply that explains what happened and what you changed.</p>
          ),
        },
        {
          title: "What happens next",
          body: (
            <ol>
              <li>We acknowledge the dispute and create a moderation case.</li>
              <li>A moderator checks the review, the account, and any evidence you provide.</li>
              <li>We may ask the reviewer for proof of purchase or ask you for records that show the transaction did not happen.</li>
              <li>We publish a decision: keep, hide, or remove. Both sides can appeal once.</li>
              <li>The outcome and reasoning are written to the audit log.</li>
            </ol>
          ),
        },
        {
          title: "Response times",
          body: (
            <p>Most disputes receive a first response within two business days. Complex cases involving legal claims or multiple reviews can take longer. Urgent safety issues are escalated immediately.</p>
          ),
        },
      ]}
    >
      <div className="mt-10">
        <h2 className="font-display text-2xl font-extrabold text-foreground">Submit a dispute</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Be specific. Include the profile or review URL, dates, and any records that support your account. Do not upload private customer data that is not necessary to the case.</p>
        <div className="mt-5"><SupportForm mode="dispute" /></div>
      </div>
    </LegalPage>
  );
}
