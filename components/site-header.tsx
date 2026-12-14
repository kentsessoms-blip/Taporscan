"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-provider";
import { buttonClasses } from "@/components/ui/primitives";
import { NAV_LINKS } from "@/lib/constants";
import { cn, initials } from "@/lib/utils";

export type HeaderUser = {
  name: string;
  email: string;
  role: "USER" | "ADMIN";
} | null;

export function HeaderClient({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    setLoggingOut(false);
    router.push("/");
    router.refresh();
  }

  const dashboardHref = user?.role === "ADMIN" ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-background/90 backdrop-blur-xl">
      <div className="container flex h-[60px] items-center gap-3 sm:h-[68px]">
        <Logo />

        <nav className="ml-5 hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition",
                  link.href === "/scan"
                    ? cn(
                        "inline-flex items-center gap-1 font-semibold text-brand hover:bg-brand-50 hover:text-brand-700 dark:hover:text-brand",
                        active && "bg-brand-50 text-brand-700 dark:text-brand",
                      )
                    : active
                      ? "bg-surface text-foreground"
                      : "text-muted hover:bg-surface hover:text-foreground",
                )}
              >
                {link.href === "/scan" ? <Sparkles className="h-3.5 w-3.5" /> : null}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search businesses"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-muted transition hover:bg-surface hover:text-foreground lg:hidden"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>
          <ThemeToggle className="hidden sm:inline-flex" />

          {user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-2 pr-2.5 text-sm font-semibold text-foreground shadow-sm transition hover:shadow-soft"
                aria-expanded={accountOpen}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand text-[10px] font-bold text-white">
                  {initials(user.name)}
                </span>
                <span className="max-w-[110px] truncate">{user.name.split(" ")[0]}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>
              {accountOpen ? (
                <div className="absolute right-0 top-12 w-60 overflow-hidden rounded-2xl border border-line bg-card p-2 shadow-lift animate-fade-up">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                  <div className="my-1 h-px bg-line" />
                  <Link
                    href={dashboardHref}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-surface hover:text-foreground"
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  {user.role === "ADMIN" ? (
                    <Link
                      href="/admin"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-surface hover:text-foreground"
                    >
                      <ShieldCheck className="h-4 w-4" /> Admin
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={logout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-muted transition hover:bg-surface hover:text-foreground"
                  >
                    <LogOut className="h-4 w-4" /> {loggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <Link href="/login" className={buttonClasses({ variant: "ghost", size: "sm", className: "hidden sm:inline-flex" })}>
                Log in
              </Link>
              <Link href="/register" className={buttonClasses({ size: "sm", className: "hidden sm:inline-flex" })}>
                <Plus className="h-4 w-4" /> Add your business
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-card text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-line bg-card lg:hidden">
          <nav className="container flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-surface",
                  link.href === "/scan" ? "flex items-center gap-2 text-brand" : "text-foreground",
                )}
              >
                {link.href === "/scan" ? <Sparkles className="h-4 w-4" /> : null}
                {link.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-line" />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              {user ? (
                <>
                  <Link href={dashboardHref} className={buttonClasses({ variant: "outline", className: "flex-1" })}>
                    Dashboard
                  </Link>
                  <button type="button" onClick={logout} className={buttonClasses({ variant: "ghost" })}>
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className={buttonClasses({ variant: "outline", className: "flex-1" })}>
                    Log in
                  </Link>
                  <Link href="/register" className={buttonClasses({ className: "flex-1" })}>
                    Add business
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
