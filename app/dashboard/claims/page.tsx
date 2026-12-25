import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowRight, Clock3, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { businesses, claimRequests } from "@/lib/db/schema";
import { effectiveClaimStatus } from "@/lib/claims";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge, buttonClasses, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Ownership claims" };
export const dynamic = "force-dynamic";

export default async function OwnershipClaimsPage() {
  const user = await requireUser("/dashboard/claims");
  const rows = await db.select({ claim: claimRequests, business: businesses }).from(claimRequests)
    .innerJoin(businesses, eq(claimRequests.businessId, businesses.id))
    .where(eq(claimRequests.userId, user.id)).orderBy(desc(claimRequests.createdAt)).limit(100);
  const pending = rows.filter((row) => ["PENDING", "VERIFIED"].includes(effectiveClaimStatus(row.claim))).length;
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader eyebrow="Ownership" title="Your business claims" description="Track ownership proof and admin review separately from credential verification. A pending claim does not grant dashboard access." actions={<Link href="/search" className={buttonClasses({ variant: "outline", size: "sm" })}>Find a business</Link>} />
      <Card className="mb-5 flex items-center gap-4 p-5"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand"><ShieldCheck className="h-5 w-5" /></span><div><p className="text-sm font-bold text-foreground">{pending} active ownership {pending === 1 ? "request" : "requests"}</p><p className="mt-1 text-xs leading-5 text-muted">Claimed profiles appear in your business switcher only after proof verification and admin approval. Demo and already-managed listings are protected.</p></div></Card>
      <Card className="overflow-hidden">
        <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Claim history</h2></div>
        {rows.length === 0 ? <div className="p-10 text-center"><Clock3 className="mx-auto h-7 w-7 text-brand/50" /><p className="mt-3 text-sm font-bold text-foreground">No ownership requests yet.</p><p className="mt-1 text-xs text-muted">Open a business profile and choose “Claim this business” to prove control of its existing contact details.</p><Link href="/search" className={buttonClasses({ size: "sm", className: "mt-4" })}>Explore businesses <ArrowRight className="h-4 w-4" /></Link></div> : <div className="divide-y divide-line">{rows.map(({ claim, business }) => {
          const status = effectiveClaimStatus(claim);
          return <div key={claim.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold text-foreground">{business.name}</p><p className="mt-1 text-[11px] text-muted">{claim.channel} proof · requested {formatDate(claim.createdAt)}</p>{claim.proofVerifiedAt ? <p className="mt-1 text-[10px] text-success">Control verified {formatDate(claim.proofVerifiedAt)}</p> : null}</div><div className="flex flex-wrap items-center gap-3"><Badge tone={status === "APPROVED" || status === "VERIFIED" ? "success" : status === "REJECTED" ? "danger" : status === "PENDING" ? "warning" : "neutral"}>{status}</Badge>{status === "APPROVED" ? <Link href={`/dashboard?business=${business.id}`} className={buttonClasses({ size: "sm" })}>Open dashboard <ArrowRight className="h-3.5 w-3.5" /></Link> : ["PENDING", "VERIFIED"].includes(status) ? <Link href={`/claim/${business.slug}`} className={buttonClasses({ size: "sm", variant: "outline" })}>View request</Link> : <Link href={`/claim/${business.slug}`} className="text-xs font-bold text-brand">Start again</Link>}</div></div>;
        })}</div>}
      </Card>
    </div>
  );
}
