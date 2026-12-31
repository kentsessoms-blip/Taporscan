export type CityLocation = {
  name: string;
  state: string;
  stateCode: string;
  country?: string;
  countryCode?: string;
};

export function isUnitedStates(city: Pick<CityLocation, "countryCode" | "country">) {
  return city.countryCode === "US" || city.country === "United States";
}

export function cityRegionLabel(city: CityLocation) {
  return isUnitedStates(city) ? city.state : `${city.state}, ${city.country}`;
}

export function cityLocationLabel(city: CityLocation, includeCountry = false) {
  if (!isUnitedStates(city)) return `${city.name}, ${city.country}`;
  return `${city.name}, ${city.stateCode}${includeCountry ? ", United States" : ""}`;
}

export function cityAddressLabel(city: CityLocation, postalCode?: string | null) {
  const region = cityRegionLabel(city);
  return `${city.name}, ${region}${postalCode ? ` ${postalCode}` : ""}`;
}

export function cityCountryName(city: Pick<CityLocation, "country" | "countryCode">) {
  return city.country || (city.countryCode === "US" ? "United States" : city.countryCode);
}

export function defaultCityDescription(city: Pick<CityLocation, "name" | "state" | "country">) {
  return `Explore local businesses, community contact details, and customer reviews in ${city.name}, ${city.state}, ${city.country}. Join the directory or add your business.`;
}
