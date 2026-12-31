import { and, eq, sql } from "drizzle-orm";
import { isDuplicateKeyError } from "@/lib/api";
import { db } from "@/lib/db";
import { cities, type City } from "@/lib/db/schema";
import { getCountryName } from "@/lib/countries";
import { formatCityLabel } from "@/lib/location-display";
import { slugify } from "@/lib/utils";

export type CityRequestInput = {
  name: string;
  state?: string | null;
  stateCode?: string | null;
  country?: string;
  countryCode?: string;
  postalCode?: string;
  lat?: number | string | null;
  lng?: number | string | null;
};

export type NormalizedCityRequest = {
  name: string;
  state: string;
  stateCode: string;
  country: string;
  countryCode: string;
  postalCode: string | null;
  lat: string | null;
  lng: string | null;
};

export type CityResolution = {
  city: City;
  created: boolean;
  reopened: boolean;
  pending: boolean;
};

function clean(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function coordinateString(
  value: number | string | null | undefined,
  axis: "lat" | "lng",
) {
  if (value === undefined || value === null || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  const limit = axis === "lat" ? 90 : 180;
  if (!Number.isFinite(number) || number < -limit || number > limit) {
    throw new Error(`Enter a valid ${axis === "lat" ? "latitude" : "longitude"}.`);
  }
  return number.toFixed(6);
}

export function normalizeCityRequest(input: CityRequestInput): NormalizedCityRequest {
  const countryCode = (input.countryCode || "US").trim().toUpperCase();
  const country = getCountryName(countryCode);
  if (!country) throw new Error("Choose a valid country.");
  const state = clean(input.state ?? "");
  return {
    name: clean(input.name),
    state: state || country,
    stateCode: (input.stateCode ?? "").trim().toUpperCase(),
    country,
    countryCode,
    postalCode: input.postalCode?.trim() || null,
    lat: coordinateString(input.lat, "lat"),
    lng: coordinateString(input.lng, "lng"),
  };
}

export function citySlugBase(input: Pick<CityRequestInput, "name" | "state" | "stateCode" | "countryCode">) {
  const countryCode = (input.countryCode || "US").trim().toUpperCase();
  const cityName = clean(input.name).replace(/['’]/g, "");
  const country = getCountryName(countryCode);
  const state = clean(input.state ?? "");
  const stateCode = (input.stateCode ?? "").trim().toUpperCase();
  const region = state && state.toLowerCase() !== country?.toLowerCase() && state.toUpperCase() !== countryCode
    ? stateCode || state
    : stateCode && stateCode !== countryCode
      ? stateCode
      : "";
  return (
    slugify(
      [
        cityName,
        region,
        countryCode !== "US" || !region ? countryCode : "",
      ]
        .filter(Boolean)
        .join(" "),
    ) || "city"
  );
}

export function defaultCityDescription(city: Pick<NormalizedCityRequest, "name" | "state" | "stateCode" | "country" | "countryCode">) {
  return `Local businesses, reviews, and contact details in ${formatCityLabel(city, { includeCountry: true })}.`;
}

async function findCityByLocation(input: NormalizedCityRequest) {
  const [city] = await db
    .select()
    .from(cities)
    .where(
      and(
        sql`lower(${cities.name}) = ${input.name.toLowerCase()}`,
        sql`lower(${cities.state}) = ${input.state.toLowerCase()}`,
        eq(cities.stateCode, input.stateCode),
        eq(cities.countryCode, input.countryCode),
      ),
    )
    .limit(1);
  return city ?? null;
}

async function uniqueCitySlug(input: NormalizedCityRequest) {
  const base = citySlugBase(input);
  let candidate = base;
  for (let i = 0; i < 30; i += 1) {
    const [existing] = await db
      .select({ id: cities.id })
      .from(cities)
      .where(eq(cities.slug, candidate))
      .limit(1);
    if (!existing) return candidate;
    candidate = `${base}-${i + 2}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

async function getCityById(id: string) {
  const [city] = await db.select().from(cities).where(eq(cities.id, id)).limit(1);
  return city ?? null;
}

/**
 * Reuse an existing city when the normalized name/region/country matches.
 * A rejected request is reopened as PENDING so an admin can review it again.
 * New cities always start PENDING and stay out of every public city surface
 * until an admin approves them.
 */
export async function resolveCityRequest(input: CityRequestInput): Promise<CityResolution> {
  const normalized = normalizeCityRequest(input);
  const existing = await findCityByLocation(normalized);

  if (existing) {
    const patch: Partial<typeof cities.$inferInsert> = {};
    if (!existing.postalCode && normalized.postalCode) patch.postalCode = normalized.postalCode;
    if (!existing.lat && normalized.lat) patch.lat = normalized.lat;
    if (!existing.lng && normalized.lng) patch.lng = normalized.lng;
    if (!existing.description) patch.description = defaultCityDescription(normalized);
    const reopened = existing.status === "REJECTED";
    if (reopened) patch.status = "PENDING";
    if (Object.keys(patch).length) {
      await db.update(cities).set(patch).where(eq(cities.id, existing.id));
    }
    const city = (await getCityById(existing.id)) ?? existing;
    return { city, created: false, reopened, pending: city.status === "PENDING" };
  }

  const slug = await uniqueCitySlug(normalized);
  try {
    const [record] = await db
      .insert(cities)
      .values({
        ...normalized,
        slug,
        description: defaultCityDescription(normalized),
        status: "PENDING",
      })
      .$returningId();
    const city = await getCityById(record.id);
    if (!city) throw new Error("Could not create the city request.");
    return { city, created: true, reopened: false, pending: true };
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    const raced = await findCityByLocation(normalized);
    if (!raced) throw error;
    return {
      city: raced,
      created: false,
      reopened: false,
      pending: raced.status === "PENDING",
    };
  }
}

export function distanceMiles(
  from: { lat: number | string | null; lng: number | string | null },
  to: { lat: number | string | null; lng: number | string | null },
) {
  if (
    from.lat === null ||
    from.lng === null ||
    to.lat === null ||
    to.lng === null ||
    from.lat === "" ||
    from.lng === "" ||
    to.lat === "" ||
    to.lng === ""
  ) {
    return null;
  }
  const lat1 = Number(from.lat);
  const lng1 = Number(from.lng);
  const lat2 = Number(to.lat);
  const lng2 = Number(to.lng);
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return null;
  const earthRadiusMiles = 3958.8;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  return earthRadiusMiles * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function sortCitiesByDistance<T extends { name: string; lat: string | null; lng: string | null }>(
  origin: { lat: string | null; lng: string | null },
  rows: T[],
  limit = 5,
) {
  return [...rows]
    .map((row) => ({ row, distance: distanceMiles(origin, row) }))
    .sort((a, b) => {
      if (a.distance === null && b.distance === null) return a.row.name.localeCompare(b.row.name);
      if (a.distance === null) return 1;
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    })
    .slice(0, limit);
}
