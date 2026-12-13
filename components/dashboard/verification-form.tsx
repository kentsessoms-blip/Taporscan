"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { Button, Input, Label, Textarea } from "@/components/ui/primitives";
import { ImageField } from "@/components/dashboard/image-field";

const TYPES = [
  ["LICENSE", "Business license"],
  ["INSURANCE", "Certificate of insurance"],
  ["ADDRESS", "Address proof"],
  ["IDENTITY", "Owner identity"],
  ["EMAIL", "Domain email"],
  ["PHONE", "Business phone"],
] as const;

export function VerificationForm({ businessId }: { businessId: string }) {
  const router = useRouter();
  const [type, setType] = useState("LICENSE");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          type,
          evidenceUrl: evidenceUrl || undefined,
          referenceNumber: String(form.get("referenceNumber") ?? "") || undefined,
          issuer: String(form.get("issuer") ?? "") || undefined,
          issuedAt: String(form.get("issuedAt") ?? "") || undefined,
          expiresAt: String(form.get("expiresAt") ?? "") || undefined,
          notes: String(form.get("notes") ?? "") || undefined,
        }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not submit verification.");
      setMessage(data.message ?? "Submitted for review.");
      event.currentTarget.reset();
      setEvidenceUrl("");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not submit verification.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="type">Verification type</Label>
          <select id="type" value={type} onChange={(event) => setType(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10">
            {TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div><Label htmlFor="referenceNumber">Reference or license number</Label><Input id="referenceNumber" name="referenceNumber" placeholder="B-123456" /></div>
        <div><Label htmlFor="issuer">Issuer</Label><Input id="issuer" name="issuer" placeholder="California CSLB" /></div>
        <div><Label htmlFor="issuedAt">Issue date</Label><Input id="issuedAt" name="issuedAt" type="date" /></div>
        <div><Label htmlFor="expiresAt">Expiry date</Label><Input id="expiresAt" name="expiresAt" type="date" /></div>
      </div>
      <ImageField label="Evidence image" value={evidenceUrl} onValueChangeAction={setEvidenceUrl} businessId={businessId} hint="We keep evidence private. Do not upload a Social Security card or full driver's license." />
      <div><Label htmlFor="notes">Notes for the reviewer</Label><Textarea id="notes" name="notes" rows={2} placeholder="Anything we should know about this document." /></div>
      {message ? <p className="rounded-xl bg-success/10 px-3 py-2 text-xs font-semibold text-success">{message}</p> : null}
      {error ? <p className="rounded-xl bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">{error}</p> : null}
      <Button type="submit" disabled={pending}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Submit for review</Button>
    </form>
  );
}
