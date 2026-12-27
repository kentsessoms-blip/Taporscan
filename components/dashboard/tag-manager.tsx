"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Loader2, Plus, QrCode, ScanLine } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { CopyButton } from "@/components/trackers";
import type { ScanTag } from "@/lib/db/schema";
import type { ActivationState } from "@/lib/tap-credentials";
type ManagedTag = ScanTag & { activationState: ActivationState | null };
import { formatDate } from "@/lib/utils";

export function TagManager({ businessId, tags, baseUrl }: { businessId: string; tags: ManagedTag[]; baseUrl: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);
  const [newSecret, setNewSecret] = useState<{ label: string; secret: string } | null>(null);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newSecret && !window.confirm("Close the previous private code? It will not be shown again.")) return;
    setNewSecret(null);
    setPending(true);
    setError(null);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          label: String(form.get("label") ?? ""),
          type: String(form.get("type") ?? "QR"),
          destination: String(form.get("destination") ?? "PROFILE"),
        }),
      });
      const data = (await response.json()) as { error?: string; activationSecret?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not create the tag.");
      if (data.activationSecret) setNewSecret({ label: String(form.get("label") ?? "New tag"), secret: data.activationSecret });
      formElement.reset();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create the tag.");
    } finally {
      setPending(false);
    }
  }

  async function action(tag: ManagedTag, body: Record<string, unknown>, activate = false) {
    setToggling(tag.id);
    setError(null);
    try {
      const response = await fetch(`/api/tags/${tag.id}${activate ? "/activate" : ""}`, {
        method: activate ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update the tag.");
      if (activate) setNewSecret(null);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update the tag.");
    } finally { setToggling(null); }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <Card className="p-5">
        <h2 className="font-display text-base font-extrabold text-foreground">Create a tag</h2>
        <p className="mt-1 text-xs leading-5 text-muted">Each new tag gets its own public link and private one-time activation code. Program NFC tags with the public URL only.</p>
        <form onSubmit={create} className="mt-4 space-y-3">
          <div><Label htmlFor="label">Label</Label><Input id="label" name="label" required maxLength={120} placeholder="Front counter" /></div>
          <div>
            <Label htmlFor="type">Type</Label>
            <select id="type" name="type" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50">
              <option value="QR">QR code</option>
              <option value="NFC">NFC card or sticker</option>
            </select>
          </div>
          <div>
            <Label htmlFor="destination">Destination</Label>
            <select id="destination" name="destination" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50">
              <option value="PROFILE">Business profile</option>
              <option value="REVIEW">Review form</option>
              <option value="CARD">Digital card</option>
            </select>
          </div>
          {error ? <p className="rounded-lg bg-danger/10 px-3 py-2 text-[11px] font-semibold text-danger">{error}</p> : null}
          <Button type="submit" disabled={pending} className="w-full">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Create tag</Button>
        </form>
        {newSecret ? <div role="status" className="mt-4 rounded-xl border border-warning/30 bg-warning/10 p-3">
          <p className="text-xs font-bold">Private activation code for {newSecret.label}</p>
          <p className="mt-2 break-all font-mono text-sm">{newSecret.secret}</p>
          <p className="mt-1 text-xs text-muted">Save it securely now. It will not be displayed again. Never print this on the public card or encode it in the QR/NFC link.</p>
          <div className="mt-2 flex items-center gap-2"><CopyButton value={newSecret.secret} label="Copy private code" /><button type="button" onClick={() => setNewSecret(null)} className="text-xs font-bold">Dismiss</button></div>
        </div> : null}
        <div className="mt-5 rounded-xl bg-surface p-3">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted">How NFC works</p>
          <p className="mt-1 text-[10px] leading-4 text-muted">Program the tag with the short URL using any NFC writer app. The tag stays static; change its destination or pause it here without reprinting.</p>
        </div>
      </Card>

      <div className="space-y-3">
        {tags.length === 0 ? (
          <Card className="p-10 text-center">
            <ScanLine className="mx-auto h-6 w-6 text-muted/50" />
            <p className="mt-2 text-sm font-bold text-foreground">No tags yet.</p>
            <p className="mt-1 text-xs text-muted">Create a review QR for the counter, a profile tag for a window, or an NFC card for the owner.</p>
          </Card>
        ) : tags.map((tag) => {
          const url = `${baseUrl}/s/${tag.code}`;
          const pendingActivation = tag.activationState === "PENDING";
          const retired = tag.activationState === "LOST";
          return (
            <Card key={tag.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/tags/${tag.id}/qr`} alt={`QR code for ${tag.label}`} width={76} height={76} className="h-[76px] w-[76px] rounded-lg border border-line" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-foreground">{tag.label}</p>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-muted">{tag.type}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${tag.active ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>{retired ? "Retired" : pendingActivation ? "Awaiting activation" : tag.active ? "Active" : "Paused"}</span>
                </div>
                <p className="mt-0.5 text-[10px] text-muted">{tag.destination.toLowerCase()} · {tag.scans} scans · created {formatDate(tag.createdAt)}</p>
                <p className="mt-1 break-all font-mono text-[10px] text-muted">{url.replace(/^https?:\/\//, "")}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <CopyButton value={url} label="Copy link" />
                <a href={`/api/tags/${tag.id}/qr`} className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-xs font-semibold text-foreground hover:bg-surface"><Download className="h-3.5 w-3.5" /> PNG</a>
                {pendingActivation ? <form className="flex flex-wrap items-center gap-1.5" onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const secret = String(new FormData(form).get("activationCode") ?? "");
                  form.reset();
                  void action(tag, { secret }, true);
                }}><Input name="activationCode" type="password" maxLength={64} minLength={32} required autoComplete="off" placeholder="Private activation code" aria-label="Private activation code" className="max-w-[190px]" /><Button type="submit" disabled={toggling === tag.id} size="sm">Activate</Button></form> : !retired ? <button type="button" onClick={() => void action(tag, { active: !tag.active })} disabled={toggling === tag.id} className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-xs font-semibold text-muted hover:bg-surface disabled:opacity-50">
                  {toggling === tag.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <QrCode className="h-3.5 w-3.5" />} {tag.active ? "Pause" : "Resume"}
                </button> : null}
                {!retired ? <button type="button" disabled={toggling === tag.id} onClick={() => {
                  if (window.confirm("Retire this lost tag permanently? The printed link will stop opening the business profile. You can issue a replacement.")) void action(tag, { markLost: true });
                }} className="text-xs font-bold text-danger disabled:opacity-50">Report lost</button> : null}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
