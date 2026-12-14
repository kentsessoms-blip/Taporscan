"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button, Input, Label, Textarea } from "@/components/ui/primitives";

export function LeadForm({ businessId, businessName }: { businessId: string; businessName: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, name, email, phone, message, consent }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not send your message.");
      setSent(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send your message.");
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-success/25 bg-success/5 p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-foreground"><CheckCircle2 className="h-4 w-4 text-success" /> Message sent</p>
        <p className="mt-2 text-xs leading-5 text-muted">{businessName} received your inquiry and can reply using the contact details you provided.</p>
        <button type="button" onClick={() => { setSent(false); setMessage(""); }} className="mt-3 text-[11px] font-bold text-brand hover:underline">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="lead-name">Your name</Label><Input id="lead-name" value={name} onChange={(event) => setName(event.target.value)} required placeholder="First and last name" /></div>
        <div><Label htmlFor="lead-phone">Phone (optional)</Label><Input id="lead-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="(415) 555-0100" /></div>
      </div>
      <div><Label htmlFor="lead-email">Email</Label><Input id="lead-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></div>
      <div><Label htmlFor="lead-message">What can {businessName} help with?</Label><Textarea id="lead-message" value={message} onChange={(event) => setMessage(event.target.value)} required minLength={10} maxLength={2000} placeholder="Tell them about the project, timing, and any details that matter." className="min-h-[110px]" /></div>
      <label className="flex items-start gap-2 text-[11px] leading-5 text-muted">
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-3.5 w-3.5 rounded border-line text-brand focus:ring-brand" required />
        I agree to be contacted by {businessName} about this inquiry. My details are not posted publicly.
      </label>
      {error ? <p className="rounded-lg bg-danger/10 px-3 py-2 text-[11px] font-semibold text-danger">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={pending}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {pending ? "Sending..." : "Send inquiry"}</Button>
    </form>
  );
}
