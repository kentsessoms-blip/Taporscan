import { readFileSync } from "node:fs";

export type CatalogCity = {
  slug: string;
  name: string;
  state: string;
  stateCode: string;
  country: string;
  countryCode: string;
  continent: string;
  postalCode: string | null;
  lat: string;
  lng: string;
  description: string;
  status: "ACTIVE";
  featured: boolean;
  geonameId: string | null;
  population?: number;
};

export type CityCatalog = {
  version: string;
  source: string;
  sourceUrl: string;
  retrievedAt: string;
  license: string;
  licenseUrl: string;
  attribution: string;
  note: string;
  cities: CatalogCity[];
};

export function loadCityCatalog(): CityCatalog {
  const catalog = JSON.parse(readFileSync(new URL("../catalog/city-catalog.json", import.meta.url), "utf8")) as CityCatalog;
  if (!catalog.version || !catalog.cities?.length) throw new Error("The city catalog is missing or empty.");
  return catalog;
}

export const cityCatalog = loadCityCatalog();
export const cityCatalogMetadata = {
  version: cityCatalog.version,
  source: cityCatalog.source,
  sourceUrl: cityCatalog.sourceUrl,
  retrievedAt: cityCatalog.retrievedAt,
  license: cityCatalog.license,
  licenseUrl: cityCatalog.licenseUrl,
  attribution: cityCatalog.attribution,
};
