"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";

type Row = { id: string; name: string; slug: string; description: string | null; featured: boolean; count: number; state?: string; stateCode?: string; country?: string; countryCode?: string };

export function TaxonomyManager({ categories, cities }: { categories: Row[]; cities: Row[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"categories" | "cities">("categories");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const endpoint = tab === "categories" ? "/api/admin/categories" : "/api/admin/cities";
    const body = tab === "categories"
      ? { name: form.get("name"), description: form.get("description") || undefined, icon: form.get("icon") || undefined }
      : {
          name: form.get("name"),
          state: form.get("state"),
          stateCode: form.get("stateCode"),
          country: form.get("country") || "United States",
          countryCode: form.get("countryCode") || "US",
          description: form.get("description") || undefined,
        };
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not create the record.");
      event.currentTarget.reset();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create the record.");
    } finally {
      setPending(false);
    }
  }

  async function toggleFeatured(row: Row) {
    const endpoint = tab === "categories" ? "/api/admin/categories" : "/api/admin/cities";
    await fetch(endpoint, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: row.id, featured: !row.featured }) });
    router.refresh();
  }

  const rows = tab === "categories" ? categories : cities;
  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <Card className="h-fit p-5">
        <div className="flex gap-1 rounded-xl bg-surface p-1">
          {(["categories", "cities"] as const).map((item) => (
            <button key={item} type="button" onClick={() => setTab(item)} className={`flex-1 rounded-lg px-3 py-1.5 text-[11px] font-bold capitalize ${tab === item ? "bg-card text-foreground shadow-sm" : "text-muted"}`}>{item}</button>
          ))}
        </div>
        <form onSubmit={create} className="mt-4 space-y-3">
          <div><Label htmlFor="name">{tab === "categories" ? "Category" : "City"} name</Label><Input id="name" name="name" required placeholder={tab === "categories" ? "Landscaping" : "Mill Valley"} /></div>
          {tab === "categories" ? (
            <div><Label htmlFor="icon">Icon name</Label><Input id="icon" name="icon" placeholder="Leaf" /><p className="mt-1 text-[10px] text-muted">Lucide icon name. Defaults to Building2.</p></div>
          ) : (
            <>
              <div className="grid grid-cols-[1fr_80px] gap-2">
                <div><Label htmlFor="state">State / region</Label><Input id="state" name="state" required placeholder="California" /></div>
                <div><Label htmlFor="stateCode">Region code</Label><Input id="stateCode" name="stateCode" required maxLength={4} placeholder="CA" /></div>
              </div>
              <div className="grid grid-cols-[1fr_80px] gap-2">
                <div><Label htmlFor="country">Country</Label><Input id="country" name="country" required defaultValue="United States" placeholder="United States" /></div>
                <div><Label htmlFor="countryCode">Code</Label><Input id="countryCode" name="countryCode" required maxLength={2} defaultValue="US" placeholder="US" /></div>
              </div>
            </>
          )}
          <div><Label htmlFor="description">Description</Label><Textarea id="description" name="description" rows={3} placeholder="Short SEO description for the index page." /></div>
          {error ? <p className="rounded-lg bg-danger/10 px-3 py-2 text-[11px] font-semibold text-danger">{error}</p> : null}
          <Button type="submit" disabled={pending} className="w-full">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add {tab === "categories" ? "category" : "city"}</Button>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold capitalize text-foreground">{tab} ({rows.length})</h2></div>
        <div className="divide-y divide-line">
          {rows.map((row) => (
            <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground">{row.name} {row.featured ? <span className="ml-1 rounded-full bg-brand-50 px-1.5 py-0.5 text-[8px] font-bold uppercase text-brand">Featured</span> : null}</p>
                <p className="truncate text-[10px] text-muted">/{row.slug} · {tab === "cities" ? `${row.state ?? ""}${row.country && row.country !== "United States" ? `, ${row.country}` : ""} · ` : ""}{row.count} active listings</p>
              </div>
              <button type="button" onClick={() => toggleFeatured(row)} className="rounded-lg border border-line px-2.5 py-1.5 text-[10px] font-bold text-muted hover:text-brand">{row.featured ? "Unfeature" : "Feature"}</button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
