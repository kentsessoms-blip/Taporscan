"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, Check, Copy, Globe2, Loader2, Mail, MessageSquare, RefreshCw, ShieldCheck, X } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import type { ClaimSummary } from "@/lib/claims";

type Verification = { token: string; txtName: string; txtValue: string; expiresAt: string };
type ClaimData = { business: { id: string; slug: string; name: string }; claim: ClaimSummary | null; emailAvailable: boolean; phoneAvailable: boolean; websiteAvailable: boolean };
const channels = [
  { key: "DOMAIN", title: "Business website", copy: "Add a temporary DNS TXT record. No website changes or email needed.", icon: Globe2 },
  { key: "EMAIL", title: "Business email", copy: "Receive a one-time code at the email already on the listing.", icon: Mail },
  { key: "PHONE", title: "Business phone", copy: "Receive a code by SMS at the number already on the listing.", icon: MessageSquare },
] as const;
type Channel = (typeof channels)[number]["key"];

export function ClaimFlow({ businessId, businessName }: { businessId: string; businessName: string }) {
  const [data, setData] = useState<ClaimData | null>(null);
  const [channel, setChannel] = useState<Channel>("DOMAIN");
  const [verification, setVerification] = useState<Verification | null>(null);
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch(`/api/claims?businessId=${encodeURIComponent(businessId)}`);
      const result = await response.json() as ClaimData & { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not load this ownership request.");
      setData(result);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load claim status."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, [businessId]);
  async function post(url: string, body: object) {
    setPending(true); setError(""); setMessage("");
    try {
      const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json() as { message?: string; error?: string; verification?: Verification | null };
      if (!response.ok) throw new Error(result.error ?? "The request could not be completed.");
      setVerification(result.verification ?? null);
      setMessage(result.message ?? "Ownership request updated.");
      setToken("");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "The request could not be completed."); }
    finally { setPending(false); }
  }
  async function copy(value: string, key: string) {
    try { await navigator.clipboard.writeText(value); setCopied(key); setTimeout(() => setCopied(""), 2000); }
    catch { setError("Copy is unavailable. Select the code and copy it manually."); }
  }
  async function start(event: React.FormEvent) {
    event.preventDefault();
    await post("/api/claims", { businessId, channel });
  }
  const claim = data?.claim;
  const available: Record<Channel, boolean> = { DOMAIN: data?.websiteAvailable ?? false, EMAIL: data?.emailAvailable ?? false, PHONE: data?.phoneAvailable ?? false };
  const active = claim && ["PENDING", "VERIFIED"].includes(claim.status);
  const selected = channels.find((item) => item.key === channel)!;

  return (
    <div className="space-y-5">
      <Card className="p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand"><Building2 className="h-5 w-5" /></span>
          <div><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">Claim your listing</p><h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{businessName}</h1><p className="mt-2 text-sm leading-6 text-muted">Prove that you control the business contact already on this profile. Admin review follows verification; a claim alone does not grant access.</p></div>
        </div>
        {loading ? <div className="mt-8 flex items-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Checking ownership status...</div> : null}
        {error ? <div role="alert" className="mt-5 rounded-xl border border-danger/20 bg-danger/5 p-4 text-sm text-danger">{error}</div> : null}
        {message ? <div role="status" className="mt-5 rounded-xl border border-success/20 bg-success/5 p-4 text-sm text-success">{message}</div> : null}
        {!loading && claim ? (
          <div className="mt-6 rounded-2xl border border-line bg-surface/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-2 text-sm font-bold text-foreground">{claim.status === "APPROVED" ? <BadgeCheck className="h-4 w-4 text-success" /> : <ShieldCheck className="h-4 w-4 text-brand" />} Request status: {claim.status.replace("_", " ")}</p><span className="text-[11px] text-muted">{claim.channel}</span></div>
            <p className="mt-2 text-xs leading-5 text-muted">{claim.status === "PENDING" ? "Complete the one-time ownership proof below. After it succeeds, an admin reviews the request before owner access is assigned." : claim.status === "VERIFIED" ? "Control of the business contact is verified. An administrator must approve the claim before you can manage this listing." : claim.status === "APPROVED" ? "Your ownership was approved. The business is now in your workspace." : claim.status === "REJECTED" ? "The request was not approved. Review support guidance or submit new proof if the profile contact has changed." : "This request is no longer active. You may start a new request."}</p>
            {claim.status === "PENDING" ? (
              <>
                {claim.deliveryStatus === "FAILED" ? <p className="mt-3 rounded-lg bg-warning/10 p-3 text-xs leading-5 text-muted">Code delivery failed. The request remains unverified. Ask an administrator for a manual proof review or use the website DNS method in a new request.</p> : null}
                {claim.channel === "DOMAIN" && verification ? (
                  <div className="mt-4 space-y-3 rounded-xl border border-brand/15 bg-card p-4">
                    <p className="text-xs font-bold text-foreground">1. Create a DNS TXT record</p>
                    <div><p className="text-[10px] font-bold uppercase tracking-wide text-muted">Host / name</p><div className="mt-1 flex items-center gap-2"><code className="min-w-0 break-all rounded-lg bg-surface px-3 py-2 text-xs text-foreground">{verification.txtName}</code><button type="button" onClick={() => copy(verification.txtName, "name")} className="shrink-0 rounded-lg p-2 text-brand hover:bg-brand-50" aria-label="Copy DNS host">{copied === "name" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}</button></div></div>
                    <div><p className="text-[10px] font-bold uppercase tracking-wide text-muted">TXT value</p><div className="mt-1 flex items-start gap-2"><code className="min-w-0 break-all rounded-lg bg-surface px-3 py-2 text-xs text-foreground">{verification.txtValue}</code><button type="button" onClick={() => copy(verification.txtValue, "value")} className="shrink-0 rounded-lg p-2 text-brand hover:bg-brand-50" aria-label="Copy DNS TXT value">{copied === "value" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}</button></div></div>
                    <p className="text-[11px] leading-5 text-muted">2. Wait for DNS propagation, then verify. The code expires {new Date(verification.expiresAt).toLocaleString()}. DNS may take longer; generate a fresh code if needed.</p>
                  </div>
                ) : null}
                {claim.channel === "DOMAIN" && !verification ? <p className="mt-3 text-xs leading-5 text-muted">Your DNS code is shown only when generated. Refresh it to generate a new value and replace the old record.</p> : null}
                <form className="mt-4 space-y-3" onSubmit={(event) => { event.preventDefault(); void post(`/api/claims/${claim.id}`, { action: "verify", token }); }}>
                  <Label htmlFor="claim-proof">{claim.channel === "DOMAIN" ? "Ownership code from your TXT record" : "One-time code from your business email or SMS"}</Label>
                  <Input id="claim-proof" value={token} onChange={(event) => setToken(event.target.value)} required minLength={8} maxLength={80} autoComplete="one-time-code" placeholder="XXXX-XXXX-XXXX-XXXX" />
                  <div className="flex flex-wrap gap-2"><Button type="submit" disabled={pending}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />} Verify ownership</Button>{claim.channel === "DOMAIN" ? <Button type="button" variant="outline" disabled={pending} onClick={() => void post(`/api/claims/${claim.id}`, { action: "regenerate_domain" })}><RefreshCw className="h-4 w-4" /> Refresh DNS code</Button> : null}</div>
                </form>
              </>
            ) : null}
            {claim.status === "APPROVED" ? <Link href={`/dashboard?business=${claim.businessId}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand">Open business dashboard <ArrowRight className="h-4 w-4" /></Link> : null}
            {active ? <button type="button" disabled={pending} onClick={() => void post(`/api/claims/${claim.id}`, { action: "cancel" })} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-danger"><X className="h-3.5 w-3.5" /> Cancel request</button> : <button type="button" disabled={pending} onClick={() => { setData(null); setMessage(""); setError(""); void load(); }} className="mt-4 text-xs font-bold text-brand">Start another request <ArrowRight className="ml-1 inline h-3 w-3" /></button>}
          </div>
        ) : null}
        {!loading && !claim && !data ? <Button className="mt-6" variant="outline" onClick={() => void load()}>Retry status <RefreshCw className="h-4 w-4" /></Button> : null}
        {!loading && data && !claim ? (
          <form className="mt-6 space-y-5" onSubmit={start}>
            <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-3">{channels.map((item) => {
              const enabled = available[item.key];
              return <label key={item.key} className={`relative cursor-pointer rounded-2xl border p-4 transition ${channel === item.key ? "border-brand bg-brand-50/60 ring-2 ring-brand/10" : "border-line bg-card"} ${!enabled ? "cursor-not-allowed opacity-50" : "hover:border-brand/30"}`}>
                <input type="radio" name="claim-channel" value={item.key} checked={channel === item.key} onChange={() => setChannel(item.key)} disabled={!enabled} className="sr-only" />
                <item.icon className={`h-5 w-5 ${channel === item.key ? "text-brand" : "text-muted"}`} /><p className="mt-3 text-sm font-bold text-foreground">{item.title}</p><p className="mt-1 text-[11px] leading-5 text-muted">{item.copy}</p><p className="mt-2 text-[10px] font-semibold text-brand">{enabled ? channel === item.key ? "Selected" : "Choose method" : "Not available on listing"}</p>
              </label>;
            })}</fieldset>
            <p className="text-xs leading-6 text-muted">Proof is sent only to the contact already published on this listing. You cannot choose a different phone number or email. Codes expire after 30 minutes, allow five attempts, and are stored only as one-way hashes. DNS verification checks a public TXT record and never loads your website.</p>
            <Button type="submit" disabled={pending || !available[selected.key]}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <selected.icon className="h-4 w-4" />} {pending ? "Creating proof..." : "Start ownership verification"}<ArrowRight className="h-4 w-4" /></Button>
          </form>
        ) : null}
      </Card>
      <div className="flex items-start gap-3 rounded-2xl border border-line bg-card p-5"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" /><div><p className="text-sm font-bold text-foreground">Existing owners are protected</p><p className="mt-1 text-xs leading-5 text-muted">Demo profiles and already-managed listings cannot be claimed. A verified claim assigns one owner; additional access must be granted through Team access. Ownership evidence is recorded in the audit trail and the public badge is updated only after approval.</p></div></div>
    </div>
  );
}
