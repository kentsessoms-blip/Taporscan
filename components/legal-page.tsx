import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/primitives";

export type LegalSection = {
  title: string;
  body: ReactNode;
};

export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
  children?: ReactNode;
}) {
  return (
    <div className="bg-background">
      <div className="border-b border-line bg-surface">
        <div className="container py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{intro}</p>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-muted">Last updated {updated}</p>
        </div>
      </div>

      <div className="container grid gap-10 py-12 lg:grid-cols-[1fr_300px] lg:py-16">
        <article className="min-w-0">
          <div className="space-y-10">
            {sections.map((section, index) => (
              <section key={section.title} id={`section-${index + 1}`} className="scroll-mt-24">
                <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">{section.title}</h2>
                <div className="prose-tos mt-3 text-sm leading-7 text-muted">{section.body}</div>
              </section>
            ))}
          </div>
          {children}
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand"><ShieldCheck className="h-4 w-4" /></span>
            <p className="mt-3 text-sm font-bold text-foreground">Trust is a product feature</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">Every policy here maps to something visible on a profile: a badge, a review label, a score breakdown, or an audit trail.</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm font-bold text-foreground">Need a human?</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">Send the business name, profile URL, and a short description of the issue.</p>
            <a href="mailto:trust@taporscan.app" className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"><Mail className="h-3.5 w-3.5" /> trust@taporscan.app</a>
          </Card>
          <Card className="p-5">
            <p className="text-sm font-bold text-foreground">Related policies</p>
            <div className="mt-2 space-y-2 text-xs font-semibold text-muted">
              {[
                ["How reviews work", "/how-reviews-work"],
                ["Verification", "/verification"],
                ["TapScore ranking", "/ranking-policy"],
                ["Disputes", "/dispute"],
                ["Privacy", "/privacy"],
                ["Terms", "/terms"],
              ].map(([label, href]) => (
                <Link key={href} href={href} className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-surface hover:text-brand">
                  {label} <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
