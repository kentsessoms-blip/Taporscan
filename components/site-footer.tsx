import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Logo } from "@/components/logo";
import { FOOTER_LINKS, SITE_TAGLINE } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-card">
      <div className="container py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-6 text-muted">
              The local business directory built for trust. Find a business, scan the proof, and
              support the people who show up for your neighborhood.
            </p>
            <p className="mt-4 font-display text-sm font-bold text-foreground">{SITE_TAGLINE}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-success" /> Verified profiles
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">
                <Sparkles className="h-3.5 w-3.5 text-brand" /> AI-guided search
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">
                <Zap className="h-3.5 w-3.5 text-warning" /> TapScore
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">Discover</h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.discover.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted transition hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">For business</h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.business.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted transition hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">Trust & safety</h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.trust.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted transition hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/contact" className="inline-flex items-center gap-1 text-sm text-muted transition hover:text-foreground">
                  Contact <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Tap or Scan. Built for local businesses and the people who choose them.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/how-reviews-work" className="hover:text-foreground">Review policy</Link>
            <Link href="/ranking-policy" className="hover:text-foreground">Ranking policy</Link>
            <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
