"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Globe2, Loader2, MapPin, Search, Sparkles, Wand2 } from "lucide-react";
import { Button, Card, inputClasses, Label } from "@/components/ui/primitives";
import { VisibilityReport } from "@/components/visibility-report";
import type { VisibilityScanReport } from "@/lib/visibility";

type ScanResult = { id: string; report: VisibilityScanReport };
type ScanDefaults = { businessName?: string; website?: string; city?: string; state?: string };

const examples = [
  { label: "Solar company", businessName: "Sunridge Solar", website: "sunridgesolar.com", city: "San Rafael", state: "CA" },
  { label: "Roofing company", businessName: "Tamalpais Roofing", website: "tamalpaisroofing.com", city: "San Rafael", state: "CA" },
];

export function VisibilityScanner({ defaults }: { defaults?: ScanDefaults }) {
  const [businessName, setBusinessName] = useState(defaults?.businessName ?? "");
  const [website, setWebsite] = useState(defaults?.website ?? "");
  const [city, setCity] = useState(defaults?.city ?? "");
  const [state, setState] = useState(defaults?.state ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/visibility/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessName, website: website || undefined, city: city || undefined, state: state || undefined }),
      });
      const data = (await response.json()) as { id?: string; report?: VisibilityScanReport; error?: string };
      if (!response.ok || !data.report || !data.id) throw new Error(data.error || "The scan could not be completed.");
      setResult({ id: data.id, report: data.report });
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "The scan could not be completed.");
    } finally {
      setLoading(false);
    }
  }

  function fillExample(example: (typeof examples)[number]) {
    setBusinessName(example.businessName);
    setWebsite(example.website);
    setCity(example.city);
    setState(example.state);
    setError(null);
  }

  return (
    <div>
      <Card className="overflow-hidden shadow-lift">
        <div className="border-b border-line bg-gradient-to-br from-brand-50 via-background to-background px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-brand">
                <Sparkles className="h-3.5 w-3.5" /> Free AI visibility scan
              </p>
              <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">See what customers find before they call.</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
                We audit your website and check the listing signals we can verify. No login, no guesswork, and no fake “found” badges.
              </p>
            </div>
            <div className="hidden rounded-xl border border-line bg-card px-3 py-2 text-right sm:block">
              <div className="text-[10px] font-bold uppercase tracking-wide text-muted">Takes about</div>
              <div className="text-lg font-extrabold text-foreground">30 sec</div>
            </div>
          </div>
        </div>
        <form onSubmit={onSubmit} className="p-5 sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="scan-name">Business name</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input id="scan-name" required minLength={2} maxLength={160} value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="e.g. Sunridge Solar" className={inputClasses("pl-10")} />
              </div>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="scan-website">Website <span className="font-normal text-muted">(optional, but recommended)</span></Label>
              <div className="relative">
                <Globe2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input id="scan-website" value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="yourbusiness.com" className={inputClasses("pl-10")} />
              </div>
            </div>
            <div>
              <Label htmlFor="scan-city">City</Label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input id="scan-city" value={city} onChange={(event) => setCity(event.target.value)} placeholder="San Rafael" className={inputClasses("pl-10")} />
              </div>
            </div>
            <div>
              <Label htmlFor="scan-state">State</Label>
              <input id="scan-state" maxLength={40} value={state} onChange={(event) => setState(event.target.value)} placeholder="CA" className={inputClasses()} />
            </div>
          </div>
          {error ? <p className="mt-4 rounded-xl border border-danger/20 bg-danger/5 px-3 py-2.5 text-sm font-medium text-danger">{error}</p> : null}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] leading-5 text-muted">Public scan. Limited to 6 per hour. We never publish your report without permission.</p>
            <Button type="submit" size="lg" disabled={loading || businessName.trim().length < 2} className="w-full sm:w-auto">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              {loading ? "Scanning your business…" : "Run my free scan"}
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4 text-[11px] text-muted">
            <span className="font-semibold text-foreground">Try an example:</span>
            {examples.map((example) => (
              <button key={example.businessName} type="button" onClick={() => fillExample(example)} className="rounded-full border border-line bg-card px-2.5 py-1 font-medium transition hover:border-brand/30 hover:text-brand">
                {example.label}
              </button>
            ))}
          </div>
        </form>
      </Card>

      {result ? (
        <div ref={resultRef} className="mt-8 scroll-mt-24">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-foreground">Your visibility report</h2>
            <Link href={`/scan/${result.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">
              Open shareable report <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <VisibilityReport report={result.report} />
        </div>
      ) : null}
    </div>
  );
}
