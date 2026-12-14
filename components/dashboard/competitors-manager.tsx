"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ExternalLink, Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { getPlatformBrand } from "@/lib/platform-brands";
import { timeAgo } from "@/lib/utils";

export type CompetitorRow = {
  id: string;
  name: string;
  website: string | null;
  city: string | null;
  state: string | null;
  notes: string | null;
  ratings: Record<string, { rating?: number; reviewCount?: number; url?: string }> | null;
  visibilityScore: number | null;
  lastCheckedAt: string | null;
};

export function CompetitorsManager({ businessId, competitors }: { businessId: string; competitors: CompetitorRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(competitors.length === 0);
  const [pending, setPending] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", website: "", city: "", state: "CA", notes: "" });

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setPending("create");
    try {
      const response = await fetch("/api/competitors", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId, ...form }) });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not add competitor.");
      toast({ title: "Competitor added", description: data.message, tone: "success" });
      setForm({ name: "", website: "", city: "", state: "CA", notes: "" });
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast({ title: "Could not add competitor", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(null);
    }
  }

  async function check(id: string) {
    setPending(id);
    try {
      const response = await fetch("/api/competitors", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, businessId, action: "check" }) });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not check competitor.");
      toast({ title: "Competitor snapshot updated", description: data.message, tone: "success" });
      router.refresh();
    } catch (error) {
      toast({ title: "Could not check competitor", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Stop monitoring this competitor?")) return;
    const response = await fetch(`/api/competitors?id=${id}&businessId=${businessId}`, { method: "DELETE" });
    if (response.ok) { toast({ title: "Competitor removed", tone: "success" }); router.refresh(); }
    else toast({ title: "Could not remove competitor", tone: "error" });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="font-display text-lg font-extrabold text-foreground">Competitor set</h2><p className="text-xs text-muted">Track the businesses customers compare you with.</p></div>
        <Button type="button" size="sm" onClick={() => setOpen((value) => !value)}><Plus className="h-3.5 w-3.5" /> {open ? "Close" : "Add competitor"}</Button>
      </div>
      {open ? (
        <Card className="p-5">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
            <div><Label htmlFor="comp-name">Business name</Label><Input id="comp-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required placeholder="North Bay Solar" /></div>
            <div><Label htmlFor="comp-website">Website</Label><Input id="comp-website" type="url" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="https://example.com" /></div>
            <div><Label htmlFor="comp-city">City</Label><Input id="comp-city" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} placeholder="San Rafael" /></div>
            <div><Label htmlFor="comp-state">State</Label><Input id="comp-state" value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })} /></div>
            <div className="sm:col-span-2"><Label htmlFor="comp-notes">What to watch</Label><Textarea id="comp-notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} className="min-h-[72px]" placeholder="New service lines, review growth, local rankings…" /></div>
            <div className="sm:col-span-2"><Button type="submit" disabled={pending === "create"}>{pending === "create" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4" />} {pending === "create" ? "Adding..." : "Add to watchlist"}</Button></div>
          </form>
        </Card>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        {competitors.map((competitor) => {
          const ratings = Object.entries(competitor.ratings ?? {});
          return (
            <Card key={competitor.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-sm font-extrabold text-foreground">{competitor.name}</p><p className="mt-1 text-[11px] text-muted">{[competitor.city, competitor.state].filter(Boolean).join(", ") || "Local market"}{competitor.website ? " · website monitored" : " · no website"}</p></div>
                <button type="button" onClick={() => remove(competitor.id)} className="rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Remove competitor"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
              <div className="mt-4 flex items-center gap-4 rounded-xl bg-surface/70 p-3">
                <div className="flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-card shadow-sm"><span className="font-display text-xl font-extrabold text-foreground">{competitor.visibilityScore ?? "—"}</span><span className="text-[8px] font-bold uppercase tracking-wide text-muted">Visibility</span></div>
                <div className="min-w-0 flex-1"><p className="text-[11px] font-bold text-foreground">{competitor.visibilityScore == null ? "No snapshot yet" : competitor.visibilityScore >= 70 ? "Strong local presence" : "Room to outrank them"}</p><p className="mt-1 text-[10px] leading-4 text-muted">{competitor.lastCheckedAt ? `Checked ${timeAgo(competitor.lastCheckedAt)}` : "Run a check to capture website health and platform links."}</p></div>
                <Button type="button" size="sm" variant="outline" onClick={() => check(competitor.id)} disabled={Boolean(pending)}>{pending === competitor.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Check</Button>
              </div>
              {ratings.length ? <div className="mt-3 flex flex-wrap gap-2">{ratings.slice(0, 6).map(([platform, value]) => { const brand = getPlatformBrand(platform); return <span key={platform} className="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold" style={{ color: brand.color === "#FFFFFF" ? "#111" : brand.color, backgroundColor: brand.tint, borderColor: brand.border }}>{platform}{value.rating ? ` ${value.rating}★` : ""}{value.reviewCount ? ` · ${value.reviewCount}` : ""}</span>; })}</div> : null}
              {competitor.notes ? <p className="mt-3 text-[11px] leading-5 text-muted">{competitor.notes}</p> : null}
              {competitor.website ? <a href={competitor.website} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-brand">Visit website <ExternalLink className="h-3 w-3" /></a> : null}
            </Card>
          );
        })}
        {!competitors.length ? <p className="rounded-2xl border border-dashed border-line p-6 text-center text-xs text-muted lg:col-span-2">No competitors tracked yet. Add two or three local businesses to see where you lead and where you need to catch up.</p> : null}
      </div>
    </div>
  );
}
