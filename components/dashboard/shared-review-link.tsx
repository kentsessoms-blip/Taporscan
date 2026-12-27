"use client";

import { useEffect, useState } from "react";
import { fillReviewCard } from "@/lib/review-card-artwork";
import { Copy, QrCode, MapPin, Radio, Download } from "lucide-react";

export function SharedReviewLink({ path, canonical }: { path: string; canonical?: string }) {
  const [url,setUrl] = useState(canonical || "");
  const [message,setMessage] = useState("");
  useEffect(() => { setUrl(canonical || new URL(path, window.location.origin).href); setMessage(""); },[path,canonical]);

  const [art,setArt] = useState("");
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    let file = "";
    setArt("");
    async function generate() {
      try {
        const [response,qr] = await Promise.all([
          fetch("/images/products/taporscan-location-card.svg", { signal: controller.signal }),
          import("qrcode"),
        ]);
        if (!response.ok) throw new Error();
        const template = await response.text();
        if (controller.signal.aborted) return;
        const { modules } = qr.create(url, { errorCorrectionLevel: "Q" });
        const svg = fillReviewCard(template, modules);
        file = URL.createObjectURL(new Blob([svg], { type:"image/svg+xml" }));
        setArt(file);
      } catch {
        if (!controller.signal.aborted) setMessage("Card preview unavailable. You can still use the link or download the QR code.");
      }
    }
    void generate();
    return () => { controller.abort(); if (file) URL.revokeObjectURL(file); };
  }, [url]);

  async function copy() {
    try { await navigator.clipboard.writeText(url); setMessage("Review link copied."); }
    catch { setMessage("Select the link above to copy it manually."); }
  }

  async function download() {
    try {
      const qr = await import("qrcode");
      const link = document.createElement("a");
      link.href = await qr.toDataURL(url,{ errorCorrectionLevel: "Q", width: 1200, margin: 4 });
      link.download = "TapOrScan-Locations-QR.png";
      link.click();
      setMessage("Scan the downloaded code to check the destination before you print.");
    } catch { setMessage("Could not generate a QR code. You can still copy the link."); }
  }

  return (
    <section className="mb-5 rounded-2xl border border-brand/25 bg-card p-5">
      <div className="flex flex-col items-start gap-5 sm:flex-row">
      {art && <img width={152} height={241} src={art} alt="Review card with this business’s location QR code" className="mx-auto w-36 shrink-0 rounded-xl shadow-lg" />}
      <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2 text-brand">
        <Radio aria-hidden className="h-5 w-5" /><MapPin aria-hidden className="h-5 w-5" />
        <h2 className="font-display text-lg font-bold text-foreground">One tap. Multiple locations.</h2>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted">Write this link to your NFC card and print its QR code. Customers choose the location they visited. Only published locations appear. A single location opens directly.</p>
      <a href={path} className="mt-3 block break-all text-sm font-semibold text-brand hover:underline">{url}</a>
      <div className="mt-4 flex flex-wrap gap-2">
        {art && <a href={art} download="TapOrScan-Review-Card.svg" className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"><Download className="h-4 w-4" /> Download card</a>}
        <button type="button" disabled={!url} onClick={copy} className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"><Copy className="h-4 w-4" /> Copy NFC link</button>
        <button type="button" disabled={!url} onClick={download} className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold"><QrCode className="h-4 w-4" /> Download QR</button>
      </div>
      <p role="status" className="mt-2 text-xs text-muted">{message || "Check the domain before printing or programming your cards."}</p>
      </div>
      </div>
    </section>
  );
}
