"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, MessageSquare, Pencil } from "lucide-react";
import { Button, Textarea } from "@/components/ui/primitives";

export function OwnerReply({ reviewId, existing }: { reviewId: string; existing?: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(!existing);
  const [body, setBody] = useState(existing ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      <label htmlFor={`reply-${reviewId}`} className="text-[10px] font-bold uppercase tracking-wide text-muted">Public owner response</label>
      <Textarea id={`reply-${reviewId}`} value={body} onChange={(event) => setBody(event.target.value)} rows={3} required minLength={2} maxLength={3000} placeholder="Thank the customer, address the specific issue, and invite them to continue the conversation offline." className="mt-1.5 bg-card text-xs" />
      {error ? <p className="mt-1 text-[10px] font-semibold text-danger">{error}</p> : null}
      <div className="mt-2 flex items-center gap-2">
        <Button type="submit" size="sm" disabled={pending}>{pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MessageSquare className="h-3.5 w-3.5" />} Publish response</Button>
        {existing ? <Button type="button" size="sm" variant="ghost" onClick={() => { setOpen(false); setBody(existing); }}>Cancel</Button> : null}
      </div>
    </form>
  );
}
