import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Send, Star } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { reviewInvitations } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { InvitePanel, type InvitationRow } from "@/components/dashboard/invite-panel";
import { buttonClasses, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Review invitations" };
export const dynamic = "force-dynamic";

export default async function InvitationsPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/invitations");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) {
    return <PageHeader eyebrow="Review invitations" title="Create a business listing first" description="Invitations are tied to a business and its review link." actions={<Link href="/dashboard/new" className={buttonClasses()}>Add a business <ArrowRight className="h-4 w-4" /></Link>} />;
  }
  const rows = await db.select().from(reviewInvitations).where(eq(reviewInvitations.businessId, business.id)).orderBy(desc(reviewInvitations.createdAt)).limit(100);
  const data: InvitationRow[] = rows.map((row) => ({
    id: row.id,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone,
    channel: row.channel,
    status: row.status,
    token: row.token,
    lastError: row.lastError,
    createdAt: row.createdAt.toISOString(),
  }));
  const completed = rows.filter((row) => row.status === "COMPLETED").length;
  const sent = rows.filter((row) => row.status === "SENT").length;
  const failed = rows.filter((row) => row.status === "FAILED").length;

  return (
    <div>
      <PageHeader
        eyebrow="Review invitations"
        title="Ask happy customers at the right moment."
        description="Create a unique review link for every customer, deliver it by email or SMS when your provider is configured, and track which invitations turn into published reviews."
        actions={<Link href={`/business/${business.slug}#write-review`} className={buttonClasses({ variant: "outline", size: "sm" })}>Open public review page</Link>}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Invitations created" value={rows.length} hint="All time" icon={<Send className="h-3.5 w-3.5" />} />
        <StatCard label="Delivered" value={sent} hint="Provider accepted" icon={<CheckCircle2 className="h-3.5 w-3.5" />} tone="success" />
        <StatCard label="Reviews completed" value={completed} hint={`${failed} delivery ${failed === 1 ? "error" : "errors"}`} icon={<Star className="h-3.5 w-3.5" />} tone="brand" />
      </div>
      <Card className="mb-5 border-brand/15 bg-brand-50/50 p-4">
        <p className="text-xs font-bold text-foreground">Delivery is honest by design.</p>
        <p className="mt-1 text-[11px] leading-5 text-muted">Email uses Resend and SMS uses Twilio. Until those credentials are configured in your environment, the app still creates a unique review link and clearly reports that delivery failed. It never marks an unsent message as delivered. Review the setup guide in <span className="font-semibold text-brand">README → Email and SMS</span>.</p>
      </Card>
      <InvitePanel businessId={business.id} invitations={data} />
    </div>
  );
}
