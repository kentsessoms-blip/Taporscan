import assert from "node:assert/strict";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { Building2 } from "lucide-react";
import { categoryIconMap } from "../lib/category-icons";
import { CategoryIcon } from "../components/logo";

const mappingPath = fileURLToPath(new URL("../docs/category-icon-mapping.json", import.meta.url));
const mapping = JSON.parse(readFileSync(mappingPath, "utf8")) as {
  status: string;
  categories: Array<{
    state: string;
    slug: string;
    name: string;
    description: string;
    icon: string;
    featured: boolean;
    sortOrder: number;
  }>;
};

test("category icon allowlist contains the 35 approved symbols", () => {
  assert.equal(Object.keys(categoryIconMap).length, 35);
  assert.ok(categoryIconMap.Building2, "the fallback icon must remain supported");
  for (const icon of ["BedDouble", "House", "Plane", "Ship", "Fish", "KeyRound", "CarTaxiFront", "ShoppingCart", "Pill", "Hammer", "Zap", "Shirt", "Gem", "Sofa", "Landmark", "Cake"]) {
    assert.ok(categoryIconMap[icon], `${icon} must be available to category editors`);
  }
});

test("new category symbols render and unknown names keep the building fallback", () => {
  const fallback = renderToStaticMarkup(createElement(Building2, { className: "h-5 w-5" }));
  const hotels = renderToStaticMarkup(createElement(CategoryIcon, { name: "BedDouble" }));
  assert.match(hotels, /^<svg/);
  assert.notEqual(hotels, fallback);
  for (const name of [undefined, null, "NotAnIcon"]) {
    assert.equal(renderToStaticMarkup(createElement(CategoryIcon, { name })), fallback);
  }
});

test("the review configuration covers 12 seeded and 20 proposed categories", () => {
  assert.equal(mapping.status, "review-only");
  assert.equal(mapping.categories.length, 32);
  assert.equal(mapping.categories.filter((row) => row.state === "seeded").length, 12);
  assert.equal(mapping.categories.filter((row) => row.state === "proposed").length, 20);
  assert.equal(new Set(mapping.categories.map((row) => row.slug)).size, 32);
  assert.deepEqual(mapping.categories.map((row) => row.sortOrder), Array.from({ length: 32 }, (_, index) => index + 1));
});

test("every reviewed category uses a supported icon and proposed additions stay unfeatured", () => {
  for (const row of mapping.categories) {
    assert.ok(categoryIconMap[row.icon], `${row.name} has an unsupported icon`);
    assert.ok(row.name.length >= 2 && row.name.length <= 120);
    assert.ok(row.description.length > 0 && row.description.length <= 500);
    if (row.state === "proposed") assert.equal(row.featured, false);
  }
});

test("the seeded mapping preserves the existing category icons", () => {
  assert.deepEqual(
    Object.fromEntries(mapping.categories.filter((row) => row.state === "seeded").map((row) => [row.slug, row.icon])),
    {
      "solar-energy": "Sun",
      dental: "Stethoscope",
      "coffee-cafes": "Coffee",
      "auto-repair": "Car",
      "hvac-heating": "Wind",
      roofing: "Home",
      "garden-landscaping": "Flower2",
      plumbing: "Wrench",
      "bike-shops": "Bike",
      "flowers-gifts": "Flower2",
      "fitness-wellness": "Activity",
      restaurants: "Utensils",
    },
  );
});
