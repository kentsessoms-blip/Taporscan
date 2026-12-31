import { getCountryName } from "@/lib/countries";

export type CityLocationLabel = {
  name: string;
  state?: string | null;
  stateCode?: string | null;
  country?: string | null;
  countryCode?: string | null;
};

export function formatCityRegionLabel(
  city: CityLocationLabel,
  options: { includeCountry?: boolean } = {},
): string {
  const code = city.countryCode?.trim().toUpperCase() ?? "";
  const country = city.country?.trim() || getCountryName(code) || "";
  const state = city.state?.trim() ?? "";
  const stateCode = city.stateCode?.trim() ?? "";
  const isUnitedStates = code === "US" || country.toLowerCase() === "united states";
  const isCountryName = state.toLowerCase() === country.toLowerCase();
  const isCountryCode = state.toUpperCase() === code;
  const hasRegion = state && !isCountryName && !isCountryCode;
  const region = hasRegion ? (isUnitedStates ? stateCode || state : state) : stateCode && stateCode !== code ? stateCode : "";
  const parts = [region].filter(Boolean);
  if (country && (options.includeCountry || !isUnitedStates || !region)) parts.push(country);
  return parts.join(", ");
}

export function formatCityLabel(
  city: CityLocationLabel,
  options: { includeCountry?: boolean } = {},
): string {
  return [city.name.trim(), formatCityRegionLabel(city, options)].filter(Boolean).join(", ");
}
