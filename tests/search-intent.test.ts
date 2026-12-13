import assert from "node:assert/strict";
import test from "node:test";
import { inferCategorySlug, type CategoryHint } from "../lib/search-intent";

const categories: CategoryHint[] = [
  { slug: "roofing", name: "Roofing" },
  { slug: "plumbing", name: "Plumbing" },
  { slug: "hvac-heating", name: "HVAC & Heating" },
  { slug: "dental", name: "Dental" },
  { slug: "flowers-gifts", name: "Flowers & Gifts" },
  { slug: "coffee-cafes", name: "Coffee & Cafes" },
  { slug: "auto-repair", name: "Auto Repair" },
];

test("infers roofing from a storm-damage description", () => {
  assert.equal(
    inferCategorySlug("my roof is leaking after the storm", categories),
    "roofing",
  );
});

test("infers plumbing from common plumbing problems", () => {
  assert.equal(
    inferCategorySlug("the pipe under my sink is clogged and leaking", categories),
    "plumbing",
  );
  assert.equal(inferCategorySlug("I need a plumber", categories), "plumbing");
});

test("infers dental from a dentist request", () => {
  assert.equal(inferCategorySlug("find a dentist for a cavity", categories), "dental");
});

test("infers flowers and gifts from a florist request", () => {
  assert.equal(
    inferCategorySlug("I need a bouquet delivered today", categories),
    "flowers-gifts",
  );
});

test("matches a category name directly", () => {
  assert.equal(inferCategorySlug("best coffee & cafes nearby", categories), "coffee-cafes");
});

test("returns null when the query has no service signal", () => {
  assert.equal(inferCategorySlug("something nearby that is open now", categories), null);
});

test("ignores keyword categories that are not in the directory", () => {
  assert.equal(inferCategorySlug("I need a dentist", [{ slug: "roofing", name: "Roofing" }]), null);
});
