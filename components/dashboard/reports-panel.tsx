"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, Loader2, Mail, RefreshCw } from "lucide-react";
import { Button, Card, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

export type ReportRow = {
  id: string;
  period: string;
  metrics: Record<string, number> | null;
  summary: string | null;
  status: string;
  generatedAt: string;
  sentAt: string | null;
};

export function ReportsPanel({ businessId, reports }: { businessId: string; reports: ReportRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState<string | null>(null);

  async function generate(period?: string) {
    setPending(period ?? "current");
    try {
      const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId, period }) });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not generate report.");
      toast({ title: "Report generated", description: data.message, tone: "success" });
      router.refresh();
    } catch (error) {
      toast({ title: "Could not generate report", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(null);
    }
  }

  async function send(id: string) {
    setPending(id);
    try {
      const response = await fetch("/api/reports", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, businessId }) });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not email report.");
      toast({ title: "Report emailed", description: data.message, tone: "success" });
      router.refresh();
    } catch (error) {
      toast({ title: "Could not email report", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={() => generate()} disabled={Boolean(pending)}>{pending === "current" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Generate this month</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => generate(new Date(new Date().setUTCDate(0)).toISOString().slice(0, 7))} disabled={Boolean(pending)}>Generate last month</Button>
      </div>
      {reports.length === 0 ? (
        <EmptyState icon={<BarChart3 className="h-6 w-6" />} title="No reports yet" description="Generate your first report to see reviews, replies, profile views, leads, and TapScore in one monthly snapshot." />
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const metrics = report.metrics ?? {};
            return (
              <Card key={report.id} className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/50 px-5 py-4">
                  <div><p className="font-display text-lg font-extrabold text-foreground">{report.period} performance report</p><p className="text-[10px] text-muted">Generated {formatDate(report.generatedAt)}{report.sentAt ? ` · Emailed ${formatDate(report.sentAt)}` : ""}</p></div>
                  <Button type="button" size="sm" variant="outline" onClick={() => send(report.id)} disabled={Boolean(pending)}>{pending === report.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />} {report.sentAt ? "Resend" : "Email report"}</Button>
                </div>
                <div className="p-5">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      ["New reviews", metrics.reviews ?? 0],
                      ["Average rating", Number(metrics.ratingAvg ?? 0).toFixed(1)],
                      ["Response rate", `${metrics.responseRate ?? 0}%`],
                      ["Profile views", metrics.profileViews ?? 0],
                      ["Review-link clicks", metrics.reviewLinkClicks ?? 0],
                      ["QR / NFC scans", metrics.tagScans ?? 0],
                      ["New leads", metrics.leads ?? 0],
                      ["TapScore", `${metrics.tapScore ?? 0}/100`],
                    ].map(([label, value]) => <div key={String(label)} className="rounded-xl bg-surface p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-muted">{label}</p><p className="mt-1 font-display text-lg font-extrabold text-foreground">{value}</p></div>)}
                  </div>
                  {metrics.flaggedReviews != null && <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-semibold">{metrics.flaggedReviews} flagged</span>
                    <span className="font-semibold text-danger">{metrics.criticalReviews ?? 0} critical</span>
                    {Object.entries(metrics).filter(([key]) => key.startsWith("complaint_"))
                      .sort((a,b) => b[1]-a[1]).map(([key,count]) => (
                      <span key={key} className="rounded-lg bg-surface px-2 py-1">
                        {key === "complaint_waiting" ? "Wait times" : key.slice(10)} · {count}
                      </span>
                    ))}
                  </div>}
                  {report.summary ? <p className="mt-4 whitespace-pre-line rounded-xl border border-brand/10 bg-brand-50/50 p-4 text-xs leading-6 text-muted">{report.summary}</p> : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
