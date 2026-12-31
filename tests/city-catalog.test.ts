import assert from "node:assert/strict";
import test from "node:test";
import { cityCatalog, cityCatalogMetadata } from "../lib/city-catalog";
import { cityAddressLabel, cityLocationLabel, cityRegionLabel, isUnitedStates } from "../lib/location";
import { matchesCity } from "../components/city-select";
import { filterDirectoryCities, type DirectoryCity } from "../components/city-directory";

const originalMarin = [
  ["san-rafael", "San Rafael", "94901"],
  ["mill-valley", "Mill Valley", "94941"],
  ["sausalito", "Sausalito", "94965"],
  ["larkspur", "Larkspur", "94939"],
  ["corte-madera", "Corte Madera", "94925"],
  ["novato", "Novato", "94945"],
  ["fairfax", "Fairfax", "94930"],
  ["tiburon", "Tiburon", "94920"],
] as const;

test("ships the reviewed 502-city discovery catalog with nationwide coverage", () => {
  assert.equal(cityCatalog.cities.length, 502);
  const us = cityCatalog.cities.filter((city) => city.countryCode === "US");
  assert.equal(us.length, 250);
  assert.equal(new Set(us.map((city) => city.stateCode)).size, 51);
  assert.equal(cityCatalog.cities.filter((city) => city.countryCode !== "US").length, 252);
  assert.equal(new Set(cityCatalog.cities.filter((city) => city.countryCode !== "US").map((city) => city.countryCode)).size, 170);
  assert.equal(cityCatalogMetadata.license, "CC BY 4.0");
  assert.match(cityCatalogMetadata.attribution, /GeoNames/);
  assert.match(cityCatalog.note, /not a business inventory/i);
});

test("preserves all eight original Marin slugs, descriptions, ZIPs and featured status", () => {
  for (const [slug, name, postalCode] of originalMarin) {
    const city = cityCatalog.cities.find((item) => item.slug === slug);
    assert.ok(city, `missing ${slug}`);
    assert.equal(city.name, name);
    assert.equal(city.postalCode, postalCode);
    assert.equal(city.status, "ACTIVE");
    assert.equal(city.featured, true);
    assert.ok(city.description && city.description.length > 60);
    assert.equal(city.country, "United States");
    assert.equal(city.countryCode, "US");
    assert.equal(city.stateCode, "CA");
  }
  assert.equal(cityCatalog.cities.filter((city) => city.featured).length, 8);
});

test("catalog city identities and slugs are unique and coordinates are valid", () => {
  const identities = new Set<string>();
  const slugs = new Set<string>();
  for (const city of cityCatalog.cities) {
    const identity = `${city.name.toLowerCase()}|${city.stateCode}|${city.countryCode}`;
    assert.ok(!identities.has(identity), `duplicate identity ${identity}`);
    assert.ok(!slugs.has(city.slug), `duplicate slug ${city.slug}`);
    identities.add(identity);
    slugs.add(city.slug);
    assert.ok(city.name.trim() && city.state.trim() && city.country.trim());
    assert.ok(city.description.length > 40);
    assert.match(city.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    const lat = Number(city.lat);
    const lng = Number(city.lng);
    assert.ok(Number.isFinite(lat) && lat >= -90 && lat <= 90);
    assert.ok(Number.isFinite(lng) && lng >= -180 && lng <= 180);
    if (!originalMarin.some(([slug]) => slug === city.slug)) assert.equal(city.postalCode, null);
  }
});

test("discovery catalog examples use readable country and region labels", () => {
  const tokyo = cityCatalog.cities.find((city) => city.countryCode === "JP")!;
  const paris = cityCatalog.cities.find((city) => city.countryCode === "FR")!;
  const london = cityCatalog.cities.find((city) => city.name === "London" && city.countryCode === "GB")!;
  const sydney = cityCatalog.cities.find((city) => city.name === "Sydney" && city.countryCode === "AU")!;
  assert.ok(tokyo && paris && london && sydney);
  assert.equal(cityLocationLabel(tokyo), "Tokyo, Japan");
  assert.equal(cityLocationLabel(paris), "Paris, France");
  assert.equal(cityLocationLabel(london), "London, United Kingdom");
  assert.equal(cityLocationLabel(sydney), "Sydney, Australia");
  assert.equal(cityRegionLabel(tokyo), `${tokyo.state}, Japan`);
  assert.equal(cityAddressLabel(tokyo, "100-0001"), `Tokyo, ${tokyo.state}, Japan 100-0001`);
  assert.equal(isUnitedStates(tokyo), false);
  const sanRafael = cityCatalog.cities.find((city) => city.slug === "san-rafael")!;
  assert.equal(cityLocationLabel(sanRafael), "San Rafael, CA");
  assert.equal(cityAddressLabel(sanRafael, "94901"), "San Rafael, California 94901");
});

test("city search matches names, regions, countries and codes, including Unicode names", () => {
  const example = cityCatalog.cities.find((city) => city.countryCode === "MX")!;
  const option = { ...example, id: example.slug };
  for (const query of [example.name, example.country, example.countryCode, example.stateCode]) {
    assert.equal(matchesCity(option, query), true, query);
  }
  assert.equal(matchesCity(option, "not-a-real-city"), false);
  assert.equal(matchesCity(option, "   "), true);
  assert.equal(matchesCity(option, example.name.toUpperCase()), true);
  assert.equal(matchesCity({ ...option, name: "São Paulo", country: "Brasil" }, "são"), true);
  assert.equal(matchesCity({ ...option, name: "Zürich" }, "zür"), true);
  for (const city of cityCatalog.cities) {
    assert.equal(matchesCity({ ...city, id: city.slug }, city.name), true, city.name);
  }
});

test("directory US and worldwide filters combine scope and searchable location", () => {
  const rows: DirectoryCity[] = cityCatalog.cities.map((city) => ({ ...city, id: city.slug, count: 0 }));
  const us = filterDirectoryCities(rows, "", "US");
  const world = filterDirectoryCities(rows, "", "world");
  assert.equal(us.length, 250);
  assert.equal(world.length, 252);
  assert.equal(filterDirectoryCities(rows, "", "all").length, 502);
  assert.ok(us.every(isUnitedStates));
  assert.ok(world.every((city) => !isUnitedStates(city)));
  assert.equal(filterDirectoryCities(rows, "Japan", "world").some((city) => city.name === "Tokyo"), true);
  assert.equal(filterDirectoryCities(rows, "Tokyo", "US").length, 0);
  assert.equal(filterDirectoryCities(rows, "CA", "US").every((city) => city.countryCode === "US"), true);
});
