import { getData, getName } from "country-list";

const displayNames = new Intl.DisplayNames(["en"], { type: "region" });

export function getCountryName(code: string | null | undefined): string | null {
  const normalized = code?.trim().toUpperCase();
  if (!normalized || !getName(normalized)) return null;
  return displayNames.of(normalized) ?? getName(normalized) ?? null;
}

export function isCountryCode(code: string | null | undefined): boolean {
  return Boolean(code && getName(code.trim().toUpperCase()));
}

export function filterCitiesByCountry<T extends { countryCode: string }>(cities: readonly T[], countryCode?: string): T[] {
  const normalized = countryCode?.trim().toUpperCase();
  return normalized ? cities.filter((city) => city.countryCode.toUpperCase() === normalized) : [...cities];
}

export const COUNTRY_OPTIONS = getData()
  .map(({ code }) => ({ code, name: getCountryName(code) ?? code }))
  .sort((a, b) => {
    if (a.code === "US") return -1;
    if (b.code === "US") return 1;
    return a.name.localeCompare(b.name, "en");
  });
