"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import { Button, Label, Textarea } from "@/components/ui/primitives";

export function ClaimReview({ claimId, businessName, proofVerified }: { claimId: string; businessName: string; proofVerified: boolean }) {
  const router = useRouter();
  const [manual, setManual] = useState(false);
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState("");
  const [message, setMessage] = useState("");
  async function review(action: "approve" | "reject") {
    if (!window.confirm(action === "approve" ? `Approve ownership for ${businessName}? This assigns owner access immediately.` : `Reject this ownership request for ${businessName}?`)) return;
    if (action === "approve" && manual && notes.trim().length < 10) { setMessage("Explain the proof you reviewed in at least 10 characters."); return; }
    setPending(action); setMessage("");
    try {
      const response = await fetch(`/api/admin/claims/${claimId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, manual: action === "approve" && manual, notes: notes.trim() || undefined }) });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Ownership review failed.");
      setMessage(result.message ?? "Ownership request updated."); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Ownership review failed."); }
    finally { setPending(""); }
  }
  return <div className="mt-4 space-y-3"><div><Label htmlFor={`claim-notes-${claimId}`}>Review notes (required for manual proof approval)</Label><Textarea id={`claim-notes-${claimId}`} value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} className="min-h-20 text-xs" placeholder="Record how the business contact and ownership were checked. Never paste private codes or documents here." /></div>{!proofVerified ? <label className="flex items-start gap-2 text-[11px] leading-5 text-muted"><input type="checkbox" checked={manual} onChange={(event) => setManual(event.target.checked)} className="mt-1 h-3.5 w-3.5 rounded border-line text-brand" /> <span>Manual proof review: I independently confirmed control of the published business contact. This records a manual admin approval in the audit trail; it does not bypass proof verification.</span></label> : null}{message ? <p role="status" className="rounded-lg bg-surface p-3 text-xs leading-5 text-muted">{message}</p> : null}<div className="flex flex-wrap gap-2"><Button size="sm" variant="success" disabled={Boolean(pending) || (!proofVerified && !manual)} onClick={() => void review("approve")}>{pending === "approve" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Approve ownership</Button><Button size="sm" variant="danger" disabled={Boolean(pending)} onClick={() => void review("reject")}>{pending === "reject" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />} Reject request</Button></div></div>;
}
