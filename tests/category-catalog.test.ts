import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { catalog, categoryGroup, groupedCategories, matchesCategory, missingCategories, normalizeCategory } from "../lib/category-catalog";
import { inferCategorySlug } from "../lib/search-intent";

const originals = ["solar-energy", "dental", "coffee-cafes", "auto-repair", "hvac-heating", "roofing",
  "garden-landscaping", "plumbing", "bike-shops", "flowers-gifts", "fitness-wellness", "restaurants"];

test("all category names and URLs are distinct and meet storage limits", () => {
  assert.equal(catalog.length, 500);
  assert.equal(new Set(catalog.map(item => item.slug)).size, catalog.length);
  assert.equal(new Set(catalog.map(item => normalizeCategory(item.name))).size, catalog.length);
  assert.equal(new Set(catalog.map(item => item.sortOrder)).size, catalog.length);
  for (const row of catalog) {
    assert.match(row.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(row.slug.length <= 160 && row.name.length <= 120 && row.description.length <= 500);
    assert.ok(row.aliases.length > 0 && row.name && row.icon && row.group);
  }
});

test("a clean install includes all groups and preserves original slugs and order", () => {
  assert.equal(missingCategories([]).length, 500);
  assert.deepEqual(catalog.filter(item => item.sortOrder <= 12).sort((a,b) => a.sortOrder-b.sortOrder).map(x => x.slug), originals);
  const groups = groupedCategories(catalog);
  assert.equal(groups.length, 50);
  assert.ok(groups.every(group => group.items.length === 10));
});

test("an upgrade adds only new services and repeat installs are empty", () => {
  const existing = catalog.filter(item => originals.includes(item.slug));
  const additions = missingCategories(existing);
  assert.equal(additions.length, 488);
  assert.equal(missingCategories([...existing, ...additions]).length, 0);
  assert.ok(!missingCategories([{ name:"Old custom name", slug:"barbershops" }]).some(x => x.slug === "barbershops"));
  assert.ok(!missingCategories([{ name:"  bArBeRsHoPs  ", slug:"barber-1" }]).some(x => x.slug === "barbershops"));
});

test("catalog and locally added categories remain browsable and searchable", () => {
  const custom = { name: "Vintage radios", slug: "radio-repairs" };
  assert.equal(categoryGroup(custom), "Other local services");
  assert.equal(inferCategorySlug("vintage radios nearby", [custom]), custom.slug);
  assert.ok(matchesCategory(custom, "radio"));
  assert.equal(groupedCategories([...catalog,custom]).flatMap(g => g.items).length, 501);
  assert.ok(catalog.every(item => matchesCategory(item, item.name)));
  assert.ok(catalog.every(item => matchesCategory(item, item.slug)));
  assert.ok(catalog.filter(item => matchesCategory(item, "marine and island")).length >= 10);
});

test("every exact category title resolves back to its own slug", () => {
  for (const entry of catalog) assert.equal(inferCategorySlug(entry.name, catalog), entry.slug, entry.name);
});

test("specific services take priority over generic terms regardless of order", () => {
  for (const [query, expected] of [
    ["I need a mobile diesel mechanic","mobile-diesel-mechanics"],
    ["swimming with pigs","swimming-pig-tours"],
    ["Reefer repair","refrigerated-trailer-repair"],
    ["island golf cart rentals","island-golf-cart-rentals"],
    ["I need a diesel mechanic nearby", "truck-repair-diesel-service"],
    ["semi towing near me", "heavy-duty-towing"],
    ["truck tires", "truck-parts-tires"],
    ["where is a food truck?", "food-trucks"],
    ["local water taxi", "ferries-water-taxis"],
    ["seafood restaurants", "seafood-restaurants"],
    ["barber shop", "barbershops"],
    ["airport transfer", "airport-shuttles"],
    ["coffee & cafés", "coffee-cafes"],
    ["a truck insurance agent", "truck-insurance-compliance"],
    ["where is a mobile truck repair shop", "truck-repair-diesel-service"],
    ["we need a freight broker", "freight-brokers-dispatch"],
    ["can you find a plumber?", "plumbing"],
    ["need a pet sitter", "pet-sitting-walking"],
    ["dog grooming", "pet-grooming"],
  ]) {
    assert.equal(inferCategorySlug(query, catalog), expected, query);
    assert.equal(inferCategorySlug(query, [...catalog].reverse()), expected, query);
  }
});

test("filter accepts partial words, accented names and service aliases", () => {
  for (const [query, slug] of [["café","coffee-cafes"],["diesel mech","truck-repair-diesel-service"],
     ["barber shop near me","barbershops"],["heavy wrecker","heavy-duty-towing"],["CDL","driving-cdl-schools"]]) {
    assert.ok(catalog.some(row => row.slug === slug && matchesCategory(row, query)), query);
  }
  assert.equal(inferCategorySlug("barometer reading", catalog), null);
  assert.equal(inferCategorySlug("heather", catalog), null);
});

test("all 32 previously mapped names, slugs, icons and positions remain intact", () => {
  const mapping = JSON.parse(readFileSync("docs/category-icon-mapping.json", "utf8")) as {
    categories: { slug: string; icon: string; sortOrder: number; name: string; description: string }[];
  };
  for (const row of mapping.categories) {
    const match = catalog.find(c => c.slug === row.slug);
    assert.ok(match, row.slug);
    for (const field of ["name","icon","sortOrder","description"] as const) assert.equal(match[field], row[field]);
  }
  assert.equal(missingCategories(mapping.categories).length, 468);
});

test("installing over the previous 210 services adds exactly 290 specialties", () => {
  const previous = catalog.filter(item => item.sortOrder <= 210);
  assert.equal(previous.length,210);
  assert.equal(missingCategories(previous).length,290);
});
