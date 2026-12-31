import assert from "node:assert/strict";
import test from "node:test";
import { COUNTRY_OPTIONS, filterCitiesByCountry, getCountryName, isCountryCode } from "../lib/countries";
import { formatCityLabel } from "../lib/location-display";

test("loads ISO countries and returns readable country names", () => {
  assert.ok(COUNTRY_OPTIONS.length >= 240);
  assert.equal(getCountryName("US"), "United States");
  assert.equal(getCountryName("CA"), "Canada");
  assert.equal(getCountryName("ZZ"), null);
  assert.equal(isCountryCode("jp"), true);
  assert.equal(isCountryCode("ZZ"), false);
});

test("filters city options by country while preserving all cities when no country is selected", () => {
  const cities = [
    { slug: "san-rafael-ca", countryCode: "US" },
    { slug: "toronto-ontario-ca", countryCode: "CA" },
    { slug: "tokyo-jp", countryCode: "JP" },
  ];
  assert.deepEqual(filterCitiesByCountry(cities, "ca").map((city) => city.slug), ["toronto-ontario-ca"]);
  assert.equal(filterCitiesByCountry(cities).length, 3);
});

test("formats US labels with state codes and international labels with region and country", () => {
  assert.equal(
    formatCityLabel({ name: "San Rafael", state: "California", stateCode: "CA", country: "United States", countryCode: "US" }),
    "San Rafael, CA",
  );
  assert.equal(
    formatCityLabel({ name: "Toronto", state: "Ontario", country: "Canada", countryCode: "CA" }),
    "Toronto, Ontario, Canada",
  );
  assert.equal(
    formatCityLabel({ name: "Tokyo", state: "Japan", stateCode: "", country: "Japan", countryCode: "JP" }),
    "Tokyo, Japan",
  );
});
