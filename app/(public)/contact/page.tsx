import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Handshake, LifeBuoy, ShieldCheck } from "lucide-react";
import { LegalPage } from "@/components/legal-page";
import { SupportForm } from "@/components/support-form";
import { Card } from "@/components/ui/primitives";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact Tap or Scan",
  description: "Contact the Tap or Scan team for support, verification, billing, advertising, or partnerships.",
  path: "/contact",
});

const channels = [
  { icon: LifeBuoy, title: "Product support", email: "hello@taporscan.app", copy: "Account access, reviews, cards, tags, and orders." },
  { icon: ShieldCheck, title: "Trust and safety", email: "trust@taporscan.app", copy: "Fake reviews, impersonation, and verification concerns." },
  { icon: Building2, title: "Billing", email: "billing@taporscan.app", copy: "Subscriptions, invoices, refunds, and ad billing." },
  { icon: Handshake, title: "Partnerships", email: "partners@taporscan.app", copy: "Chambers, trade groups, franchises, and integrations." },
];

export default function ContactPage() {
  return (
    <LegalPage
      eyebrow="Contact"
      title="Talk to a person who can actually fix it."
      intro="Tap or Scan is a small, product-led team. Support is handled by people who work on the product, not a script. Pick the channel that fits, or send the form and we will route it."
      updated="December 2026"
      sections={[
        {
          title: "Before you write",
          body: (
            <p>Include your account email, the business name, and a link to the page you are asking about. For billing, include the last four digits of the card or the Stripe invoice number. For review disputes, use the <Link href="/dispute" className="font-semibold text-brand hover:underline">dispute form</Link> so the moderation record is created correctly.</p>
          ),
        },
      ]}
    >
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {channels.map((channel) => (
          <Card key={channel.email} className="p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand"><channel.icon className="h-4 w-4" /></span>
            <p className="mt-3 text-sm font-bold text-foreground">{channel.title}</p>
            <a href={`mailto:${channel.email}`} className="text-xs font-semibold text-brand hover:underline">{channel.email}</a>
            <p className="mt-1 text-[11px] leading-5 text-muted">{channel.copy}</p>
          </Card>
        ))}
      </div>

      <div className="mt-10">
        <h2 className="font-display text-2xl font-extrabold text-foreground">Send a message</h2>
        <p className="mt-2 text-sm leading-6 text-muted">We reply to the email you provide. Typical response time is one to two business days.</p>
        <div className="mt-5"><SupportForm mode="contact" /></div>
      </div>

      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 text-sm leading-6 text-muted">
        <p className="font-bold text-foreground">Mailing address</p>
        <p className="mt-1">Tap or Scan<br />PO Box 4412<br />San Rafael, CA 94901<br />United States</p>
      </div>
    </LegalPage>
  );
}
