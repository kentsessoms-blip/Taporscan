"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Loader2, Plus, QrCode, ScanLine } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { CopyButton } from "@/components/trackers";
import type { ScanTag } from "@/lib/db/schema";
import { formatDate } from "@/lib/utils";
import { publicCardUrl } from "@/lib/card-contacts";

export function TagManager({ businessId, tags, baseUrl }: { businessId: string; tags: ScanTag[]; baseUrl: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not create the tag.");
      formElement.reset();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create the tag.");
    } finally {
      setPending(false);
    }
  }

  async function toggle(tag: ScanTag) {
    setToggling(tag.id);
    await fetch(`/api/tags/${tag.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !tag.active }),
    });
    setToggling(null);
    router.refresh();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <Card className="p-5">
        <h2 className="font-display text-base font-extrabold text-foreground">Create a tag</h2>
        <p className="mt-1 text-xs leading-5 text-muted">Each tag gets a short code and a QR image. NFC tags can be programmed with the same URL.</p>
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
          const url = publicCardUrl(baseUrl, `/s/${tag.code}`);
          return (
            <Card key={tag.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {url ? <img src={`/api/tags/${tag.id}/qr`} alt={`QR code for ${tag.label}`} width={76} height={76} className="h-[76px] w-[76px] rounded-lg border border-line" /> : null}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-foreground">{tag.label}</p>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-muted">{tag.type}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${tag.active ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>{tag.active ? "Active" : "Paused"}</span>
                </div>
                <p className="mt-0.5 text-[10px] text-muted">{tag.destination.toLowerCase()} · {tag.scans} scans · created {formatDate(tag.createdAt)}</p>
                <p className="mt-1 break-all font-mono text-[10px] text-muted">{url ? url.replace(/^https?:\/\//, "") : "Set the public TapOrScan domain before printing."}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {url ? <><CopyButton value={url} label="Copy link" />
                <a href={`/api/tags/${tag.id}/qr`} className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-xs font-semibold text-foreground hover:bg-surface"><Download className="h-3.5 w-3.5" /> PNG</a></> : null}
                <button type="button" onClick={() => toggle(tag)} disabled={toggling === tag.id} className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-xs font-semibold text-muted hover:bg-surface disabled:opacity-50">
                  {toggling === tag.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <QrCode className="h-3.5 w-3.5" />} {tag.active ? "Pause" : "Activate"}
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
