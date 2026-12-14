"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Phone, Save, Search } from "lucide-react";
import { Button, Card, EmptyState, Input, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { timeAgo } from "@/lib/utils";

export type LeadRow = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  message: string | null;
  source: string;
  status: string;
  notes: string | null;
  createdAt: string;
};

const STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "WON", "CLOSED"] as const;

const statusTone: Record<string, string> = {
  NEW: "bg-brand-50 text-brand",
  CONTACTED: "bg-warning/10 text-warning",
  QUALIFIED: "bg-success/10 text-success",
  WON: "bg-success text-white",
  CLOSED: "bg-surface text-muted",
};

function LeadCard({ lead, businessId }: { lead: LeadRow; businessId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [pending, setPending] = useState(false);

  async function save() {
    setPending(true);
    try {
      const response = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: lead.id, businessId, status, notes }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update lead.");
      toast({ title: "Lead updated", description: data.message, tone: "success" });
      router.refresh();
    } catch (error) {
      toast({ title: "Could not update lead", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-extrabold text-foreground">{lead.name}</p>
            <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${statusTone[lead.status] ?? statusTone.CLOSED}`}>{lead.status}</span>
            <span className="text-[10px] font-semibold text-muted">{lead.source.replace("_", " ").toLowerCase()} · {timeAgo(lead.createdAt)}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted">
            {lead.email ? <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1 hover:text-brand"><Mail className="h-3 w-3" /> {lead.email}</a> : null}
            {lead.phone ? <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 hover:text-brand"><Phone className="h-3 w-3" /> {lead.phone}</a> : null}
          </div>
        </div>
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-8 rounded-lg border border-line bg-card px-2 text-[11px] font-bold text-foreground outline-none focus:border-brand/50">
          {STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      {lead.message ? <p className="mt-3 whitespace-pre-line rounded-xl bg-surface/60 p-3 text-xs leading-5 text-muted">{lead.message}</p> : null}
      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
        <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Private follow-up notes" className="min-h-[64px] text-xs" />
        <Button type="button" size="sm" variant="outline" onClick={save} disabled={pending} className="self-end"><Save className="h-3.5 w-3.5" /> {pending ? "Saving..." : "Save"}</Button>
      </div>
    </Card>
  );
}

export function LeadsBoard({ leads, businessId }: { leads: LeadRow[]; businessId: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const visible = leads.filter((lead) => {
    if (filter !== "ALL" && lead.status !== filter) return false;
    if (!query.trim()) return true;
    const haystack = `${lead.name} ${lead.email ?? ""} ${lead.phone ?? ""} ${lead.message ?? ""}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, or message" className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", ...STATUSES].map((item) => (
            <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition ${filter === item ? "bg-brand text-white" : "border border-line bg-card text-muted hover:text-foreground"}`}>{item}</button>
          ))}
        </div>
      </div>
      {visible.length ? (
        <div className="space-y-3">{visible.map((lead) => <LeadCard key={lead.id} lead={lead} businessId={businessId} />)}</div>
      ) : (
        <EmptyState icon={<Search className="h-6 w-6" />} title="No leads match this view" description="Try a different status or search term. New inquiries from your public profile land here." />
      )}
    </div>
  );
}
