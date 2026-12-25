import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { businesses, claimRequests, users } from "@/lib/db/schema";
import { effectiveClaimStatus } from "@/lib/claims";
import { PageHeader } from "@/components/dashboard/page-header";
import { ClaimReview } from "@/components/admin/claim-review";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Ownership claims" };
export const dynamic = "force-dynamic";

export default async function AdminClaimsPage() {
  await requireAdmin();
  const rows = await db.select({ claim: claimRequests, business: businesses, claimant: users })
    .from(claimRequests).innerJoin(businesses, eq(claimRequests.businessId, businesses.id))
    .innerJoin(users, eq(claimRequests.userId, users.id)).orderBy(desc(claimRequests.createdAt)).limit(150);
  const pending = rows.filter(({ claim }) => ["PENDING", "VERIFIED"].includes(effectiveClaimStatus(claim)));
  const resolved = rows.filter(({ claim }) => !["PENDING", "VERIFIED"].includes(effectiveClaimStatus(claim))).slice(0, 25);
  return (
    <div>
      <PageHeader eyebrow="Trust & ownership" title="Business claim review" description="Proof of business contact control is separate from identity or license verification. Approve only when the claimant and evidence match; approval immediately grants owner access." />
      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-warning/20 bg-warning/5 p-4 text-xs leading-6 text-muted"><ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-brand" /><p>Verify business contact control independently before manually approving. Manual approval is allowed only with recorded notes; never reveal one-time codes, publish evidence, or approve your own competing claim. Already-owned and demo businesses are protected by a transactional owner check.</p></div>
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-3">
          <div className="flex items-center justify-between"><h2 className="font-display text-base font-extrabold text-foreground">Pending ({pending.length})</h2><span className="text-[11px] text-muted">Proof + admin approval required</span></div>
          {pending.length === 0 ? <Card className="p-10 text-center"><ShieldCheck className="mx-auto h-7 w-7 text-success" /><p className="mt-3 text-sm font-bold text-foreground">Ownership queue is clear.</p><p className="mt-1 text-xs leading-5 text-muted">New requests appear here. A failed proof remains pending for manual review but cannot be approved automatically.</p></Card> : pending.map(({ claim, business, claimant }) => {
            const status = effectiveClaimStatus(claim);
            return <Card key={claim.id} className="p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><Link href={`/business/${business.slug}`} target="_blank" className="text-sm font-bold text-foreground hover:text-brand">{business.name}</Link><ExternalLink className="h-3 w-3 text-muted" /></div><p className="mt-1 text-[11px] text-muted">{claimant.name} · {claimant.email}</p><p className="mt-1 text-[10px] text-muted">Requested {formatDate(claim.createdAt)} · {claim.channel} proof</p></div><Badge tone={status === "VERIFIED" ? "success" : "warning"}>{status === "VERIFIED" ? "Proof verified" : "Proof pending"}</Badge></div><div className="mt-3 grid gap-2 rounded-xl border border-line bg-surface p-3 text-[11px] leading-5 text-muted sm:grid-cols-2"><p><span className="font-semibold text-foreground">Published contact:</span> {claim.proofValue}</p><p><span className="font-semibold text-foreground">Code delivery:</span> {claim.deliveryStatus.replace("_", " ")}</p><p><span className="font-semibold text-foreground">Proof attempts:</span> {claim.attempts} of 5</p><p><span className="font-semibold text-foreground">Proof expires:</span> {claim.tokenExpiresAt ? formatDate(claim.tokenExpiresAt) : "—"}</p>{claim.notes ? <p className="sm:col-span-2"><span className="font-semibold text-foreground">Prior review notes:</span> {claim.notes}</p> : null}</div><ClaimReview claimId={claim.id} businessName={business.name} proofVerified={status === "VERIFIED"} /></Card>;
          })}
        </div>
        <Card className="h-fit overflow-hidden"><div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Recently resolved</h2><p className="mt-1 text-[11px] text-muted">Audit history records the reviewer, decision, and review notes.</p></div><div className="divide-y divide-line">{resolved.length === 0 ? <p className="p-6 text-center text-xs text-muted">No resolved requests yet.</p> : resolved.map(({ claim, business, claimant }) => <div key={claim.id} className="p-4"><div className="flex items-center justify-between gap-2"><p className="text-xs font-bold text-foreground">{business.name}</p><Badge tone={effectiveClaimStatus(claim) === "APPROVED" ? "success" : "neutral"}>{effectiveClaimStatus(claim)}</Badge></div><p className="mt-1 text-[10px] text-muted">{claimant.email} · {claim.reviewedAt ? formatDate(claim.reviewedAt) : formatDate(claim.createdAt)}</p></div>)}</div></Card>
      </div>
    </div>
  );
}
