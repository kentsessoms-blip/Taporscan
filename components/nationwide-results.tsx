"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, MapPin, Globe2 } from "lucide-react";
import type { Discovery } from "@/lib/nationwide-discovery";

export function NationwideResults({ service, where, maps, auto, country, area }: {
  country: string; area: string; service: string; where: string; maps: string; auto: boolean;
}) {
  const [run, setRun] = useState(auto);
  const [data, setData] = useState<Discovery | null>(null);
  useEffect(() => {
    if (!run) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/search/nationwide", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ service, where, country }), signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        const result = await res.json() as Discovery;
        if (!controller.signal.aborted) setData(result);
      } catch {
        if (!controller.signal.aborted) setData({ matches: [], sources: [], provider: null, status: "unavailable" });
      }
    }, 150);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [service,where,country,run]);

  return (
    <section className="mt-4 rounded-2xl border border-brand/25 bg-card p-5" aria-label="Outside results">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-foreground">
          <Globe2 className="h-5 w-5 shrink-0 text-brand" /> Beyond TapOrScan · {area}
        </h2>
        <a href={maps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
          Search Google Maps <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted">Outside results are separate from TapOrScan profiles. Rating and verification filters apply only to the directory.</p>
      {!run && <button type="button" onClick={() => setRun(true)} className="mt-3 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white">Check outside listings</button>}
      <div role="status" className="mt-2 text-sm text-muted">
        {run && !data && "Looking for other businesses…"}
        {data?.status === "unconfigured" && "Outside search is not connected. Use the map link above."}
        {data?.status === "unavailable" && "Outside search is unavailable. Try the map link above."}
        {data?.status === "ok" && !data.matches.length && !data.sources.length && "No outside matches found. Try the map link above."}
      </div>
      {data?.matches.map(item => (
        <a href={item.url} key={item.url} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-start gap-3 border-t border-line pt-3">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
          <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-foreground">{item.name}</span>
          <span className="block text-xs leading-5 text-muted">{item.address}</span></span>
          <ArrowUpRight className="h-4 w-4 text-brand" aria-hidden />
        </a>
      ))}
      {data && data.matches.length > 0 && <p className="mt-3 text-xs text-muted">Place data © HERE · Links open Google Maps</p>}
      {data && data.sources.length > 0 && <p className="mt-3 text-xs font-semibold text-muted">Web results via {data.provider}. Check each page for the service area.</p>}
      {data?.sources.map(item => (
        <a key={item.url} href={item.url} rel="noopener noreferrer" target="_blank" className="mt-3 block border-t border-line pt-3">
          <span className="block text-sm font-semibold text-brand">{item.title}</span>
          <span className="text-xs leading-5 text-muted">{item.domain} · {item.snippet}</span>
        </a>
      ))}
    </section>
  );
}
