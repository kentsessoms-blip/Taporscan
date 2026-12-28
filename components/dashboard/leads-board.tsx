"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Mail, Phone, Save, Search } from "lucide-react";
import { Button, Card, EmptyState, Input, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { timeAgo } from "@/lib/utils";
import { type ContactRow, contactCsv, contactVcard, filterContacts, followUpDraft, noteTags } from "@/lib/card-contacts";

export type LeadRow = ContactRow;

function downloadText(text: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}


const STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "WON", "CLOSED"] as const;

const statusTone: Record<string, string> = {
  NEW: "bg-brand-50 text-brand",
  CONTACTED: "bg-warning/10 text-warning",
  QUALIFIED: "bg-success/10 text-success",
  WON: "bg-success text-white",
  CLOSED: "bg-surface text-muted",
};

function LeadCard({ lead, businessId, businessName }: { lead: LeadRow; businessId: string; businessName: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);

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
            {lead.consent && lead.email ? <a href={`mailto:${encodeURIComponent(lead.email).replace("%40", "@")}`} className="inline-flex items-center gap-1 hover:text-brand"><Mail className="h-3 w-3" /> {lead.email}</a> : null}
            {lead.consent && lead.phone ? <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 hover:text-brand"><Phone className="h-3 w-3" /> {lead.phone}</a> : null}
          </div>
          <p className="mt-2 text-[10px] text-muted">{lead.consent ? "Consent: contact about this exchange or inquiry only" : "No recorded consent — contact sharing and follow-up disabled"}</p>
        </div>
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-8 rounded-lg border border-line bg-card px-2 text-[11px] font-bold text-foreground outline-none focus:border-brand/50">
          {STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      {lead.message ? <p className="mt-3 whitespace-pre-line rounded-xl bg-surface/60 p-3 text-xs leading-5 text-muted">{lead.message}</p> : null}
      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
        <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={4000} placeholder="Private notes, e.g. #customer #referral" className="min-h-[64px] text-xs" />
        <Button type="button" size="sm" variant="outline" onClick={save} disabled={pending} className="self-end"><Save className="h-3.5 w-3.5" /> {pending ? "Saving..." : "Save"}</Button>
      </div>
      {noteTags(notes).length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">{noteTags(notes).map(tag => <span key={tag} className="rounded-full bg-brand-50 px-2 py-1 text-[10px] font-semibold text-brand">#{tag}</span>)}</div>
      ) : null}
      <p className="mt-2 text-[10px] text-muted">Add #tags in your private notes and save to organize contacts.</p>
      {lead.consent ? (
        <div className="mt-3 border-t border-line pt-3">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" type="button" onClick={() => { const vcard = contactVcard(lead); if (vcard) downloadText(vcard, "contact.vcf", "text/vcard;charset=utf-8"); }}><Download className="h-3.5 w-3.5" /> Save contact</Button>
            <Button size="sm" variant="outline" type="button" disabled={!lead.email && !lead.phone} onClick={() => setDraft(followUpDraft(lead, businessName))}>Prepare follow-up draft</Button>
          </div>
          {draft !== null ? <div className="mt-3 space-y-2">
            <label className="text-xs font-bold">Editable draft — not sent</label>
            <Textarea value={draft} onChange={event => setDraft(event.target.value)} rows={5} className="text-xs" />
            <Button size="sm" variant="outline" type="button" onClick={() => downloadText(draft, "follow-up-draft.txt", "text/plain;charset=utf-8")}>Save draft text</Button>
            <Button size="sm" variant="ghost" type="button" onClick={() => setDraft(null)}>Close draft</Button>
            <p className="text-[10px] text-muted">Review the person's request before following up. TapOrScan will not send this draft.</p>
          </div> : null}
        </div>
      ) : null}
    </Card>
  );
}

export function LeadsBoard({ leads, businessId, businessName }: { leads: LeadRow[]; businessId: string; businessName: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [tagFilter, setTagFilter] = useState("ALL");
  const tags = [...new Set(leads.flatMap(lead => noteTags(lead.notes)))].sort();
  const visible = filterContacts(leads, query, filter, tagFilter);
  const eligibleCount = visible.filter(lead => lead.consent).length;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, contact, note, or tag" className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", ...STATUSES].map((item) => (
            <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition ${filter === item ? "bg-brand text-white" : "border border-line bg-card text-muted hover:text-foreground"}`}>{item}</button>
          ))}
        </div>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3">
        <label className="flex items-center gap-2 text-[11px] font-bold">Private tag
          <select value={tagFilter} onChange={event => setTagFilter(event.target.value)} className="rounded-lg border border-line bg-card p-2 text-xs">
            <option value="ALL">All tags</option>
            {tags.map(tag => <option key={tag} value={tag}>#{tag}</option>)}
          </select>
        </label>
        <Button type="button" size="sm" variant="outline" disabled={!eligibleCount} onClick={() => downloadText(contactCsv(visible), "taporscan-contacts.csv", "text/csv;charset=utf-8")}><Download className="h-3.5 w-3.5" /> Export filtered contacts ({eligibleCount})</Button>
        <p className="basis-full text-[10px] text-muted">Export includes private notes and consented contacts from this view only (up to 200 recent records). Keep the file private; no marketing permission is implied.</p>
      </div>
      {visible.length ? (
        <div className="space-y-3">{visible.map((lead) => <LeadCard key={lead.id} lead={lead} businessId={businessId} businessName={businessName} />)}</div>
      ) : (
        <EmptyState icon={<Search className="h-6 w-6" />} title="No leads match this view" description="Try a different status or search term. New inquiries from your public profile land here." />
      )}
    </div>
  );
}
