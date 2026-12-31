"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, MapPin, Plus } from "lucide-react";
import Link from "next/link";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { formatCityLabel } from "@/lib/location-display";

export type LocationRow = {
  id: string;
  name: string;
  slug: string;
  locationLabel: string | null;
  address: string;
  cityName: string;
  cityState: string;
  cityStateCode: string;
  cityCountry: string;
  cityCountryCode: string;
  phone: string | null;
  reviewCount: number;
  ratingAvg: string;
  tapScore: number;
  status: string;
};

export function LocationsManager({
  parentBusinessId,
  parentName,
  parentPlan,
  cities,
  locations,
}: {
  parentBusinessId: string;
  parentName: string;
  parentPlan: string;
  cities: { id: string; name: string; state: string; stateCode: string; country: string; countryCode: string }[];
  locations: LocationRow[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(locations.length === 0);
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState({ name: parentName, locationLabel: "", address: "", cityId: cities[0]?.id ?? "", postalCode: "", phone: "", email: "" });

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parentBusinessId, ...form }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not add location.");
      toast({ title: "Location published", description: data.message, tone: "success" });
      setForm({ name: parentName, locationLabel: "", address: "", cityId: cities[0]?.id ?? "", postalCode: "", phone: "", email: "" });
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast({ title: "Could not add location", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div><h2 className="font-display text-lg font-extrabold text-foreground">Your locations</h2><p className="text-xs text-muted">Each location gets its own profile, reviews, QR destination, and city SEO page.</p></div>
        <Button type="button" size="sm" onClick={() => setOpen((value) => !value)} disabled={parentPlan === "FREE"}><Plus className="h-3.5 w-3.5" /> {open ? "Close" : "Add location"}</Button>
      </div>
      {parentPlan === "FREE" ? <Card className="border-brand/15 bg-brand-50/60 p-4"><p className="text-xs font-bold text-foreground">Multiple locations are a Business Pro feature.</p><p className="mt-1 text-[11px] leading-5 text-muted">Upgrade to publish additional storefronts under the same brand, each with its own local reviews and SEO page.</p><Link href={`/dashboard/billing?business=${parentBusinessId}`} className="mt-2 inline-block text-[11px] font-bold text-brand">See Business Pro →</Link></Card> : null}
      {open && parentPlan !== "FREE" ? (
        <Card className="p-5">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
            <div><Label htmlFor="location-label">Location label</Label><Input id="location-label" value={form.locationLabel} onChange={(event) => setForm({ ...form, locationLabel: event.target.value })} required placeholder="Downtown / Novato" /></div>
            <div><Label htmlFor="location-name">Public business name</Label><Input id="location-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></div>
            <div><Label htmlFor="location-address">Street address</Label><Input id="location-address" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} required placeholder="120 Main Street" /></div>
            <div><Label htmlFor="location-city">City</Label><select id="location-city" value={form.cityId} onChange={(event) => setForm({ ...form, cityId: event.target.value })} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm">{cities.map((city) => <option key={city.id} value={city.id}>{formatCityLabel(city)}</option>)}</select></div>
            <div><Label htmlFor="location-zip">Postal code</Label><Input id="location-zip" value={form.postalCode} onChange={(event) => setForm({ ...form, postalCode: event.target.value })} /></div>
            <div><Label htmlFor="location-phone">Local phone</Label><Input id="location-phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
            <div className="sm:col-span-2"><Label htmlFor="location-email">Local email (optional)</Label><Input id="location-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div>
            <div className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />} {pending ? "Publishing..." : "Publish location"}</Button></div>
          </form>
        </Card>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {locations.map((location) => (
          <Card key={location.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div><span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brand">{location.locationLabel ?? "Location"}</span><p className="mt-2 text-sm font-bold text-foreground">{location.name}</p><p className="mt-1 flex items-start gap-1 text-[11px] leading-4 text-muted"><MapPin className="mt-0.5 h-3 w-3 shrink-0" /> {location.address}, {formatCityLabel({ name: location.cityName, state: location.cityState, stateCode: location.cityStateCode, country: location.cityCountry, countryCode: location.cityCountryCode }, { includeCountry: true })}</p></div>
              <Link href={`/business/${location.slug}`} target="_blank" className="rounded-lg p-1.5 text-muted hover:text-brand" aria-label="View location profile"><ExternalLink className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[10px] font-semibold text-muted"><span>{Number(location.ratingAvg).toFixed(1)} stars · {location.reviewCount} reviews</span><span>TapScore {location.tapScore}</span></div>
          </Card>
        ))}
        {!locations.length ? <p className="rounded-2xl border border-dashed border-line p-6 text-center text-xs text-muted sm:col-span-2">No additional locations yet. Add one to give each storefront its own local presence.</p> : null}
      </div>
    </div>
  );
}
