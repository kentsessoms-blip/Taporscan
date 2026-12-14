import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, CalendarDays, Mail } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { monthlyReports } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { ReportsPanel, type ReportRow } from "@/components/dashboard/reports-panel";
import { buttonClasses, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Monthly reports" };
export const dynamic = "force-dynamic";

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/reports");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) {
    return <PageHeader eyebrow="Monthly reports" title="Create a business listing first" description="Reports are generated from a business's live activity." actions={<Link href="/dashboard/new" className={buttonClasses()}>Add a business <ArrowRight className="h-4 w-4" /></Link>} />;
  }
  const rows = await db.select().from(monthlyReports).where(eq(monthlyReports.businessId, business.id)).orderBy(desc(monthlyReports.period));
  const data: ReportRow[] = rows.map((row) => ({
    id: row.id,
    period: row.period,
    metrics: row.metrics,
    summary: row.summary,
    status: row.status,
    generatedAt: row.generatedAt.toISOString(),
    sentAt: row.sentAt?.toISOString() ?? null,
  }));
  const sent = rows.filter((row) => row.status === "SENT").length;
  const latest = rows[0];

  return (
    <div>
      <PageHeader
        eyebrow="Monthly reports"
        title="A clear monthly picture of your reputation."
        description="Reviews, replies, profile views, review-link clicks, QR/NFC scans, leads, and TapScore are compiled into one report you can email to yourself or your team."
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Reports generated" value={rows.length} hint="Newest first" icon={<BarChart3 className="h-3.5 w-3.5" />} tone="brand" />
        <StatCard label="Reports emailed" value={sent} hint="Delivered through Resend" icon={<Mail className="h-3.5 w-3.5" />} tone="success" />
        <StatCard label="Latest period" value={latest?.period ?? "—"} hint={latest ? `Generated ${new Date(latest.generatedAt).toLocaleDateString()}` : "Generate your first"} icon={<CalendarDays className="h-3.5 w-3.5" />} />
      </div>
      <Card className="mb-5 border-brand/15 bg-brand-50/50 p-4">
        <p className="text-xs font-bold text-foreground">Automate it on your VPS.</p>
        <p className="mt-1 text-[11px] leading-5 text-muted">The app includes a protected monthly cron endpoint. Add the provided crontab example to generate and email reports on the first of each month. Reports never send unless your email provider is configured.</p>
      </Card>
      <ReportsPanel businessId={business.id} reports={data} />
    </div>
  );
}
