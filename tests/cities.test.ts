import assert from "node:assert/strict";
import test from "node:test";
import {
  citySlugBase,
  distanceMiles,
  normalizeCityRequest,
  sortCitiesByDistance,
} from "../lib/cities";

test("normalizes city names, regions, country, ZIP, and coordinates", () => {
  assert.deepEqual(
    normalizeCityRequest({
      name: "  San   Rafael ",
      state: " California ",
      stateCode: "ca",
      postalCode: " 94901 ",
      lat: 37.9735,
      lng: "-122.5311",
    }),
    {
      name: "San Rafael",
      state: "California",
      stateCode: "CA",
      country: "United States",
      countryCode: "US",
      postalCode: "94901",
      lat: "37.973500",
      lng: "-122.531100",
    },
  );
});

test("allows a country-only location when no state or region exists", () => {
  assert.deepEqual(
    normalizeCityRequest({ name: "Tokyo", countryCode: "jp" }),
    {
      name: "Tokyo",
      state: "Japan",
      stateCode: "",
      country: "Japan",
      countryCode: "JP",
      postalCode: null,
      lat: null,
      lng: null,
    },
  );
  assert.throws(() => normalizeCityRequest({ name: "Nowhere", countryCode: "ZZ" }), /valid country/i);
});

test("uses international country codes in city slugs", () => {
  assert.equal(
    citySlugBase({ name: "St. John's", stateCode: "NL", countryCode: "CA" }),
    "st-johns-nl-ca",
  );
  assert.equal(
    citySlugBase({ name: "Austin", stateCode: "TX", countryCode: "US" }),
    "austin-tx",
  );
  assert.equal(
    citySlugBase({ name: "Toronto", state: "Ontario", countryCode: "CA" }),
    "toronto-ontario-ca",
  );
  assert.equal(citySlugBase({ name: "Tokyo", countryCode: "JP" }), "tokyo-jp");
});

test("rejects out-of-range and non-numeric coordinates", () => {
  const base = { name: "Austin", state: "Texas", stateCode: "TX" };
  assert.throws(() => normalizeCityRequest({ ...base, lat: 91 }), /latitude/i);
  assert.throws(() => normalizeCityRequest({ ...base, lng: -181 }), /longitude/i);
  assert.throws(() => normalizeCityRequest({ ...base, lat: "north" }), /latitude/i);
});

test("computes distance and sorts nearby cities with missing coordinates last", () => {
  const origin = { lat: "37.973500", lng: "-122.531100" };
  const cities = [
    { name: "Unknown", lat: null, lng: null },
    { name: "Novato", lat: "38.107400", lng: "-122.569700" },
    { name: "Sausalito", lat: "37.859100", lng: "-122.485300" },
    { name: "Far", lat: "40.712800", lng: "-74.006000" },
  ];
  const sorted = sortCitiesByDistance(origin, cities);
  assert.deepEqual(
    sorted.map((entry) => entry.row.name),
    ["Sausalito", "Novato", "Far", "Unknown"],
  );
  const novato = sorted.find((entry) => entry.row.name === "Novato");
  assert.ok(novato?.distance && novato.distance > 9 && novato.distance < 11);
});

test("supports zero-degree coordinates and returns null when a city lacks coordinates", () => {
  const oneDegree = distanceMiles({ lat: 0, lng: 0 }, { lat: 0, lng: 1 });
  assert.ok(oneDegree && oneDegree > 69 && oneDegree < 69.2);
  assert.equal(distanceMiles({ lat: null, lng: 0 }, { lat: 0, lng: 1 }), null);
});
