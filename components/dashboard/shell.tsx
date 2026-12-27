"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  ContactRound,
  CreditCard,
  ExternalLink,
  Gauge,
  Inbox,
  LayoutDashboard,
  MailPlus,
  LogOut,
  Megaphone,
  Menu,
  Plus,
  Settings,
  Swords,
  Tag,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-provider";
import { buttonClasses } from "@/components/ui/primitives";
import { cn, initials } from "@/lib/utils";

export type ShellBusiness = {
  id: string;
  name: string;
  slug: string;
  status: string;
  tapScore: number;
  plan: string;
};

const NAV = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/profile", label: "Profile", icon: Building2 },
      { href: "/dashboard/reviews", label: "Reviews", icon: Star },
      { href: "/dashboard/invitations", label: "Invitations", icon: MailPlus },
      { href: "/dashboard/leads", label: "Lead inbox", icon: Inbox },
      { href: "/dashboard/claims", label: "Ownership claims", icon: ShieldCheck },
      { href: "/dashboard/verification", label: "Verification", icon: ShieldCheck },
      { href: "/dashboard/tapscore", label: "TapScore", icon: Gauge },
    ],
  },
  {
    label: "Growth",
    items: [
      { href: "/dashboard/ai-tools", label: "AI tools", icon: Sparkles },
      { href: "/dashboard/visibility", label: "Visibility history", icon: ScanLine },
      { href: "/dashboard/competitors", label: "Competitors", icon: Swords },
      { href: "/dashboard/card", label: "Digital card", icon: ContactRound },
      { href: "/dashboard/tags", label: "QR & NFC", icon: QrCode },
      { href: "/dashboard/locations", label: "Locations", icon: Building2 },
      { href: "/dashboard/promotions", label: "Promotions", icon: Tag },
      { href: "/dashboard/ads", label: "Advertising", icon: Megaphone },
      { href: "/dashboard/reports", label: "Monthly reports", icon: BarChart3 },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/dashboard/team", label: "Team access", icon: ShieldCheck },
      { href: "/dashboard/settings", label: "Integrations", icon: Settings },
      { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
    ],
  },
];

function Switcher({ businesses }: { businesses: ShellBusiness[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = params.get("business") ?? businesses[0]?.id ?? "";
  if (businesses.length === 0) return null;
  return (
    <div className="relative">
      <ArrowLeftRight className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
      <select
        aria-label="Switch business"
        value={current}
        onChange={(event) => {
          const next = new URLSearchParams(params.toString());
          next.set("business", event.target.value);
          router.push(`${pathname}?${next.toString()}`);
        }}
        className="h-10 w-full appearance-none rounded-xl border border-line bg-background pl-9 pr-8 text-xs font-bold text-foreground outline-none focus:border-brand/50"
      >
        {businesses.map((business) => (
          <option key={business.id} value={business.id}>{business.name}</option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-muted" viewBox="0 0 12 12" fill="none"><path d="m2 4 4 4 4-4" stroke="currentColor" strokeWidth="1.5" /></svg>
    </div>
  );
}

export function DashboardShell({
  user,
  businesses,
  children,
}: {
  user: { name: string; email: string; role: string; memberId: string };
  businesses: ShellBusiness[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const activeBusiness = businesses.find((business) => business.id === params.get("business")) ?? businesses[0];
  const businessQuery = activeBusiness ? `?business=${activeBusiness.id}` : "";

  function withBusiness(href: string) {
    return href === "/dashboard" && activeBusiness ? `/dashboard?business=${activeBusiness.id}` : `${href}${businessQuery}`;
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-line px-5">
        <Logo />
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-muted hover:bg-surface lg:hidden" aria-label="Close menu"><X className="h-4 w-4" /></button>
      </div>

      <div className="space-y-2 border-b border-line px-4 py-4">
        <p className="px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Business workspace</p>
        <Suspense fallback={<div className="h-10 rounded-xl bg-surface" />}>
          <Switcher businesses={businesses} />
        </Suspense>
        {activeBusiness ? (
          <div className="flex items-center justify-between px-1 text-[10px] font-semibold text-muted">
            <span className={cn("inline-flex items-center gap-1", activeBusiness.status === "ACTIVE" ? "text-success" : "text-warning")}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" /> {activeBusiness.status.toLowerCase()}
            </span>
            <span>TapScore {activeBusiness.tapScore}</span>
          </div>
        ) : (
          <Link href="/dashboard/new" className="flex items-center gap-1 px-1 text-[11px] font-bold text-brand"><Plus className="h-3 w-3" /> Add your first business</Link>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {NAV.map((group) => (
          <div key={group.label}>
            <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted/70">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={withBusiness(item.href)}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition",
                      active ? "bg-brand-50 text-brand dark:bg-brand/10" : "text-muted hover:bg-surface hover:text-foreground",
                    )}
                  >
                    <item.icon className="h-4 w-4" /> {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
        {user.role === "ADMIN" ? (
          <div>
            <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted/70">Platform</p>
            <Link href="/admin" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-muted hover:bg-surface hover:text-foreground"><ShieldCheck className="h-4 w-4" /> Admin console</Link>
          </div>
        ) : null}
      </nav>

      <div className="border-t border-line p-3">
        {activeBusiness ? (
          <Link href={`/business/${activeBusiness.slug}`} target="_blank" className="mb-2 flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-surface hover:text-foreground">
            View public profile <ExternalLink className="h-3 w-3" />
          </Link>
        ) : null}
        <div className="flex items-center gap-2.5 rounded-xl bg-surface p-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-[11px] font-bold text-white">{initials(user.name)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-foreground">{user.name}</p>
            <p className="truncate text-[10px] text-muted">{user.email}</p>
            <p className="break-all text-[10px] text-muted" title={user.memberId}>Member ID: {user.memberId}</p>
          </div>
          <button type="button" onClick={logout} aria-label="Sign out" className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-danger"><LogOut className="h-3.5 w-3.5" /></button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-card lg:block">{sidebar}</aside>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] border-r border-line bg-card shadow-lift">{sidebar}</aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-background/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-2 text-muted hover:bg-surface lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
            <Link href="/dashboard" className="hidden text-xs font-bold text-muted hover:text-foreground sm:inline">Dashboard</Link>
            <span className="hidden text-muted/40 sm:inline">/</span>
            <span className="truncate text-xs font-bold text-foreground">{NAV.flatMap((group) => group.items).find((item) => item.href !== "/dashboard" && pathname.startsWith(item.href))?.label ?? "Overview"}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Link href="/" className="hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-muted hover:bg-surface hover:text-foreground sm:inline-flex"><ExternalLink className="h-3 w-3" /> Back to site</Link>
            <ThemeToggle />
            <Link href="/dashboard/new" className={buttonClasses({ size: "sm", className: "h-8 px-2.5 text-[11px]" })}><Plus className="h-3 w-3" /> <span className="hidden sm:inline">Add business</span></Link>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
