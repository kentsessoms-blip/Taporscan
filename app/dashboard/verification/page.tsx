import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Clock, ShieldCheck, XCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getVerificationRecords } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { VerificationForm } from "@/components/dashboard/verification-form";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Verification" };
export const dynamic = "force-dynamic";

const TYPE_LABELS: Record<string, string> = {
  IDENTITY: "Owner identity",
  LICENSE: "Business license",
  INSURANCE: "Insurance",
  ADDRESS: "Address",
  EMAIL: "Domain email",
  PHONE: "Business phone",
};

export default async function DashboardVerificationPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/verification");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to manage verification.</p>;
  const records = await getVerificationRecords(business.id);
  const pending = records.filter((record) => record.status === "PENDING").length;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Trust"
        title="Verification"
        description="Verification confirms identity and credentials, not work quality. Evidence stays private; only the badge and dates are public."
        actions={<Link href="/verification" target="_blank" className="text-xs font-bold text-brand">Read the standard</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-[1fr_1.2fr]">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${business.verified ? "bg-success/10 text-success" : "bg-surface text-muted"}`}><BadgeCheck className="h-5 w-5" /></span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Current status</p>
              <p className="font-display text-lg font-extrabold text-foreground">{business.verified ? "Verified business" : "Not verified"}</p>
            </div>
          </div>
          <div className="mt-4 space-y-2 text-xs text-muted">
            <div className="flex justify-between"><span>Level</span><Badge tone={business.verified ? "success" : "neutral"}>{business.verificationLevel}</Badge></div>
            <div className="flex justify-between"><span>Submitted</span><span>{records.length}</span></div>
            <div className="flex justify-between"><span>Awaiting review</span><span>{pending}</span></div>
          </div>
          <p className="mt-4 text-[11px] leading-5 text-muted">Verification is free on every plan. Insurance-backed badges expire with the certificate and need a replacement document.</p>
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-base font-extrabold text-foreground">Submit evidence</h2>
          <p className="mt-1 text-xs text-muted">One document per submission. We review most requests within two business days.</p>
          <div className="mt-4"><VerificationForm businessId={business.id} /></div>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Submission history</h2></div>
        {records.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">No verification submissions yet.</p>
        ) : (
          <div className="divide-y divide-line">
            {records.map((record) => (
              <div key={record.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${record.status === "VERIFIED" ? "bg-success/10 text-success" : record.status === "REJECTED" ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning"}`}>
                    {record.status === "VERIFIED" ? <ShieldCheck className="h-4 w-4" /> : record.status === "REJECTED" ? <XCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-foreground">{TYPE_LABELS[record.type] ?? record.type}</p>
                    <p className="text-[10px] text-muted">{record.issuer ?? "No issuer"} · submitted {formatDate(record.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {record.expiresAt ? <span className="text-[10px] text-muted">Expires {formatDate(record.expiresAt)}</span> : null}
                  <Badge tone={record.status === "VERIFIED" ? "success" : record.status === "REJECTED" ? "danger" : record.status === "EXPIRED" ? "warning" : "neutral"}>{record.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
