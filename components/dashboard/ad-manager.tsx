"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, Megaphone, Pause, Play, Plus, Rocket } from "lucide-react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";
import type { AdCampaign } from "@/lib/db/schema";
import { formatCurrency, formatDate } from "@/lib/utils";

export function AdManager({ businessId, campaigns }: { businessId: string; campaigns: AdCampaign[] }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          name: String(form.get("name") ?? ""),
          headline: String(form.get("headline") ?? ""),
          body: String(form.get("body") ?? ""),
          ctaUrl: String(form.get("ctaUrl") ?? ""),
          budgetCents: Math.round(Number(form.get("budget") ?? 0) * 100),
          status: "DRAFT",
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save the campaign.");
      event.currentTarget.reset();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the campaign.");
    } finally {
      setCreating(false);
    }
  }

  async function launch(campaign: AdCampaign) {
    setPending(campaign.id);
    setError(null);
    try {
      const response = await fetch("/api/checkout/ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "ad", campaignId: campaign.id }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error ?? "Could not start checkout.");
      if (data.url.startsWith("http")) window.location.href = data.url;
      else { router.push(data.url); router.refresh(); }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start checkout.");
      setPending(null);
    }
  }

  async function setStatus(campaign: AdCampaign, status: "ACTIVE" | "PAUSED") {
    setPending(campaign.id);
    await fetch(`/api/ads/${campaign.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    setPending(null);
    router.refresh();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <Card className="p-5">
        <h2 className="font-display text-base font-extrabold text-foreground">New campaign</h2>
        <p className="mt-1 text-xs leading-5 text-muted">Sponsored placements are labeled and run for 30 days. They never change organic rank or ratings.</p>
        <form onSubmit={create} className="mt-4 space-y-3">
          <div><Label htmlFor="name">Campaign name</Label><Input id="name" name="name" required placeholder="Fall roof inspections" /></div>
          <div><Label htmlFor="headline">Headline</Label><Input id="headline" name="headline" required maxLength={180} placeholder="Book a roof inspection before the rain." /></div>
          <div><Label htmlFor="body">Body</Label><Textarea id="body" name="body" required maxLength={400} rows={3} placeholder="Local crew, 24-hour scheduling, and a written report." /></div>
          <div><Label htmlFor="ctaUrl">Destination URL</Label><Input id="ctaUrl" name="ctaUrl" type="url" required placeholder="https://your-site.com/offer" /></div>
          <div><Label htmlFor="budget">Budget (USD)</Label><Input id="budget" name="budget" type="number" min={5} max={5000} step={1} defaultValue={100} required /><p className="mt-1 text-[10px] text-muted">Minimum $5. Billed once when you launch.</p></div>
          {error ? <p className="rounded-lg bg-danger/10 px-3 py-2 text-[11px] font-semibold text-danger">{error}</p> : null}
          <Button type="submit" disabled={creating} className="w-full">{creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Save draft</Button>
        </form>
      </Card>

      <div className="space-y-3">
        {campaigns.length === 0 ? (
          <Card className="p-10 text-center">
            <Megaphone className="mx-auto h-6 w-6 text-muted/50" />
            <p className="mt-2 text-sm font-bold text-foreground">No campaigns yet.</p>
            <p className="mt-1 text-xs text-muted">Create a draft to preview your sponsored placement. Nothing runs until you launch and pay.</p>
          </Card>
        ) : campaigns.map((campaign) => {
          const ctr = campaign.impressions > 0 ? ((campaign.clicks / campaign.impressions) * 100).toFixed(1) : "0.0";
          return (
            <Card key={campaign.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-foreground">{campaign.name}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${campaign.status === "ACTIVE" ? "bg-success/10 text-success" : campaign.status === "PAUSED" ? "bg-warning/10 text-warning" : campaign.status === "ENDED" ? "bg-surface text-muted" : "bg-brand-50 text-brand"}`}>{campaign.status}</span>
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-bold text-muted">Sponsored</span>
                  </div>
                  <p className="mt-1 text-[10px] text-muted">Created {formatDate(campaign.createdAt)} · {formatCurrency(campaign.budgetCents)} budget</p>
                </div>
                <div className="flex gap-1.5">
                  {campaign.status === "DRAFT" ? (
                    <Button type="button" size="sm" onClick={() => launch(campaign)} disabled={pending === campaign.id}>{pending === campaign.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Rocket className="h-3.5 w-3.5" />} Launch</Button>
                  ) : null}
                  {campaign.status === "ACTIVE" ? <Button type="button" size="sm" variant="outline" onClick={() => setStatus(campaign, "PAUSED")} disabled={pending === campaign.id}><Pause className="h-3.5 w-3.5" /> Pause</Button> : null}
                  {campaign.status === "PAUSED" ? <Button type="button" size="sm" variant="outline" onClick={() => setStatus(campaign, "ACTIVE")} disabled={pending === campaign.id}><Play className="h-3.5 w-3.5" /> Resume</Button> : null}
                </div>
              </div>
              <div className="mt-3 rounded-xl border border-dashed border-line bg-surface p-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Preview · Sponsored</p>
                <p className="mt-1 text-sm font-bold text-foreground">{campaign.headline}</p>
                <p className="mt-0.5 text-[11px] leading-5 text-muted">{campaign.body}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-brand">{campaign.ctaUrl.replace(/^https?:\/\//, "").slice(0, 40)} <ExternalLink className="h-3 w-3" /></span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-lg bg-surface p-2"><p className="text-[9px] font-bold uppercase text-muted">Impr.</p><p className="text-sm font-extrabold text-foreground">{campaign.impressions}</p></div>
                <div className="rounded-lg bg-surface p-2"><p className="text-[9px] font-bold uppercase text-muted">Clicks</p><p className="text-sm font-extrabold text-foreground">{campaign.clicks}</p></div>
                <div className="rounded-lg bg-surface p-2"><p className="text-[9px] font-bold uppercase text-muted">CTR</p><p className="text-sm font-extrabold text-foreground">{ctr}%</p></div>
                <div className="rounded-lg bg-surface p-2"><p className="text-[9px] font-bold uppercase text-muted">Spent</p><p className="text-sm font-extrabold text-foreground">{formatCurrency(campaign.spentCents)}</p></div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
