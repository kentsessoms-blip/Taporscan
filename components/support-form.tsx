"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button, Input, Label, Textarea } from "@/components/ui/primitives";

type Mode = "contact" | "dispute";

export function SupportForm({ mode }: { mode: Mode }) {
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, type: mode }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not send your message.");
      setDone(true);
      event.currentTarget.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send your message.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-success/20 bg-success/5 p-6">
        <CheckCircle2 className="h-8 w-8 text-success" />
        <h3 className="mt-3 font-display text-lg font-extrabold text-foreground">We have your request.</h3>
        <p className="mt-2 text-sm leading-6 text-muted">
          {mode === "dispute"
            ? "A moderator will review the evidence and respond by email. We may ask for more documentation. The listing stays live while we investigate unless there is an immediate safety concern."
            : "A member of the team will reply to the email you provided. For urgent trust or safety issues, email trust@taporscan.app directly."}
        </p>
        <button type="button" onClick={() => setDone(false)} className="mt-4 text-sm font-bold text-brand hover:underline">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line bg-card p-6 shadow-soft">
      {mode === "contact" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="name">Your name</Label><Input id="name" name="name" required placeholder="Jordan Lee" /></div>
          <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required placeholder="you@company.com" /></div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="businessName">Business name</Label><Input id="businessName" name="businessName" required placeholder="North Bay Dental" /></div>
            <div><Label htmlFor="email">Work email</Label><Input id="email" name="email" type="email" required placeholder="you@company.com" /></div>
          </div>
          <div><Label htmlFor="profileUrl">Profile or review URL</Label><Input id="profileUrl" name="profileUrl" placeholder="https://taporscan.app/business/..." /></div>
          <div>
            <Label htmlFor="reason">What are you disputing?</Label>
            <select id="reason" name="reason" required className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10">
              <option value="">Select a reason</option>
              <option>A review that is fake or not about my business</option>
              <option>A review that contains private or defamatory information</option>
              <option>Someone is impersonating my business</option>
              <option>A false verification claim</option>
              <option>Something else</option>
            </select>
          </div>
        </>
      )}
      {mode === "contact" ? (
        <div>
          <Label htmlFor="topic">Topic</Label>
          <select id="topic" name="topic" required className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10">
            <option value="">Select a topic</option>
            <option>General question</option>
            <option>Business verification</option>
            <option>Billing and subscriptions</option>
            <option>Ads and sponsorships</option>
            <option>Press and partnerships</option>
            <option>Report a problem</option>
          </select>
        </div>
      ) : (
        <div><Label htmlFor="evidenceUrl">Evidence link (optional)</Label><Input id="evidenceUrl" name="evidenceUrl" placeholder="Link to a document, screenshot, or order record" /></div>
      )}
      <div>
        <Label htmlFor="details">{mode === "dispute" ? "What happened?" : "How can we help?"}</Label>
        <Textarea id="details" name="details" required minLength={20} rows={5} placeholder={mode === "dispute" ? "Include dates, the review text, and any records that show what happened." : "Tell us what you are trying to do and where you got stuck."} />
      </div>
      {error ? <p className="rounded-xl bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">{error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full sm:w-auto">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {mode === "dispute" ? "Submit dispute" : "Send message"}
      </Button>
      <p className="text-[11px] leading-5 text-muted">By submitting, you confirm the information is accurate and consent to us contacting you about this request. See our <a href="/privacy" className="font-semibold text-brand hover:underline">privacy policy</a>.</p>
    </form>
  );
}
