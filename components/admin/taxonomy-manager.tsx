"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Plus, RotateCcw, X } from "lucide-react";
import { Badge, Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";
import { COUNTRY_OPTIONS, getCountryName } from "@/lib/countries";
import { formatCityLabel } from "@/lib/location-display";

type CityStatus = "PENDING" | "ACTIVE" | "REJECTED";
type Row = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  featured: boolean;
  count: number;
  state?: string;
  stateCode?: string;
  country?: string;
  countryCode?: string;
  postalCode?: string | null;
  lat?: string | null;
  lng?: string | null;
  status?: CityStatus;
};
type EditState = {
  id: string;
  name: string;
  state: string;
  stateCode: string;
  country: string;
  countryCode: string;
  postalCode: string;
  lat: string;
  lng: string;
  description: string;
};

export function TaxonomyManager({ categories, cities }: { categories: Row[]; cities: Row[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"categories" | "cities">("categories");
  const [pending, setPending] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [edit, setEdit] = useState<EditState | null>(null);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);
    const form = new FormData(event.currentTarget);
    const endpoint = tab === "categories" ? "/api/admin/categories" : "/api/admin/cities";
    const body = tab === "categories"
      ? { name: form.get("name"), description: form.get("description") || undefined, icon: form.get("icon") || undefined }
      : {
          name: form.get("name"),
          state: form.get("state"),
          stateCode: form.get("stateCode"),
          countryCode: form.get("countryCode") || "US",
          postalCode: form.get("postalCode") || undefined,
          lat: form.get("lat") ? Number(form.get("lat")) : undefined,
          lng: form.get("lng") ? Number(form.get("lng")) : undefined,
          description: form.get("description") || undefined,
        };
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not create the record.");
      event.currentTarget.reset();
      setNotice(data.message ?? "Record created.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create the record.");
    } finally {
      setPending(false);
    }
  }

  async function updateCity(id: string, body: Record<string, unknown>) {
    setActionId(id);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/cities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...body }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update the city.");
      setNotice(data.message ?? "City updated.");
      setEdit(null);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update the city.");
    } finally {
      setActionId(null);
    }
  }

  async function toggleFeatured(row: Row) {
    const endpoint = tab === "categories" ? "/api/admin/categories" : "/api/admin/cities";
    await fetch(endpoint, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: row.id, featured: !row.featured }) });
    router.refresh();
  }

  function startEdit(row: Row) {
    setError(null);
    setNotice(null);
    setEdit({
      id: row.id,
      name: row.name,
      state: row.state ?? "",
      stateCode: row.stateCode ?? "",
      country: row.country ?? "United States",
      countryCode: row.countryCode ?? "US",
      postalCode: row.postalCode ?? "",
      lat: row.lat ?? "",
      lng: row.lng ?? "",
      description: row.description ?? "",
    });
  }

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!edit) return;
    await updateCity(edit.id, {
      name: edit.name,
      state: edit.state,
      stateCode: edit.stateCode,
      country: edit.country,
      countryCode: edit.countryCode,
      postalCode: edit.postalCode,
      lat: edit.lat ? Number(edit.lat) : undefined,
      lng: edit.lng ? Number(edit.lng) : undefined,
      description: edit.description,
    });
  }

  const rows = tab === "categories" ? categories : cities;
  const pendingCities = cities.filter((city) => city.status === "PENDING").length;

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <Card className="h-fit p-5">
        <div className="flex gap-1 rounded-xl bg-surface p-1">
          {(["categories", "cities"] as const).map((item) => (
            <button key={item} type="button" onClick={() => { setTab(item); setEdit(null); setNotice(null); setError(null); }} className={`flex-1 rounded-lg px-3 py-1.5 text-[11px] font-bold capitalize ${tab === item ? "bg-card text-foreground shadow-sm" : "text-muted"}`}>{item}</button>
          ))}
        </div>
        <form onSubmit={create} className="mt-4 space-y-3">
          <div><Label htmlFor="name">{tab === "categories" ? "Category" : "City"} name</Label><Input id="name" name="name" required placeholder={tab === "categories" ? "Landscaping" : "San Anselmo"} /></div>
          {tab === "categories" ? (
            <div><Label htmlFor="icon">Icon name</Label><Input id="icon" name="icon" placeholder="Leaf" /><p className="mt-1 text-[10px] text-muted">Lucide icon name. Defaults to Building2.</p></div>
          ) : (
            <>
              <div className="grid grid-cols-[1fr_80px] gap-2">
                <div><Label htmlFor="state">State / region (optional)</Label><Input id="state" name="state" placeholder="California or Ontario" /></div>
                <div><Label htmlFor="stateCode">Region code (optional)</Label><Input id="stateCode" name="stateCode" maxLength={4} placeholder="CA" /></div>
              </div>
              <div>
                <Label htmlFor="countryCode">Country</Label>
                <select id="countryCode" name="countryCode" defaultValue="US" required className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50">
                  {COUNTRY_OPTIONS.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><Label htmlFor="postalCode">ZIP</Label><Input id="postalCode" name="postalCode" maxLength={20} placeholder="94960" /></div>
                <div><Label htmlFor="lat">Latitude</Label><Input id="lat" name="lat" inputMode="decimal" placeholder="37.97" /></div>
                <div><Label htmlFor="lng">Longitude</Label><Input id="lng" name="lng" inputMode="decimal" placeholder="-122.56" /></div>
              </div>
            </>
          )}
          <div><Label htmlFor="description">Description</Label><Textarea id="description" name="description" rows={3} placeholder="Short SEO description for the index page." /></div>
          {error ? <p className="rounded-lg bg-danger/10 px-3 py-2 text-[11px] font-semibold text-danger">{error}</p> : null}
          <Button type="submit" disabled={pending} className="w-full">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add {tab === "categories" ? "category" : "city"}</Button>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-5">
          <h2 className="font-display text-base font-extrabold capitalize text-foreground">{tab} ({rows.length})</h2>
          {tab === "cities" && pendingCities > 0 ? <Badge tone="warning">{pendingCities} pending {pendingCities === 1 ? "review" : "reviews"}</Badge> : null}
        </div>
        {notice ? <p className="border-b border-success/20 bg-success/5 px-5 py-3 text-[11px] font-semibold text-success">{notice}</p> : null}
        {error && !edit ? <p className="border-b border-danger/20 bg-danger/5 px-5 py-3 text-[11px] font-semibold text-danger">{error}</p> : null}
        <div className="divide-y divide-line">
          {rows.map((row) => (
            <div key={row.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold text-foreground">{row.name}</p>
                    {tab === "cities" && row.status ? <Badge tone={row.status === "ACTIVE" ? "success" : row.status === "PENDING" ? "warning" : "danger"} className="text-[9px]">{row.status}</Badge> : null}
                    {row.featured ? <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[8px] font-bold uppercase text-brand">Featured</span> : null}
                  </div>
                  <p className="mt-1 truncate text-[10px] text-muted">
                    /{row.slug}
                    {tab === "cities" ? ` · ${formatCityLabel({ name: row.name, state: row.state, stateCode: row.stateCode, country: row.country, countryCode: row.countryCode })} · Postal ${row.postalCode ?? "not set"} · ${row.lat && row.lng ? `${Number(row.lat).toFixed(4)}, ${Number(row.lng).toFixed(4)}` : "coordinates not set"}` : ""}
                    {" · "}{row.count} active listings
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tab === "cities" && row.status === "PENDING" ? (
                    <>
                      <Button type="button" size="sm" variant="success" disabled={actionId === row.id} onClick={() => updateCity(row.id, { status: "ACTIVE" })}>
                        {actionId === row.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Approve &amp; publish
                      </Button>
                      <Button type="button" size="sm" variant="danger" disabled={actionId === row.id} onClick={() => updateCity(row.id, { status: "REJECTED" })}><X className="h-3.5 w-3.5" /> Reject</Button>
                    </>
                  ) : null}
                  {tab === "cities" && row.status === "REJECTED" ? (
                    <Button type="button" size="sm" variant="outline" disabled={actionId === row.id} onClick={() => updateCity(row.id, { status: "PENDING" })}><RotateCcw className="h-3.5 w-3.5" /> Reopen</Button>
                  ) : null}
                  {tab === "cities" ? (
                    <Button type="button" size="sm" variant="outline" onClick={() => startEdit(row)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                  ) : null}
                  <button type="button" onClick={() => toggleFeatured(row)} className="rounded-lg border border-line px-2.5 py-1.5 text-[10px] font-bold text-muted hover:text-brand">{row.featured ? "Unfeature" : "Feature"}</button>
                </div>
              </div>

              {edit?.id === row.id ? (
                <form onSubmit={saveEdit} className="mt-4 grid gap-3 rounded-xl border border-brand/15 bg-surface p-4 sm:grid-cols-2">
                  <div><Label htmlFor={`edit-name-${row.id}`}>City name</Label><Input id={`edit-name-${row.id}`} value={edit.name} onChange={(event) => setEdit({ ...edit, name: event.target.value })} required /></div>
                  <div className="grid grid-cols-[1fr_80px] gap-2">
                    <div><Label htmlFor={`edit-state-${row.id}`}>State / region (optional)</Label><Input id={`edit-state-${row.id}`} value={edit.state} onChange={(event) => setEdit({ ...edit, state: event.target.value })} /></div>
                    <div><Label htmlFor={`edit-code-${row.id}`}>Region code (optional)</Label><Input id={`edit-code-${row.id}`} value={edit.stateCode} onChange={(event) => setEdit({ ...edit, stateCode: event.target.value.toUpperCase() })} maxLength={4} /></div>
                  </div>
                  <div><Label htmlFor={`edit-country-${row.id}`}>Country</Label><select id={`edit-country-${row.id}`} value={edit.countryCode} onChange={(event) => setEdit({ ...edit, countryCode: event.target.value, country: getCountryName(event.target.value) ?? "" })} required className="mt-1.5 h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground outline-none focus:border-brand/50">{COUNTRY_OPTIONS.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}</select></div>
                  <div className="grid grid-cols-3 gap-2">
                    <div><Label htmlFor={`edit-zip-${row.id}`}>ZIP</Label><Input id={`edit-zip-${row.id}`} value={edit.postalCode} onChange={(event) => setEdit({ ...edit, postalCode: event.target.value })} maxLength={20} /></div>
                    <div><Label htmlFor={`edit-lat-${row.id}`}>Latitude</Label><Input id={`edit-lat-${row.id}`} value={edit.lat} onChange={(event) => setEdit({ ...edit, lat: event.target.value })} inputMode="decimal" /></div>
                    <div><Label htmlFor={`edit-lng-${row.id}`}>Longitude</Label><Input id={`edit-lng-${row.id}`} value={edit.lng} onChange={(event) => setEdit({ ...edit, lng: event.target.value })} inputMode="decimal" /></div>
                  </div>
                  <div className="sm:col-span-2"><Label htmlFor={`edit-description-${row.id}`}>Description</Label><Textarea id={`edit-description-${row.id}`} value={edit.description} onChange={(event) => setEdit({ ...edit, description: event.target.value })} rows={3} /></div>
                  {error ? <p className="rounded-lg bg-danger/10 px-3 py-2 text-[11px] font-semibold text-danger sm:col-span-2">{error}</p> : null}
                  <div className="flex gap-2 sm:col-span-2">
                    <Button type="submit" size="sm" disabled={actionId === row.id}>{actionId === row.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Save city</Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setEdit(null)}>Cancel</Button>
                  </div>
                </form>
              ) : null}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
