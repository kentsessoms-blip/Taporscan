import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { businesses, verificationRecords } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getPendingVerifications } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Verifications" };
export const dynamic = "force-dynamic";

export default async function AdminVerificationsPage() {
  await requireAdmin();
  const pending = await getPendingVerifications();
  const recent = await db
    .select({ record: verificationRecords, business: businesses })
    .from(verificationRecords)
    .innerJoin(businesses, eq(verificationRecords.businessId, businesses.id))
    .where(eq(verificationRecords.status, "VERIFIED"))
    .orderBy(desc(verificationRecords.verifiedAt))
    .limit(20);
  return (
    <div>
      <PageHeader eyebrow="Trust" title="Verification queue" description="Check that the business name, address, and legal entity match the profile before approving. Never publish the evidence itself." />
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-3">
          <div className="flex items-center justify-between"><h2 className="font-display text-base font-extrabold text-foreground">Pending ({pending.length})</h2><Link href="/verification" target="_blank" className="text-[11px] font-bold text-brand">Public standard</Link></div>
          {pending.length === 0 ? <Card className="p-10 text-center"><ShieldCheck className="mx-auto h-6 w-6 text-success" /><p className="mt-2 text-sm font-bold text-foreground">Queue is clear.</p><p className="mt-1 text-xs text-muted">New submissions appear here automatically.</p></Card> : pending.map((row) => (
            <Card key={row.record.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2"><p className="text-sm font-bold text-foreground">{row.business.name}</p><Link href={`/business/${row.business.slug}`} target="_blank" className="text-muted hover:text-brand"><ExternalLink className="h-3 w-3" /></Link></div>
                  <p className="text-[10px] text-muted">{row.city.name} · submitted {formatDate(row.record.createdAt)}</p>
                </div>
                <Badge tone="warning">{row.record.type}</Badge>
              </div>
              <div className="mt-3 grid gap-2 rounded-xl bg-surface p-3 text-[11px] text-muted sm:grid-cols-2">
                <p><span className="font-semibold text-foreground">Issuer:</span> {row.record.issuer ?? "—"}</p>
                <p><span className="font-semibold text-foreground">Reference:</span> {row.record.referenceNumber ?? "—"}</p>
                <p><span className="font-semibold text-foreground">Issued:</span> {row.record.issuedAt ? formatDate(row.record.issuedAt) : "—"}</p>
                <p><span className="font-semibold text-foreground">Expires:</span> {row.record.expiresAt ? formatDate(row.record.expiresAt) : "—"}</p>
                {row.record.evidenceUrl ? <p className="sm:col-span-2"><a href={row.record.evidenceUrl} target="_blank" rel="noreferrer" className="font-bold text-brand hover:underline">Open evidence</a></p> : <p className="sm:col-span-2 text-danger">No evidence attached</p>}
                {row.record.notes ? <p className="sm:col-span-2"><span className="font-semibold text-foreground">Notes:</span> {row.record.notes}</p> : null}
              </div>
              <div className="mt-3 flex gap-2">
                <AdminActionButton endpoint={`/api/admin/verifications/${row.record.id}`} body={{ action: "approve" }} label="Approve" tone="success" confirm={`Approve ${row.record.type.toLowerCase()} verification for ${row.business.name}?`} />
                <AdminActionButton endpoint={`/api/admin/verifications/${row.record.id}`} body={{ action: "reject", notes: "Document did not match the business profile." }} label="Reject" tone="danger" confirm="Reject this verification?" />
              </div>
            </Card>
          ))}
        </div>
        <Card className="h-fit overflow-hidden">
          <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Recently approved</h2></div>
          <div className="divide-y divide-line">
            {recent.map((row) => (
              <div key={row.record.id} className="p-4"><p className="text-xs font-bold text-foreground">{row.business.name}</p><p className="text-[10px] text-muted">{row.record.type} · {row.record.verifiedAt ? formatDate(row.record.verifiedAt) : "—"}</p></div>
            ))}
            {recent.length === 0 ? <p className="p-6 text-center text-xs text-muted">Nothing approved yet.</p> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
