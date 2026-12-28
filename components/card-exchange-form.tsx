"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { Button, Input, Label, Textarea } from "@/components/ui/primitives";

export function CardExchangeForm({ slug, businessName }: { slug: string; businessName: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [messageState, setMessageState] = useState("");
  const [saved, setSaved] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pending || !consent || (!email.trim() && !phone.trim())) return;
    setPending(true);
    setMessageState("");
    try {
      const response = await fetch("/api/cards/exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, name, email, phone, message, consent }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save your details.");
      setSaved(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setConsent(false);
    } catch (error) {
      setMessageState(error instanceof Error ? error.message : "Try again later.");
    } finally {
      setPending(false);
    }
  }

  if (saved) return (
    <div role="status" className="rounded-xl border border-success/25 bg-success/5 p-4">
      <p className="flex items-center gap-2 text-sm font-bold"><CheckCircle2 className="h-4 w-4 text-success" /> Contact shared</p>
      <p className="mt-1 text-xs text-muted">Your details are saved in {businessName}'s private contact inbox. No message has been sent for you.</p>
      <button className="mt-3 text-xs font-bold text-brand" type="button" onClick={() => setSaved(false)}>Share another contact</button>
    </div>
  );
  return (
    <form className="space-y-3" onSubmit={submit}>
      <div><Label htmlFor="exchange-name">Your name</Label><Input id="exchange-name" autoComplete="name" required minLength={2} maxLength={120} value={name} onChange={event => setName(event.target.value)} /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="exchange-email">Email</Label><Input id="exchange-email" type="email" autoComplete="email" maxLength={190} value={email} onChange={event => setEmail(event.target.value)} /></div>
        <div><Label htmlFor="exchange-phone">Phone</Label><Input id="exchange-phone" type="tel" autoComplete="tel" maxLength={40} value={phone} onChange={event => setPhone(event.target.value)} /></div>
      </div>
      <p className="text-[11px] text-muted">Provide at least one contact method.</p>
      <div><Label htmlFor="exchange-message">Note (optional)</Label><Textarea id="exchange-message" maxLength={2000} rows={3} value={message} onChange={event => setMessage(event.target.value)} placeholder="Tell the business what you would like to discuss." /></div>
      <label className="flex items-start gap-2 text-[11px] leading-5 text-muted">
        <input className="mt-1" type="checkbox" required checked={consent} onChange={event => setConsent(event.target.checked)} />
        <span>I choose to share these details with {businessName} so the business can respond about this exchange. This does not opt me into marketing. My details will not appear in public reviews. <a href="/privacy" className="text-brand underline">Privacy policy</a></span>
      </label>
      {messageState ? <p role="alert" className="rounded-lg bg-danger/10 p-2 text-xs text-danger">{messageState}</p> : null}
      <Button type="submit" className="w-full" disabled={pending || !consent || (!email.trim() && !phone.trim())}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} {pending ? "Saving..." : "Share my details"}
      </Button>
    </form>
  );
}
