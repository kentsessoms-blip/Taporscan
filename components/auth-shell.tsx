import Link from "next/link";
import { Check, Quote, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Logo } from "@/components/logo";
import { SITE_TAGLINE } from "@/lib/constants";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  eyebrow,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="container py-8 lg:py-14">
      <div className="grid overflow-hidden rounded-[28px] border border-line bg-card shadow-lift lg:grid-cols-[1fr_0.9fr]">
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <Logo className="mb-8 lg:hidden" />
          {eyebrow ? <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{eyebrow}</p> : null}
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer ? <div className="mt-6 text-sm text-muted">{footer}</div> : null}
        </div>

        <div className="relative hidden overflow-hidden bg-[#07152f] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 opacity-[0.14] grid-lines" />
          <div className="absolute -right-20 top-20 h-64 w-64 rounded-full bg-brand/40 blur-3xl" />
          <div className="relative">
            <Logo href="/" className="[&_span:last-child]:text-white" />
            <p className="mt-10 max-w-sm font-display text-3xl font-extrabold leading-tight tracking-tight">
              The trust layer for the businesses that make a place feel local.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/65">{SITE_TAGLINE}</p>
          </div>
          <div className="relative space-y-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
              <Quote className="h-5 w-5 text-[#8ab6ff]" />
              <p className="mt-2 text-sm leading-6 text-white/80">
                “They showed up when they said they would, explained the work, and left the place cleaner than they found it.”
              </p>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex text-warning">
                  {Array.from({ length: 5 }).map((_, index) => <Star key={index} className="h-3.5 w-3.5 fill-current" />)}
                </div>
                <span className="text-[10px] text-white/55">Verified customer review</span>
              </div>
            </div>
            <ul className="space-y-2 text-xs text-white/70">
              {["Verified profiles with evidence on file", "Reviews from real customers, labeled by source", "A ranking score that is not for sale"].map((line) => (
                <li key={line} className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#6ee7b7]" /> {line}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="font-semibold text-brand hover:underline">{children}</Link>;
}
