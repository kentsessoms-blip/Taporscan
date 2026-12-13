"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, MessageSquare, Pencil, Sparkles } from "lucide-react";
import { Button, Textarea } from "@/components/ui/primitives";

export function OwnerReply({
  reviewId,
  businessId,
  review,
  existing,
}: {
  reviewId: string;
  businessId: string;
  review: { authorName: string; rating: number; title?: string | null; body: string };
  existing?: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(!existing);
  const [body, setBody] = useState(existing ?? "");
  const [pending, setPending] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function draftWithAi() {
    setDrafting(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          kind: "reply",
          tone: "friendly",
          platform: "Tap or Scan",
          context: `Public review from ${review.authorName} (${review.rating}/5). ${review.title ? `Title: ${review.title}. ` : ""}Review: ${review.body}`,
        }),
      });
      const data = (await response.json()) as { text?: string; error?: string };
      if (!response.ok || !data.text) throw new Error(data.error ?? "Could not draft a response.");
      setBody(data.text);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not draft a response.");
    } finally {
      setDrafting(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/reviews/${reviewId}/response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not publish the response.");
      setOpen(false);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not publish the response.");
    } finally {
      setPending(false);
    }
  }

  if (existing && !open) {
    return (
      <div className="mt-3 rounded-xl border border-success/15 bg-success/5 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-success"><CheckCircle2 className="h-3 w-3" /> Owner response</p>
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 text-[10px] font-bold text-brand"><Pencil className="h-3 w-3" /> Edit</button>
        </div>
        <p className="mt-1.5 whitespace-pre-line text-xs leading-5 text-muted">{existing}</p>
      </div>
    );
  }

  if (!open) {
    return <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-brand"><MessageSquare className="h-3.5 w-3.5" /> Reply publicly</button>;
  }

  return (
    <form onSubmit={submit} className="mt-3 rounded-xl border border-line bg-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={`reply-${reviewId}`} className="text-[10px] font-bold uppercase tracking-wide text-muted">Public owner response</label>
        <button type="button" onClick={draftWithAi} disabled={drafting} className="inline-flex items-center gap-1 rounded-md bg-card px-2 py-1 text-[10px] font-bold text-brand transition hover:bg-brand-50 disabled:opacity-60">
          {drafting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />} {drafting ? "Drafting…" : "AI draft"}
        </button>
      </div>
      <Textarea id={`reply-${reviewId}`} value={body} onChange={(event) => setBody(event.target.value)} rows={3} required minLength={2} maxLength={3000} placeholder="Thank the customer, address the specific issue, and invite them to continue the conversation offline." className="mt-1.5 bg-card text-xs" />
      {error ? <p className="mt-1 text-[10px] font-semibold text-danger">{error}</p> : <p className="mt-1 text-[9px] text-muted">AI drafts are a starting point. Edit names, facts, and promises before publishing.</p>}
      <div className="mt-2 flex items-center gap-2">
        <Button type="submit" size="sm" disabled={pending}>{pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MessageSquare className="h-3.5 w-3.5" />} Publish response</Button>
        {existing ? <Button type="button" size="sm" variant="ghost" onClick={() => { setOpen(false); setBody(existing); }}>Cancel</Button> : null}
      </div>
    </form>
  );
}
