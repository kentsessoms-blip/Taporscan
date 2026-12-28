import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ContactRound, MessageSquareText, Trophy } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { leads } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { LeadsBoard, type LeadRow } from "@/components/dashboard/leads-board";
import { buttonClasses, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Lead inbox" };
export const dynamic = "force-dynamic";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/leads");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) {
    return <PageHeader eyebrow="Lead inbox" title="Create a business listing first" description="Your customer inquiries live inside a business workspace." actions={<Link href="/dashboard/new" className={buttonClasses()}>Add a business <ArrowRight className="h-4 w-4" /></Link>} />;
  }
  const rows = await db.select().from(leads).where(eq(leads.businessId, business.id)).orderBy(desc(leads.createdAt)).limit(200);
  const data: LeadRow[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    message: row.message,
    source: row.source,
    status: row.status,
    notes: row.notes,
    consent: row.consent,
    createdAt: row.createdAt.toISOString(),
  }));
  const newCount = rows.filter((row) => row.status === "NEW").length;
  const qualified = rows.filter((row) => row.status === "QUALIFIED").length;
  const won = rows.filter((row) => row.status === "WON").length;

  return (
    <div>
      <PageHeader
        eyebrow="Customer inbox"
        title="Contacts & lead inbox"
        description="Card exchanges and public-profile inquiries land in this private business workspace. Search, add tags, export consented contacts and prepare follow-up drafts."
        actions={<Link href={`/business/${business.slug}`} className={buttonClasses({ variant: "outline", size: "sm" })}>View public profile</Link>}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="New inquiries" value={newCount} hint="Waiting for a first reply" icon={<MessageSquareText className="h-3.5 w-3.5" />} tone={newCount ? "warning" : "muted"} />
        <StatCard label="Qualified" value={qualified} hint="Ready for a quote or call" icon={<ContactRound className="h-3.5 w-3.5" />} />
        <StatCard label="Won" value={won} hint="Closed as new customers" icon={<Trophy className="h-3.5 w-3.5" />} tone="success" />
      </div>
      <Card className="mb-4 flex flex-col gap-3 border-brand/15 bg-brand-50/50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold text-foreground">Make sure your inbox alerts are on.</p>
          <p className="mt-1 text-[11px] leading-5 text-muted">Lead alerts use your configured transactional email provider. Review delivery logs in <span className="font-semibold text-brand">Settings → Integrations & notifications</span>.</p>
        </div>
        <Link href={`/dashboard/settings?business=${business.id}`} className={buttonClasses({ variant: "outline", size: "sm" })}>Delivery settings</Link>
      </Card>
      <LeadsBoard key={business.id} leads={data} businessId={business.id} businessName={business.name} />
    </div>
  );
}
