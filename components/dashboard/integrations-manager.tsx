"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Link2, Loader2, Mail, MessageSquare, ShieldAlert, Unlink } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { getPlatformBrand } from "@/lib/platform-brands";
import { timeAgo } from "@/lib/utils";

export type IntegrationRow = {
  id: string;
  platform: string;
  status: string;
  accountName: string | null;
  accountUrl: string | null;
  scopes: string | null;
  lastSyncedAt: string | null;
  syncError: string | null;
};

export type NotificationRow = {
  id: string;
  channel: string;
  kind: string;
  recipient: string;
  status: string;
  error: string | null;
  createdAt: string;
};

export type PlatformOption = {
  key: string;
  name: string;
  auth: string;
  note: string;
  docsUrl: string;
  apiConfigured: boolean;
};

export function IntegrationsManager({
  businessId,
  platforms,
  integrations,
  notifications,
  emailReady,
  smsReady,
  encryptionReady,
}: {
  businessId: string;
  platforms: PlatformOption[];
  integrations: IntegrationRow[];
  notifications: NotificationRow[];
  emailReady: boolean;
  smsReady: boolean;
  encryptionReady: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [platform, setPlatform] = useState(platforms[0]?.key ?? "google");
  const [accountUrl, setAccountUrl] = useState("");
  const [accountName, setAccountName] = useState("");
  const [pending, setPending] = useState(false);

  const byPlatform = new Map(integrations.map((row) => [row.platform, row]));

  async function link(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/integrations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId, platform, accountUrl, accountName }) });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not link listing.");
      toast({ title: "Listing linked", description: data.message, tone: "success" });
      setAccountUrl("");
      setAccountName("");
      router.refresh();
    } catch (error) {
      toast({ title: "Could not link listing", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  }

  async function disconnect(key: string) {
    if (!window.confirm("Disconnect this platform from your Review HQ?")) return;
    const response = await fetch("/api/integrations", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId, platform: key }) });
    if (response.ok) { toast({ title: "Platform disconnected", tone: "success" }); router.refresh(); }
    else toast({ title: "Could not disconnect platform", tone: "error" });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className={`p-4 ${emailReady ? "border-success/25 bg-success/5" : "border-warning/25 bg-warning/5"}`}><p className="flex items-center gap-1.5 text-xs font-bold text-foreground"><Mail className="h-3.5 w-3.5" /> Email delivery</p><p className="mt-1 text-[11px] text-muted">{emailReady ? "Resend is configured." : "Not configured. Set RESEND_API_KEY and EMAIL_FROM."}</p></Card>
        <Card className={`p-4 ${smsReady ? "border-success/25 bg-success/5" : "border-warning/25 bg-warning/5"}`}><p className="flex items-center gap-1.5 text-xs font-bold text-foreground"><MessageSquare className="h-3.5 w-3.5" /> SMS delivery</p><p className="mt-1 text-[11px] text-muted">{smsReady ? "Twilio is configured." : "Not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER."}</p></Card>
        <Card className={`p-4 ${encryptionReady ? "border-success/25 bg-success/5" : "border-warning/25 bg-warning/5"}`}><p className="flex items-center gap-1.5 text-xs font-bold text-foreground"><ShieldAlert className="h-3.5 w-3.5" /> Token encryption</p><p className="mt-1 text-[11px] text-muted">{encryptionReady ? "AES-256-GCM key is configured." : "Set INTEGRATION_ENCRYPTION_KEY before storing API tokens."}</p></Card>
      </div>

      <Card className="p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-foreground"><Link2 className="h-4 w-4 text-brand" /> Link a review platform</h2>
        <p className="mt-1 text-xs leading-5 text-muted">Manual links keep every platform in one Review HQ and let customers jump straight to the right review page. Authorized API connections require each platform's developer approval; until credentials are configured, a manual listing link is the honest, working option.</p>
        <form onSubmit={link} className="mt-4 grid gap-3 sm:grid-cols-2">
          <div><Label htmlFor="integration-platform">Platform</Label><select id="integration-platform" value={platform} onChange={(event) => setPlatform(event.target.value)} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm">{platforms.map((item) => <option key={item.key} value={item.key}>{item.name}{item.apiConfigured ? " · API credentials detected" : ""}</option>)}</select></div>
          <div><Label htmlFor="integration-name">Listing name (optional)</Label><Input id="integration-name" value={accountName} onChange={(event) => setAccountName(event.target.value)} placeholder="Your business on this platform" /></div>
          <div className="sm:col-span-2"><Label htmlFor="integration-url">Public listing or review URL</Label><Input id="integration-url" type="url" value={accountUrl} onChange={(event) => setAccountUrl(event.target.value)} required placeholder="https://..." /></div>
          <div className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />} {pending ? "Linking..." : "Link listing"}</Button></div>
        </form>
      </Card>

      <div>
        <h2 className="font-display text-lg font-extrabold text-foreground">Platform connections</h2>
        <p className="mt-1 text-xs text-muted">Status reflects what is actually connected. A manual link is labeled as a manual link; it does not pretend to be an API sync.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {platforms.map((item) => {
            const row = byPlatform.get(item.key);
            const brand = getPlatformBrand(item.name);
            return (
              <Card key={item.key} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-extrabold" style={{ color: brand.color === "#FFFFFF" ? "#111" : brand.color, backgroundColor: brand.tint, border: `1px solid ${brand.border}` }}>{brand.mark}</span><div><p className="text-xs font-bold text-foreground">{item.name}</p><p className="text-[9px] font-semibold text-muted">{item.auth === "manual" ? "Manual listing" : item.apiConfigured ? "API credentials ready" : "API approval required"}</p></div></div>
                  {row ? <span className="rounded-full bg-success/10 px-2 py-0.5 text-[9px] font-extrabold uppercase text-success">Linked</span> : null}
                </div>
                <p className="mt-3 text-[10px] leading-4 text-muted">{item.note}</p>
                {row ? (
                  <div className="mt-3 rounded-lg bg-surface p-2">
                    <p className="truncate text-[10px] font-semibold text-foreground">{row.accountName ?? item.name}</p>
                    {row.accountUrl ? <a href={row.accountUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold text-brand">Open listing <ExternalLink className="h-2.5 w-2.5" /></a> : null}
                    <div className="mt-2 flex items-center justify-between"><span className="text-[9px] text-muted">{row.lastSyncedAt ? `Checked ${timeAgo(row.lastSyncedAt)}` : "Manual link"}</span><button type="button" onClick={() => disconnect(item.key)} className="inline-flex items-center gap-1 text-[9px] font-bold text-muted hover:text-danger"><Unlink className="h-2.5 w-2.5" /> Unlink</button></div>
                  </div>
                ) : <a href={item.docsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[9px] font-bold text-muted hover:text-brand">Provider requirements <ExternalLink className="h-2.5 w-2.5" /></a>}
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-line p-5"><h2 className="font-display text-lg font-extrabold text-foreground">Recent delivery log</h2><p className="mt-1 text-xs text-muted">Every review alert, invitation, lead alert, and report is recorded with its real provider status.</p></div>
        <div className="divide-y divide-line">
          {notifications.length === 0 ? <p className="p-5 text-center text-xs text-muted">No notifications sent yet.</p> : notifications.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center gap-2 p-4">
              <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${item.status === "SENT" ? "bg-success/10 text-success" : item.status === "FAILED" ? "bg-danger/10 text-danger" : "bg-surface text-muted"}`}>{item.status}</span>
              <span className="text-[10px] font-bold text-foreground">{item.kind.replace("_", " ").toLowerCase()}</span>
              <span className="text-[10px] text-muted">{item.channel} → {item.recipient} · {timeAgo(item.createdAt)}</span>
              {item.error ? <span className="w-full text-[9px] leading-4 text-danger">{item.error}</span> : null}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
