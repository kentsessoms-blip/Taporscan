"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock3, ExternalLink, Link2, Loader2, RefreshCw, ShieldCheck, Star, Unlink } from "lucide-react";
import { Badge, Button, Card, Label } from "@/components/ui/primitives";
import { timeAgo, formatDate } from "@/lib/utils";

export type GoogleConnectionView = {
  status: "AUTHORIZED" | "CONNECTED" | "ERROR" | "DISCONNECTED";
  accountResource: string | null; accountName: string | null; locationResource: string | null; locationTitle: string | null;
  lastSyncedAt: string | null; syncError: string | null; reviewCount: number; averageRating: number | null; isSyncing: boolean;
};
export type GoogleAccountView = { resource: string; name: string; locations: { resource: string; title: string; website: string | null }[] };
export type GoogleReviewView = { resource: string; reviewer: string; anonymous: boolean; rating: number; comment: string; createdAt: string | null; reply: string | null; replyAt: string | null };
export type GoogleCacheView = { reviews: GoogleReviewView[]; lastSyncedAt: string; count: number; averageRating: number | null; cacheCount: number };
const ratings: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };

export function GoogleSyncManager(props: {
  businessId: string; businessName: string; oauthConfigured: boolean; syncEnabled: boolean;
  connection: GoogleConnectionView | null; cache: GoogleCacheView | null; googleMapsUrl: string;
  initialMessage?: string; initialError?: string;
}) {
  const router = useRouter();
  const [connection, setConnection] = useState(props.connection);
  const [oauthConfigured, setOAuthConfigured] = useState(props.oauthConfigured);
  const [syncEnabled, setSyncEnabled] = useState(props.syncEnabled);
  const [accounts, setAccounts] = useState<GoogleAccountView[]>([]);
  const [location, setLocation] = useState(props.connection?.locationResource ?? "");
  const [error, setError] = useState(props.initialError ?? "");
  const [message, setMessage] = useState(props.initialMessage ?? "");
  const [pending, setPending] = useState("");
  const [showReviews, setShowReviews] = useState(false);

  async function status() {
    const response = await fetch(`/api/integrations/google?businessId=${encodeURIComponent(props.businessId)}`);
    const result = await response.json() as { connection?: GoogleConnectionView | null; oauthConfigured?: boolean; syncEnabled?: boolean; error?: string };
    if (!response.ok) throw new Error(result.error ?? "Could not refresh Google status.");
    setConnection(result.connection ?? null); setOAuthConfigured(Boolean(result.oauthConfigured)); setSyncEnabled(Boolean(result.syncEnabled));
    setLocation(result.connection?.locationResource ?? "");
  }
  async function action(body: object, key: string) {
    setPending(key); setError(""); setMessage("");
    try {
      const response = await fetch("/api/integrations/google", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId: props.businessId, ...body }) });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Google connection failed.");
      setMessage(result.message ?? "Google connection updated."); await status(); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Google connection failed."); }
    finally { setPending(""); }
  }
  async function connect() {
    setPending("connect"); setError(""); setMessage("");
    try {
      const response = await fetch(`/api/integrations/google/connect?businessId=${encodeURIComponent(props.businessId)}`);
      const result = await response.json() as { authorizationUrl?: string; error?: string };
      if (!response.ok || !result.authorizationUrl) throw new Error(result.error ?? "Could not start Google authorization.");
      window.location.assign(result.authorizationUrl);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not start Google authorization."); setPending(""); }
  }
  async function loadAccounts() {
    setPending("accounts"); setError(""); setMessage("");
    try {
      const response = await fetch(`/api/integrations/google/accounts?businessId=${encodeURIComponent(props.businessId)}`);
      const result = await response.json() as { accounts?: GoogleAccountView[]; selectedLocation?: string | null; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not load Google locations.");
      setAccounts(result.accounts ?? []);
      if (!result.accounts?.length) setMessage("Google returned no accessible accounts. Check that your Google account manages a verified Business Profile.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load Google locations."); }
    finally { setPending(""); }
  }
  async function disconnect() {
    if (!window.confirm("Disconnect Google and permanently delete encrypted tokens and the temporary review copy? You can reconnect later.")) return;
    await action({ action: "disconnect" }, "disconnect");
    setAccounts([]); setShowReviews(false);
  }
  const busy = Boolean(pending);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-line bg-gradient-to-r from-brand-50/70 to-card p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-brand/10 bg-card font-display text-xl font-bold text-brand">G</span>
          <div><div className="flex flex-wrap items-center gap-2"><h2 className="font-display text-lg font-extrabold text-foreground">Google Business Profile</h2><Badge tone={connection?.status === "CONNECTED" ? "success" : connection?.status === "ERROR" ? "warning" : "neutral"}>{connection?.status ?? "NOT CONNECTED"}</Badge></div><p className="mt-1 max-w-2xl text-xs leading-5 text-muted">Authorized, read-only review synchronization. Google remains the source of truth; no reviews are republished, automatically answered, or added to TapScore.</p></div>
        </div>
        <div className="flex flex-wrap gap-2">
          {oauthConfigured && connection ? <Button size="sm" variant="outline" onClick={() => void connect()} disabled={busy}>Reconnect <Link2 className="h-3.5 w-3.5" /></Button> : null}
          {connection ? <Button size="sm" variant="ghost" onClick={() => void disconnect()} disabled={busy}><Unlink className="h-3.5 w-3.5" /> Disconnect</Button> : null}
        </div>
      </div>
      <div className="space-y-5 p-5">
        <div className="flex flex-wrap gap-2 text-[11px]"><span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 font-semibold text-muted"><ShieldCheck className="h-3.5 w-3.5 text-brand" /> AES-256-GCM encrypted tokens</span><span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 font-semibold text-muted"><Clock3 className="h-3.5 w-3.5 text-brand" /> Temporary copy expires in 30 days</span></div>
        {error ? <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger/5 p-4 text-xs leading-5 text-danger"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</div> : null}
        {message ? <div role="status" className="flex items-start gap-2 rounded-xl border border-success/20 bg-success/5 p-4 text-xs leading-5 text-success"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {message}</div> : null}
        {!oauthConfigured ? <div className="rounded-2xl border border-warning/20 bg-warning/5 p-5"><p className="text-sm font-bold text-foreground">Server configuration required</p><p className="mt-2 text-xs leading-6 text-muted">Google OAuth is not connected. Set <code className="break-all rounded bg-card px-1.5 py-0.5">GOOGLE_CLIENT_ID</code>, <code className="break-all rounded bg-card px-1.5 py-0.5">GOOGLE_CLIENT_SECRET</code>, <code className="break-all rounded bg-card px-1.5 py-0.5">INTEGRATION_ENCRYPTION_KEY</code>, and your public site URL. Follow the setup report for Google Cloud and API approval steps. Manual Google listing links remain available below.</p><a href="https://developers.google.com/my-business/content/prereqs" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand">Google API requirements <ExternalLink className="h-3 w-3" /></a></div> : null}
        {oauthConfigured && !connection ? <div className="flex flex-col gap-3 rounded-2xl border border-brand/15 bg-card p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold text-foreground">Give your review headquarters an authorized connection.</p><p className="mt-1 max-w-xl text-xs leading-5 text-muted">Sign in with the Google account that manages this business. We request only Business Profile management permission and a refresh token; no Gmail, Drive, or Calendar access. Connecting does not require publishing reviews.</p></div><Button onClick={() => void connect()} disabled={busy}>{pending === "connect" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />} Connect Google <ArrowRight className="h-4 w-4" /></Button></div> : null}
        {connection ? (
          <div className="rounded-2xl border border-line bg-card p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold text-foreground">{connection.locationTitle ?? "Choose an authorized location"}</p><p className="mt-1 text-[11px] text-muted">{connection.accountName ?? connection.accountResource ?? "Google account authorized"}{connection.lastSyncedAt ? ` · Last full sync ${timeAgo(connection.lastSyncedAt)}` : " · No full sync yet"}</p></div><Button variant="outline" size="sm" onClick={() => void loadAccounts()} disabled={busy}>{pending === "accounts" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Load authorized locations</Button></div>
            {accounts.length ? <form className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={(event) => { event.preventDefault(); const [accountResource] = location.split("/locations/"); if (location) void action({ action: "select_location", accountResource, locationResource: location }, "location"); }}>
              <div className="flex-1"><Label htmlFor="google-location">Verified Google location</Label><select id="google-location" value={location} onChange={(event) => setLocation(event.target.value)} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-foreground" required><option value="">Select a location</option>{accounts.map((account) => <optgroup key={account.resource} label={account.name}>{account.locations.map((item) => <option key={item.resource} value={item.resource}>{item.title}</option>)}</optgroup>)}</select></div><Button type="submit" disabled={busy || !location}>Save location</Button>
            </form> : <p className="mt-3 text-[11px] leading-5 text-muted">Load locations to replace a moved or renamed listing. A location must be accessible to the connected Google account and verified in Google.</p>}
          </div>
        ) : null}
        {connection && !syncEnabled ? <div className="rounded-xl border border-warning/20 bg-warning/5 p-4 text-xs leading-6 text-muted"><strong className="text-foreground">Synchronization is disabled until API approval is active.</strong> After Google approves this Cloud project and enables the Business Information and v4 Reviews APIs, set <code>GOOGLE_REVIEW_SYNC_ENABLED=true</code> on your server. OAuth alone does not grant API access. Quota of 0 QPM means the project is not approved.</div> : null}
        {connection ? <div className="flex flex-wrap items-center gap-3"><Button onClick={() => void action({ action: "sync" }, "sync")} disabled={busy || !connection.locationResource || !syncEnabled}>{pending === "sync" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} {pending === "sync" ? "Synchronizing Google reviews..." : "Sync Google reviews"}</Button><Button variant="outline" onClick={() => setShowReviews(!showReviews)}>{showReviews ? "Hide" : "View"} temporary Google reviews</Button><a href={props.googleMapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-brand">Find on Google <ExternalLink className="h-3 w-3" /></a></div> : null}
        {connection?.syncError ? <p className="rounded-xl bg-warning/5 p-3 text-[11px] leading-5 text-muted"><strong className="text-foreground">Sync status:</strong> {connection.syncError}</p> : null}
        <p className="text-[10px] leading-5 text-muted">Google API policies prohibit permanent storage or public republishing of review content outside its Business Profile project. This feature therefore keeps an owner-scoped, encrypted performance copy for no more than 30 days and purges expired data. Text and ratings remain unchanged; the view is not indexed and is not included in TapOrScan’s rating, review count, or TapScore. Google listing links and first-party customer reviews remain separate. Google is not a TapOrScan partner or endorser.</p>
      </div>
      {showReviews ? <div className="border-t border-line bg-surface/40 p-5">
        {!props.cache ? <p className="py-6 text-center text-xs leading-6 text-muted">No fresh authorized Google view is available. Select your verified location and run synchronization after API access is enabled. There are no imported or fabricated reviews.</p> : <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-display text-base font-extrabold text-foreground">Google reviews · temporary view</h3><p className="mt-1 text-[11px] text-muted">Synced {formatDate(props.cache.lastSyncedAt)} · {props.cache.cacheCount} of {props.cache.count} Google reviews copied · Average {props.cache.averageRating ?? "—"} (Google)</p></div><Badge tone="warning">Not TapScore</Badge></div>{props.cache.reviews.length === 0 ? <p className="text-xs text-muted">Google returned no reviews for this location. This does not mean the business has no first-party TapOrScan reviews.</p> : props.cache.reviews.map((review) => <article key={review.resource} className="rounded-2xl border border-line bg-card p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-foreground">{review.reviewer}</p><p className="text-[10px] text-muted">{review.createdAt ? formatDate(review.createdAt) : "Google review"} · Original Google content</p></div><span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">{review.rating}<Star className="h-3.5 w-3.5 fill-current" /></span></div><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">{review.comment || "Rating only; Google provided no comment."}</p>{review.reply ? <div className="mt-3 rounded-xl border-l-2 border-brand bg-brand-50/40 p-3"><p className="text-[10px] font-bold uppercase tracking-wide text-brand">Owner reply on Google</p><p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-foreground">{review.reply}</p><p className="mt-1 text-[10px] text-muted">{review.replyAt ? formatDate(review.replyAt) : ""}</p></div> : null}</article>)}</div>}
      </div> : null}
    </Card>
  );
}

export function starRatingNumber(value: string) { return ratings[value] ?? 0; }
