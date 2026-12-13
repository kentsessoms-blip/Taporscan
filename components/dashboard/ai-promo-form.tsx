"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";
import { CopyButton } from "@/components/trackers";
import { cn } from "@/lib/utils";

const KINDS = [
  { value: "post", label: "Social post", copy: "Announce an offer or a project." },
  { value: "reply", label: "Review reply", copy: "Warm, specific response." },
  { value: "seo", label: "SEO snippet", copy: "Title and meta description." },
  { value: "caption", label: "Photo caption", copy: "Short caption with hashtags." },
] as const;

export function AiPromoForm({ businessId }: { businessId: string }) {
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("post");
  const [tone, setTone] = useState("friendly");
  const [platform, setPlatform] = useState("Instagram");
  const [context, setContext] = useState("");
  const [result, setResult] = useState<{ text: string; source: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/ai/promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, kind, tone, platform, context: context || undefined }),
      });
      const data = (await response.json()) as { text?: string; source?: string; error?: string };
      if (!response.ok || !data.text) throw new Error(data.error ?? "Could not generate a draft.");
      setResult({ text: data.text, source: data.source ?? "ai" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate a draft.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <Card className="p-5">
        <form onSubmit={generate} className="space-y-4">
          <div>
            <Label>What do you need?</Label>
            <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
              {KINDS.map((item) => (
                <button key={item.value} type="button" onClick={() => setKind(item.value)} className={cn("rounded-xl border p-3 text-left transition", kind === item.value ? "border-brand bg-brand-50/70 dark:bg-brand/10" : "border-line hover:border-brand/30")}>
                  <p className={cn("text-xs font-bold", kind === item.value ? "text-brand" : "text-foreground")}>{item.label}</p>
                  <p className="mt-0.5 text-[10px] leading-4 text-muted">{item.copy}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="tone">Tone</Label>
              <select id="tone" value={tone} onChange={(event) => setTone(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10">
                <option value="friendly">Friendly</option>
                <option value="professional">Professional</option>
                <option value="bold">Bold</option>
              </select>
            </div>
            <div><Label htmlFor="platform">Platform</Label><Input id="platform" value={platform} onChange={(event) => setPlatform(event.target.value)} placeholder="Instagram" /></div>
          </div>
          <div><Label htmlFor="context">Context (optional)</Label><Textarea id="context" value={context} onChange={(event) => setContext(event.target.value)} rows={4} maxLength={2000} placeholder="A recent install, a seasonal offer, the customer's concern, or the photo you are posting." /></div>
          {error ? <p className="rounded-xl bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">{error}</p> : null}
          <Button type="submit" disabled={pending} className="w-full">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Generate draft</Button>
          <p className="text-[10px] leading-4 text-muted">AI drafts can be wrong. Check names, prices, licenses, and claims before publishing.</p>
        </form>
      </Card>

      <Card className="flex min-h-[320px] flex-col p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-extrabold text-foreground">Draft</h2>
          {result ? <span className={cn("rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-wide", result.source === "ai" ? "bg-brand-50 text-brand" : "bg-surface text-muted")}>{result.source === "ai" ? "AI generated" : "Local template"}</span> : null}
        </div>
        {result ? (
          <>
            <p className="mt-4 flex-1 whitespace-pre-line rounded-xl bg-surface p-4 text-sm leading-7 text-foreground">{result.text}</p>
            <div className="mt-3 flex items-center gap-2">
              <CopyButton value={result.text} label="Copy draft" />
              <Button type="button" variant="ghost" size="sm" onClick={() => setResult(null)}>Clear</Button>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand"><Sparkles className="h-5 w-5" /></span>
            <p className="mt-3 text-sm font-bold text-foreground">Your draft appears here.</p>
            <p className="mt-1 max-w-xs text-[11px] leading-5 text-muted">Pick a format, add a little context, and generate. Nothing is published automatically.</p>
          </div>
        )}
      </Card>
    </div>
  );
}
