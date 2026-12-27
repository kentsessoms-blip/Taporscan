import { region } from "./countries";
import { postalKey, locationLabel, locationQuery, mapsSearch, type SearchLocation } from "./directory-location";
import { webSearch, type WebSource } from "./web-search";

type Address = { label?: string; countryCode?: string; state?: string; stateCode?: string; city?: string; postalCode?: string };
type Place = { id?: string; resultType?: string; title?: string; address?: Address; position?: { lat: number; lng: number } };
type Hit = { name: string; address: string; url: string };
export type Discovery = {
  matches: Hit[];
  sources: WebSource[];
  provider: string | null;
  status: "ok" | "unavailable" | "unconfigured";
};
const normalized = (value = "") => value.normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .toLowerCase().replace(/\bst\.?\s+/g,"saint ").replace(/[^\p{L}\p{N}]/gu,"");

// A provider may return nearby cities even when a location was requested.
// Recheck every displayed place and keep it separate from directory profiles.
export function scopedPlaces(places: Place[], loc: SearchLocation): Hit[] {
  const hits: Hit[] = [];
  const seen = new Set<string>();
  for (const p of places) {
    const address = p.address;
    if (loc.error || p.resultType !== "place" || !p.title || !address?.label) continue;
    if (loc.country !== "ALL" && (!region(loc.country) || address.countryCode !== region(loc.country)?.alpha3)) continue;
    if (loc.state && ![address.stateCode,address.state].some(v => normalized(v) === normalized(loc.state))) continue;
    if (loc.name && normalized(loc.name) !== normalized(address.city)) continue;
    if (loc.zip && postalKey(loc.zip) !== postalKey((loc.country === "US" ? address.postalCode?.slice(0,5) : address.postalCode) ?? "")) continue;
    const key = normalized(p.title + address.label);
    if (seen.has(key)) continue;
    seen.add(key);
    hits.push({ name: p.title, address: address.label, url: mapsSearch(p.title + " " + address.label) });
    if (hits.length === 8) break;
  }
  return hits;
}

async function here(endpoint: "discover" | "geocode", params: Record<string,string>, apiKey: string) {
  const url = new URL("https://" + endpoint + ".search.hereapi.com/v1/" + endpoint);
  url.search = new URLSearchParams({ ...params, apiKey }).toString();
  const result = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(6000) });
  if (!result.ok) throw new Error("Place provider unavailable");
  const data = await result.json() as { items?: Place[] };
  return data.items ?? [];
}

export async function nationwideDiscovery(service: string, loc: SearchLocation): Promise<Discovery> {
  const empty: Discovery = { matches: [], sources: [], provider: null, status: "unconfigured" };
  if (!service.trim() || loc.error || (loc.country !== "ALL" && !region(loc.country))) return empty;
  const apiKey = process.env.HERE_API_KEY;
  let failed = false;
  const iso3 = region(loc.country)?.alpha3;
  if (apiKey && (loc.country === "US" || locationLabel(loc))) {
    try {
      const where = locationLabel(loc);
      const context: Record<string,string> = {};
      const restrict: Record<string,string> = iso3 ? { in: "countryCode:" + iso3 } : {};
      if (!where && loc.country === "US") context.in = "bbox:-180,17,180,72";
      if (where) {
        const [center] = await here("geocode", { q: where, ...restrict, limit: "1" }, apiKey);
        if (center?.position) {
          context.at = center.position.lat + "," + center.position.lng;
          Object.assign(context,restrict);
        }
      }
      const places = !context.at && !context.in ? [] : await here("discover", { ...context, q: [service,where].filter(Boolean).join(" "), limit: "20" }, apiKey);
      const matches = scopedPlaces(places, loc);
      if (matches.length) return { ...empty, provider: "HERE", status: "ok", matches };
    } catch { failed = true; }
  }
  const web = await webSearch(locationQuery(service,loc));
  if (web.configured && !web.error) return { ...empty, provider: web.provider, sources: web.results, status: "ok" };
  if (failed || web.error) return { ...empty, status: "unavailable" };
  return apiKey ? { ...empty, provider: "HERE", status: "ok" } : empty;
}
