import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, DollarSign, MessageSquare, ShieldCheck, ShoppingBag, Users } from "lucide-react";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { reviewReports } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getAdminBusinesses, getAdminStats, getPendingVerifications } from "@/lib/queries";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { Badge, Card } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await requireAdmin();
  const [stats, pending, businesses, openReportsRow] = await Promise.all([
    getAdminStats(),
    getPendingVerifications(),
    getAdminBusinesses(),
    db.select({ count: sql<number>`count(*)` }).from(reviewReports).where(eq(reviewReports.status, "OPEN")),
  ]);
  const openReports = Number(openReportsRow[0]?.count ?? 0);
  return (
    <div>
      <PageHeader eyebrow="Platform" title="Overview" description="Moderation queues, platform health, and the latest listings in one view." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Businesses" value={stats.businesses} hint={`${businesses.filter((row) => row.business.status === "ACTIVE").length} active`} icon={<Building2 className="h-3.5 w-3.5" />} />
        <StatCard label="Users" value={stats.users} hint="Owners and customers" icon={<Users className="h-3.5 w-3.5" />} tone="muted" />
        <StatCard label="Paid revenue" value={formatCurrency(stats.revenueCents)} hint="Subscriptions, ads, merch" icon={<DollarSign className="h-3.5 w-3.5" />} tone="success" />
        <StatCard label="Orders" value={stats.orders} hint="All time" icon={<ShoppingBag className="h-3.5 w-3.5" />} tone="warning" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-warning/10 text-warning"><ShieldCheck className="h-4 w-4" /></span><span className="font-display text-2xl font-extrabold text-foreground">{stats.pendingVerifications}</span></div>
          <p className="mt-3 text-sm font-bold text-foreground">Verification queue</p>
          <p className="mt-1 text-[11px] leading-5 text-muted">License, insurance, and address documents waiting for review.</p>
          <Link href="/admin/verifications" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand">Review queue <ArrowRight className="h-3 w-3" /></Link>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-danger/10 text-danger"><MessageSquare className="h-4 w-4" /></span><span className="font-display text-2xl font-extrabold text-foreground">{openReports}</span></div>
          <p className="mt-3 text-sm font-bold text-foreground">Open review reports</p>
          <p className="mt-1 text-[11px] leading-5 text-muted">Reported reviews and business disputes that need a decision.</p>
          <Link href="/admin/reviews" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand">Open moderation <ArrowRight className="h-3 w-3" /></Link>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand"><BadgeCheck className="h-4 w-4" /></span><span className="font-display text-2xl font-extrabold text-foreground">{businesses.filter((row) => row.business.verified).length}</span></div>
          <p className="mt-3 text-sm font-bold text-foreground">Verified businesses</p>
          <p className="mt-1 text-[11px] leading-5 text-muted">Listings with at least one approved verification record.</p>
          <Link href="/admin/businesses" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand">Manage listings <ArrowRight className="h-3 w-3" /></Link>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Newest businesses</h2><Link href="/admin/businesses" className="text-[11px] font-bold text-brand">View all</Link></div>
          <div className="divide-y divide-line">
            {stats.recentBusinesses.map((row) => (
              <div key={row.business.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0"><p className="truncate text-xs font-bold text-foreground">{row.business.name}</p><p className="text-[10px] text-muted">{row.category.name} · {row.city.name} · {formatDate(row.business.createdAt)}</p></div>
                <div className="flex shrink-0 items-center gap-2"><span className="text-[10px] font-bold text-muted">TapScore {row.business.tapScore}</span><Badge tone={row.business.status === "ACTIVE" ? "success" : row.business.status === "SUSPENDED" ? "danger" : "warning"}>{row.business.status}</Badge></div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Oldest verification requests</h2><Link href="/admin/verifications" className="text-[11px] font-bold text-brand">Queue</Link></div>
          <div className="divide-y divide-line">
            {pending.slice(0, 5).map((row) => (
              <div key={row.record.id} className="flex items-center justify-between gap-2 p-4">
                <div><p className="text-xs font-bold text-foreground">{row.business.name}</p><p className="text-[10px] text-muted">{row.record.type} · {formatDate(row.record.createdAt)}</p></div>
                <Link href="/admin/verifications" className="text-[10px] font-bold text-brand">Review</Link>
              </div>
            ))}
            {pending.length === 0 ? <p className="p-6 text-center text-xs text-muted">Queue is clear.</p> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
