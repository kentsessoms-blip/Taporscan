"use client";

import { useState } from "react";
import { ArrowUpRight, MessagesSquare, Search, Sparkles } from "lucide-react";
import type { MarketReport, Mode, Source } from "@/lib/market-lookup";

function SourceList({ rows, highlights = [] }: { rows: Source[]; highlights?: number[] }) {
  return (
    <ul className="mt-2 divide-y divide-line">
      {rows.map((row,i) => (
        <li key={row.url + i} className="py-3">
          <a href={row.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 break-words text-sm font-bold text-brand hover:underline">
            {row.title}<ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
          </a>
          <p className="mt-1 text-sm leading-5 text-foreground">{row.text}</p>
          <p className="mt-1 text-xs text-muted">{row.label}
            {row.date && " · Added " + new Date(row.date).toLocaleDateString()}
            {highlights.includes(i) && <span className="ml-2 font-semibold text-brand">AI pick</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function MarketLookup({ businessId, name }: { businessId: string; name: string }) {
  const [report,setReport] = useState<MarketReport | null>(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  async function lookup(mode: Mode) {
    setLoading(true);
    setReport(null);
    setError("");
    try {
      const res = await fetch("/api/ai/market", { method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({businessId,mode}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Try again later.");
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check public sources.");
    } finally { setLoading(false); }
  }
  const competitor = report?.mode === "competitors";
  return (
    <section className="mb-5 rounded-2xl border border-brand/25 bg-card p-5">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
        <Sparkles className="h-5 w-5 text-brand" aria-hidden /> Ask TapOrScan about {name}
      </h2>
      <p className="mt-1 text-sm leading-6 text-muted">Check local listings, published reviews and available public web sources. AI can flag relevant links when connected.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={loading} onClick={() => lookup("competitors")}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-3 text-left text-sm font-bold text-white disabled:opacity-50">
          <Search className="h-4 w-4 shrink-0" aria-hidden /> Who competes with me nearby?
        </button>
        <button type="button" disabled={loading} onClick={() => lookup("mentions")}
          className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-3 text-left text-sm font-bold text-foreground disabled:opacity-50">
          <MessagesSquare className="h-4 w-4 shrink-0" aria-hidden /> Who’s talking about my business?
        </button>
      </div>
      <p role="status" className="mt-2 text-sm text-muted">{loading ? "Checking sources…" : error}</p>
      {report && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-3 text-xs text-muted">{report.place} · Checked {new Date(report.checkedAt).toLocaleString()}</p>
          <h3 className="font-bold text-foreground">{competitor ? "Same city and category" : "Recent published reviews"}</h3>
          {report.local.length ? <SourceList rows={report.local} /> : <p className="mt-1 text-sm text-muted">No matching TapOrScan records.</p>}
          <h3 className="mt-4 font-bold text-foreground">{competitor ? "Possible competitors on the web" : "Possible public mentions"}</h3>
          <p className="mt-1 text-xs leading-5 text-muted">{report.web === "unconfigured" ? "Connect a web search provider to include public pages."
            : report.web === "unavailable" ? "Public web search is temporarily unavailable."
            : report.sources.length ? "Open the original pages to confirm the business and date. Results can include businesses with similar names."
            : "No matching pages in this search. Private posts and unindexed pages are outside its scope."}</p>
          <SourceList rows={report.sources} highlights={report.highlighted} />
        </div>
      )}
    </section>
  );
}
