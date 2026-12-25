"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Building2,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  Tags,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-provider";
import { cn, initials } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/businesses", label: "Businesses", icon: Building2 },
  { href: "/admin/verifications", label: "Verifications", icon: ShieldCheck },
  { href: "/admin/claims", label: "Ownership claims", icon: ShieldCheck },
  { href: "/admin/reviews", label: "Reviews & reports", icon: MessageSquare },
  { href: "/admin/operations", label: "Operations", icon: Activity },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/taxonomy", label: "Categories & cities", icon: Tags },
  { href: "/admin/ads", label: "Advertising", icon: Megaphone },
  { href: "/admin/orders", label: "Orders & payments", icon: CreditCard },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ user, children }: { user: { name: string; email: string }; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-line px-5">
        <div className="flex items-center gap-2"><Logo /><span className="rounded-md bg-foreground px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-background">Admin</span></div>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-muted hover:bg-surface lg:hidden" aria-label="Close menu"><X className="h-4 w-4" /></button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {NAV.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={cn("flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition", active ? "bg-foreground text-background" : "text-muted hover:bg-surface hover:text-foreground")}>
              <item.icon className="h-4 w-4" /> {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-line p-3">
        <Link href="/dashboard" className="mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-surface hover:text-foreground"><ExternalLink className="h-3.5 w-3.5" /> Owner dashboard</Link>
        <div className="flex items-center gap-2.5 rounded-xl bg-surface p-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-[11px] font-bold text-background">{initials(user.name)}</span>
          <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-foreground">{user.name}</p><p className="truncate text-[10px] text-muted">{user.email}</p></div>
          <button type="button" onClick={logout} aria-label="Sign out" className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-danger"><LogOut className="h-3.5 w-3.5" /></button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-card lg:block">{nav}</aside>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] border-r border-line bg-card shadow-lift">{nav}</aside>
        </div>
      ) : null}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-background/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-2 text-muted hover:bg-surface lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
            <span className="text-xs font-bold text-muted">Platform admin</span>
            <span className="text-muted/40">/</span>
            <span className="text-xs font-bold text-foreground">{NAV.find((item) => item.href !== "/admin" && pathname.startsWith(item.href))?.label ?? "Overview"}</span>
          </div>
          <div className="flex items-center gap-1.5"><Link href="/" className="hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-muted hover:bg-surface hover:text-foreground sm:inline-flex"><ExternalLink className="h-3 w-3" /> Back to site</Link><ThemeToggle /></div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
