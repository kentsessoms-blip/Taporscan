import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Business verification",
  description: "What the Tap or Scan verified badge means, which documents we review, and how long verification lasts.",
  path: "/verification",
});

export default function VerificationPage() {
  return (
    <LegalPage
      eyebrow="Verification"
      title="A badge should mean something specific."
      intro="Verification confirms that a real operator controls a real business at a real address. It is not an endorsement, a quality score, or a guarantee of future work. Here is exactly what we check."
      updated="December 2026"
      sections={[
        {
          title: "The three verification levels",
          body: (
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr><th>Level</th><th>What we confirm</th><th>Typical evidence</th></tr>
                </thead>
                <tbody>
                  <tr><td><strong>Email verified</strong></td><td>The account owner controls a working email address.</td><td>Verification link sent to the account email.</td></tr>
                  <tr><td><strong>Business verified</strong></td><td>The person controls the business and can prove the legal entity and location.</td><td>Business license, utility bill, lease, or a domain email plus a government registry record.</td></tr>
                  <tr><td><strong>Insured pro</strong></td><td>The business carries active liability insurance for the work it advertises.</td><td>Certificate of insurance naming the business, with an expiry date we can track.</td></tr>
                </tbody>
              </table>
            </div>
          ),
        },
        {
          title: "How the review works",
          body: (
            <>
              <p>An owner uploads evidence from the dashboard. A moderator checks that the business name, address, and legal entity match the profile. We may ask for a second document if the first is expired, cropped, or does not show the business name.</p>
              <p>We do not publish the documents. We publish the badge, the verification date, and the expiry date. The uploaded files stay in private storage and are visible only to the owner and authorized moderators.</p>
            </>
          ),
        },
        {
          title: "Expiry and re-verification",
          body: (
            <p>Insurance-backed verification expires when the certificate expires. We send a reminder before the expiry date and remove the badge automatically if a replacement is not uploaded. Business license verification is rechecked annually or when the business changes its legal name, address, or category.</p>
          ),
        },
        {
          title: "What the badge does not mean",
          body: (
            <>
              <p>A verified badge does not mean the business is the best in its category, that its prices are fair, or that every job will go well. It also does not mean Tap or Scan has inspected the work. Reviews and the TapScore are separate signals.</p>
              <p>Verification is never for sale. Paid plans include verification review as a convenience, but the evidence standard is the same for free and paid listings.</p>
            </>
          ),
        },
        {
          title: "Report a false claim",
          body: (
            <p>If a profile claims verification it does not have, or uses another company’s documents, report it through the dispute page. We suspend the badge while we investigate and permanently remove it if the claim is false.</p>
          ),
        },
      ]}
    >
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/dashboard/verification" className="inline-flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-600">Verify a business</Link>
        <Link href="/dispute" className="inline-flex h-11 items-center rounded-xl border border-line px-5 text-sm font-bold text-foreground hover:bg-surface">Report a false claim</Link>
      </div>
    </LegalPage>
  );
}
