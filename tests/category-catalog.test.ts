import test from "node:test";
import assert from "node:assert/strict";
import { catalog, launchCatalog, missingCategories, matchesCategory, normalizeCategory } from "../lib/category-catalog";
import { inferCategorySlug, keywordCategorySlugs } from "../lib/search-intent";

test("12 existing services plus the exact 15 additions and 49 reserved entries", () => {
  assert.equal(catalog.length, 76);
  assert.equal(launchCatalog.length, 27);
  assert.equal(new Set(catalog.map(c => c.slug)).size, 76);
  assert.equal(new Set(catalog.map(c => normalizeCategory(c.name))).size, 76);
  assert.equal(new Set(catalog.map(c => c.sortOrder)).size, 76);
  const initial = launchCatalog.slice(0,12);
  assert.deepEqual(initial.map(c => c.slug), ["solar-energy","dental","coffee-cafes","auto-repair","hvac-heating","roofing","garden-landscaping","plumbing","bike-shops","flowers-gifts","fitness-wellness","restaurants"]);
  assert.deepEqual(missingCategories(initial).map(c => c.sortOrder),[13,14,15,16,17,18,19,21,22,23,26,25,24,30,29]);
  assert.equal(missingCategories([]).length, 27);
  assert.equal(missingCategories(launchCatalog).length, 0);
  assert.equal(missingCategories([...initial,{slug:"salon",name:" Beauty Salons & Barbers "}]).length,14);
  for (const row of catalog) {
    assert.match(row.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(row.icon && row.description && row.aliases.length);
    assert.equal(inferCategorySlug(row.name, catalog),row.slug,row.name);
  }
});

test("great barber never means bar or eat, even before installation", () => {
  for (const q of ["great barber","Great barber!","barber shop near me","a great barber"]) {
    assert.equal(inferCategorySlug(q, launchCatalog.slice(0,12)),null);
    assert.equal(inferCategorySlug(q, [...catalog].reverse()),"beauty-salons-barbers");
    assert.deepEqual(keywordCategorySlugs(q),["beauty-salons-barbers"]);
    assert.ok(matchesCategory(launchCatalog[12], q.replace(/^a /,"")));
  }
  assert.deepEqual(keywordCategorySlugs("Smith Auto Repair"),[]);
  assert.equal(inferCategorySlug("barometer",catalog),null);
});

test("each launch service is reachable from keywords, AI and the category browser", () => {
  const examples = ["haircut","pedicure","electrical repair","walk-in clinic","realtor","guesthouse","clothing store","mobile detailing","jump start","used car dealer","kitchen remodel","office cleaning","vet clinic","lawyer","exterminator"];
  examples.forEach((term,i) => {
    const row = launchCatalog[i+12];
    assert.ok(matchesCategory(row, term),term);
    assert.deepEqual(keywordCategorySlugs(term),[row.slug],term);
    assert.equal(inferCategorySlug(term,launchCatalog),row.slug,term);
  });
});

test("later services have the requested names and no duplicate fishing category", () => {
  for (const [term,name] of [["fishing charters","Water Sports & Boat Charters"],["smog check","Vehicle Inspection & Emissions"],["tree removal","Tree Services"]]) {
    const target = catalog.find(c => c.name === name)!;
    assert.equal(inferCategorySlug(term,catalog),target.slug);
    assert.equal(inferCategorySlug(term,launchCatalog),null);
    assert.deepEqual(keywordCategorySlugs(term),[target.slug]);
  }
  assert.ok(!catalog.some(c=>c.slug==="fishing-charters" || c.group.includes("Trucking")));
  assert.ok(!matchesCategory(launchCatalog[6],"tree"));
  assert.equal(inferCategorySlug("truck repair",launchCatalog),"auto-repair");
  assert.equal(inferCategorySlug("truck dealer",launchCatalog),"car-dealerships");
});
