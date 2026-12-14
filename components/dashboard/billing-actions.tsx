"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function BillingActions({ businessId, plan, status }: { businessId: string; plan: string; status: string | null }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upgrade(target: "PRO") {
    setPending(target);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/checkout/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "subscription", plan: target, businessId }),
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

  async function cancel() {
    if (!window.confirm("Cancel the paid plan? The business will return to the free plan.")) return;
    setPending("cancel");
    setError(null);
    try {
      const response = await fetch("/api/billing/cancel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId }) });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not cancel the subscription.");
      setMessage(data.message ?? "Subscription canceled.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not cancel the subscription.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      <div className={`rounded-2xl border p-4 ${plan === "PRO" ? "border-brand bg-brand-50/50 dark:bg-brand/10" : "border-line bg-card"}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-foreground">Business Pro</p>
            <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">$39.99<span className="text-xs font-medium text-muted">/mo</span></p>
          </div>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand dark:bg-brand/10">No setup fee</span>
        </div>
        <p className="mt-2 text-[11px] leading-5 text-muted">Every review channel, AI replies, full TapScore, reputation analytics, digital card, five QR/NFC tags, visibility history, and advertising tools.</p>
        {status === "included" ? <p className="mt-3 text-xs font-bold text-brand">Included with your primary location</p> : plan === "PRO" ? <p className="mt-3 text-xs font-bold text-brand">Current plan</p> : plan === "BUSINESS" ? <p className="mt-3 text-xs font-bold text-brand">Enterprise (legacy) customer — contact us before changing plans.</p> : <Button type="button" size="sm" className="mt-3 w-full" onClick={() => upgrade("PRO")} disabled={Boolean(pending)}>{pending === "PRO" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />} Upgrade to Business Pro</Button>}
      </div>
      {plan !== "FREE" && status !== "included" ? <button type="button" onClick={cancel} disabled={Boolean(pending)} className="mt-3 text-[11px] font-semibold text-muted underline hover:text-danger disabled:opacity-50">{pending === "cancel" ? "Canceling..." : "Cancel subscription"}</button> : null}
      {message ? <p className="mt-3 rounded-lg bg-success/10 px-3 py-2 text-[11px] font-semibold text-success">{message}</p> : null}
      {error ? <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-[11px] font-semibold text-danger">{error}</p> : null}
    </div>
  );
}
