"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function BillingActions({ businessId, plan }: { businessId: string; plan: string }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upgrade(target: "PRO" | "BUSINESS") {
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
      <div className="grid gap-3 sm:grid-cols-2">
        <div className={`rounded-2xl border p-4 ${plan === "PRO" ? "border-brand bg-brand-50/50 dark:bg-brand/10" : "border-line bg-card"}`}>
          <p className="text-sm font-extrabold text-foreground">Pro</p>
          <p className="font-display text-2xl font-extrabold text-foreground">$79<span className="text-xs font-medium text-muted">/mo</span></p>
          <p className="mt-1 text-[11px] leading-5 text-muted">Unlimited replies, AI tools, digital card, five tags, verification.</p>
          {plan === "PRO" ? <p className="mt-3 text-xs font-bold text-brand">Current plan</p> : <Button type="button" size="sm" className="mt-3 w-full" onClick={() => upgrade("PRO")} disabled={Boolean(pending)}>{pending === "PRO" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />} Upgrade to Pro</Button>}
        </div>
        <div className={`rounded-2xl border p-4 ${plan === "BUSINESS" ? "border-brand bg-brand-50/50 dark:bg-brand/10" : "border-line bg-card"}`}>
          <p className="text-sm font-extrabold text-foreground">Business</p>
          <p className="font-display text-2xl font-extrabold text-foreground">$199<span className="text-xs font-medium text-muted">/mo</span></p>
          <p className="mt-1 text-[11px] leading-5 text-muted">Team access, ad tools, visibility report, priority verification.</p>
          {plan === "BUSINESS" ? <p className="mt-3 text-xs font-bold text-brand">Current plan</p> : <Button type="button" size="sm" className="mt-3 w-full" onClick={() => upgrade("BUSINESS")} disabled={Boolean(pending)}>{pending === "BUSINESS" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />} Upgrade to Business</Button>}
        </div>
      </div>
      {plan !== "FREE" ? <button type="button" onClick={cancel} disabled={Boolean(pending)} className="mt-3 text-[11px] font-semibold text-muted underline hover:text-danger disabled:opacity-50">{pending === "cancel" ? "Canceling..." : "Cancel subscription"}</button> : null}
      {message ? <p className="mt-3 rounded-lg bg-success/10 px-3 py-2 text-[11px] font-semibold text-success">{message}</p> : null}
      {error ? <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-[11px] font-semibold text-danger">{error}</p> : null}
    </div>
  );
}
