"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ReviewAlertSettings({businessId, enabled, pro, emailReady, smsReady}: {
  businessId:string; enabled:boolean; pro:boolean; emailReady:boolean; smsReady:boolean;
}) {
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const router = useRouter();
  async function save(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/review-alerts", {
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({businessId, enabled:!enabled, consent:data.has("consent"),
          phone:String(data.get("phone") ?? "").replace(/[ ().-]/g,"")}),
      });
      const result = await response.json() as {error?:string};
      if (!response.ok) throw new Error(result.error ?? "Unable to update alerts.");
      form.reset();
      setMessage(enabled ? "Text alerts turned off." : "Text alerts turned on.");
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  }
  return (
    <details className="mb-4 rounded-xl border border-line bg-card p-4 text-sm">
      <summary className="cursor-pointer font-bold">Review alerts · Email {emailReady ? "configured" : "unavailable"} · Texts {enabled && pro && smsReady ? "on" : "off"}</summary>
      <p className="mt-2 text-xs text-muted">New published TapOrScan reviews only. Reviews on other sites are excluded. Ratings of 1–3 and detected complaints are marked urgent.</p>
      {!emailReady && <p className="mt-2 text-xs text-danger">Email delivery needs setup.</p>}
      {!pro && <p className="mt-2 text-xs">Business Pro adds complaint summaries, editable drafts and urgent text alerts.</p>}
      {pro && !smsReady && <p className="mt-2 text-xs">Text delivery needs setup.</p>}
      {(enabled || (pro && smsReady)) && <form className="mt-3 space-y-3" onSubmit={save}>
        {!enabled && <>
          <label className="block text-xs font-semibold">My mobile number with country code
            <input name="phone" type="tel" autoComplete="tel" required placeholder="+14155550123"
              className="mt-1 block w-full max-w-sm rounded-lg border border-line bg-card p-2 text-sm" />
          </label>
          <label className="flex items-start gap-2 text-xs"><input type="checkbox" name="consent" required />
            I own this number and agree to receive urgent TapOrScan review texts. Frequency varies. Message and data rates may apply. I can turn them off here at any time.
          </label>
        </>}
        <button type="submit" disabled={busy} className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white">
          {busy ? "Saving…" : enabled ? "Turn off text alerts" : "Enable urgent texts"}
        </button>
      </form>}
      <p role="status" className="mt-2 text-xs">{message}</p>
    </details>
  );
}
