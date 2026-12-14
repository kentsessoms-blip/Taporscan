import type { Metadata } from "next";
import Link from "next/link";
import { Activity, BarChart3, Inbox, MailPlus, TriangleAlert } from "lucide-react";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, leads, monthlyReports, notifications, platformIntegrations, reviewInvitations } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { Badge, Card } from "@/components/ui/primitives";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Operations" };
export const dynamic = "force-dynamic";

export default async function AdminOperationsPage() {
  await requireAdmin();
  const [leadRows, invitationRows, reportRows, notificationRows, integrationRows, counts] = await Promise.all([
    db.select({ lead: leads, business: businesses }).from(leads).innerJoin(businesses, eq(leads.businessId, businesses.id)).orderBy(desc(leads.createdAt)).limit(8),
    db.select({ invitation: reviewInvitations, business: businesses }).from(reviewInvitations).innerJoin(businesses, eq(reviewInvitations.businessId, businesses.id)).orderBy(desc(reviewInvitations.createdAt)).limit(8),
    db.select({ report: monthlyReports, business: businesses }).from(monthlyReports).innerJoin(businesses, eq(monthlyReports.businessId, businesses.id)).orderBy(desc(monthlyReports.generatedAt)).limit(8),
    db.select({ notification: notifications, business: businesses }).from(notifications).leftJoin(businesses, eq(notifications.businessId, businesses.id)).orderBy(desc(notifications.createdAt)).limit(10),
    db.select({ integration: platformIntegrations, business: businesses }).from(platformIntegrations).innerJoin(businesses, eq(platformIntegrations.businessId, businesses.id)).orderBy(desc(platformIntegrations.updatedAt)).limit(10),
    Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(leads),
      db.select({ count: sql<number>`count(*)` }).from(reviewInvitations),
      db.select({ count: sql<number>`count(*)` }).from(monthlyReports),
      db.select({ count: sql<number>`count(*)` }).from(notifications).where(eq(notifications.status, "FAILED")),
      db.select({ count: sql<number>`count(*)` }).from(platformIntegrations).where(eq(platformIntegrations.status, "CONNECTED")),
    ]),
  ]);
  const [leadCount, invitationCount, reportCount, failedCount, integrationCount] = counts.map((rows) => Number(rows[0]?.count ?? 0));

  return (
    <div>
      <PageHeader eyebrow="Platform" title="Operations" description="The customer-facing work behind the directory: inquiries, review invitations, reports, platform links, and delivery health." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Leads" value={leadCount} hint="Customer inquiries" icon={<Inbox className="h-3.5 w-3.5" />} tone="brand" />
        <StatCard label="Invitations" value={invitationCount} hint="Review requests" icon={<MailPlus className="h-3.5 w-3.5" />} />
        <StatCard label="Reports" value={reportCount} hint="Monthly snapshots" icon={<BarChart3 className="h-3.5 w-3.5" />} tone="success" />
        <StatCard label="Linked platforms" value={integrationCount} hint="Manual or API" icon={<Activity className="h-3.5 w-3.5" />} />
        <StatCard label="Delivery failures" value={failedCount} hint="Needs provider setup" icon={<TriangleAlert className="h-3.5 w-3.5" />} tone={failedCount ? "warning" : "muted"} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Latest customer inquiries</h2><p className="mt-1 text-[11px] text-muted">Private messages from public business profiles.</p></div>
          <div className="divide-y divide-line">{leadRows.map(({ lead, business }) => <div key={lead.id} className="p-4"><div className="flex items-center justify-between gap-2"><p className="text-xs font-bold text-foreground">{lead.name} <span className="font-normal text-muted">→ {business.name}</span></p><Badge tone={lead.status === "NEW" ? "warning" : lead.status === "WON" ? "success" : "neutral"}>{lead.status}</Badge></div><p className="mt-1 line-clamp-2 text-[11px] text-muted">{lead.message}</p><p className="mt-1 text-[9px] text-muted">{timeAgo(lead.createdAt)}</p></div>)}{!leadRows.length ? <p className="p-6 text-center text-xs text-muted">No inquiries yet.</p> : null}</div>
        </Card>
        <Card className="overflow-hidden">
          <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Invitation delivery</h2><p className="mt-1 text-[11px] text-muted">Every review request and its real delivery status.</p></div>
          <div className="divide-y divide-line">{invitationRows.map(({ invitation, business }) => <div key={invitation.id} className="flex items-center justify-between gap-2 p-4"><div><p className="text-xs font-bold text-foreground">{invitation.customerName} <span className="font-normal text-muted">→ {business.name}</span></p><p className="mt-0.5 text-[10px] text-muted">{invitation.channel} · {timeAgo(invitation.createdAt)}{invitation.lastError ? ` · ${invitation.lastError}` : ""}</p></div><Badge tone={invitation.status === "COMPLETED" ? "success" : invitation.status === "FAILED" ? "danger" : "neutral"}>{invitation.status}</Badge></div>)}{!invitationRows.length ? <p className="p-6 text-center text-xs text-muted">No invitations yet.</p> : null}</div>
        </Card>
        <Card className="overflow-hidden">
          <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Linked review platforms</h2><p className="mt-1 text-[11px] text-muted">Manual listing links and authorized API connections.</p></div>
          <div className="divide-y divide-line">{integrationRows.map(({ integration, business }) => <div key={integration.id} className="flex items-center justify-between gap-2 p-4"><div><p className="text-xs font-bold text-foreground">{integration.platform} <span className="font-normal text-muted">→ {business.name}</span></p><p className="mt-0.5 truncate text-[10px] text-muted">{integration.accountName ?? integration.accountUrl ?? "—"}</p></div><Badge tone={integration.status === "CONNECTED" ? "success" : integration.status === "ERROR" ? "danger" : "neutral"}>{integration.scopes?.includes("manual") ? "Manual" : integration.status}</Badge></div>)}{!integrationRows.length ? <p className="p-6 text-center text-xs text-muted">No platforms linked yet.</p> : null}</div>
        </Card>
        <Card className="overflow-hidden">
          <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Notification health</h2><p className="mt-1 text-[11px] text-muted">The last 10 delivery attempts across email and SMS.</p></div>
          <div className="divide-y divide-line">{notificationRows.map(({ notification, business }) => <div key={notification.id} className="flex items-center justify-between gap-2 p-4"><div className="min-w-0"><p className="text-xs font-bold text-foreground">{notification.kind.replace("_", " ")} <span className="font-normal text-muted">{business?.name ? `→ ${business.name}` : ""}</span></p><p className="mt-0.5 truncate text-[10px] text-muted">{notification.channel} · {notification.recipient} · {timeAgo(notification.createdAt)}{notification.error ? ` · ${notification.error}` : ""}</p></div><Badge tone={notification.status === "SENT" ? "success" : notification.status === "FAILED" ? "danger" : "neutral"}>{notification.status}</Badge></div>)}{!notificationRows.length ? <p className="p-6 text-center text-xs text-muted">No delivery attempts yet.</p> : null}</div>
        </Card>
      </div>

      <Card className="mt-5 p-5">
        <h2 className="font-display text-base font-extrabold text-foreground">Monthly report queue</h2>
        <p className="mt-1 text-[11px] text-muted">Generated snapshots. Delivery requires RESEND_API_KEY and EMAIL_FROM.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{reportRows.map(({ report, business }) => <div key={report.id} className="rounded-xl border border-line bg-surface/60 p-3"><p className="text-xs font-bold text-foreground">{business.name}</p><p className="mt-0.5 text-[10px] text-muted">{report.period} · {report.status} · {timeAgo(report.generatedAt)}</p><p className="mt-1 line-clamp-2 text-[10px] leading-4 text-muted">{report.summary}</p></div>)}{!reportRows.length ? <p className="text-xs text-muted">No reports generated yet.</p> : null}</div>
      </Card>
    </div>
  );
}
