import assert from "node:assert/strict";
import test from "node:test";
import { calculateTapScore } from "../lib/tapscore";

const completeBusiness = {
  description: "A complete description.",
  tagline: "A clear tagline.",
  logoUrl: "/logo.webp",
  coverUrl: "/cover.webp",
  gallery: ["/one.webp"],
  hours: [{ day: "Monday", open: "09:00", close: "17:00", closed: false }],
  services: [{ name: "Consultation", description: "On-site assessment" }],
  phone: "415-555-0100",
  website: "https://example.com",
  address: "1 Main Street",
  socialLinks: [
    { label: "Instagram", url: "https://instagram.com/example" },
    { label: "Facebook", url: "https://facebook.com/example" },
    { label: "LinkedIn", url: "https://linkedin.com/company/example" },
  ],
  directoryLinks: [
    { platform: "Google", url: "https://google.com/maps" },
    { platform: "Yelp", url: "https://yelp.com/biz/example" },
    { platform: "Bing", url: "https://bing.com/maps" },
    { platform: "Facebook", url: "https://facebook.com/example" },
  ],
  verificationLevel: "FULL" as const,
  yearsInBusiness: 12,
  serviceArea: "Marin County",
};

test("a complete, verified, responsive business can reach 100", () => {
  const result = calculateTapScore({
    business: completeBusiness,
    ratingAvg: 5,
    reviewCount: 50,
    responseRate: 100,
    avgResponseHours: 12,
    recentReviewCount: 4,
  });
  assert.equal(result.score, 100);
  assert.deepEqual(result.breakdown, {
    profile: 20,
    verification: 25,
    reviews: 25,
    responsiveness: 15,
    reach: 15,
  });
  assert.deepEqual(result.suggestions, []);
});

test("a sparse profile scores low and gets actionable suggestions", () => {
  const result = calculateTapScore({
    business: {
      description: null,
      tagline: null,
      logoUrl: null,
      coverUrl: null,
      gallery: [],
      hours: [],
      services: [],
      phone: null,
      website: null,
      address: "1 Main Street",
      socialLinks: [],
      directoryLinks: [],
      verificationLevel: "NONE",
      yearsInBusiness: null,
      serviceArea: null,
    },
    ratingAvg: 3,
    reviewCount: 0,
    responseRate: 0,
    avgResponseHours: null,
    recentReviewCount: 0,
  });
  assert.ok(result.score < 10, `expected a low score, got ${result.score}`);
  assert.ok(result.suggestions.length >= 4);
  assert.ok(result.suggestions.some((item) => item.includes("verification")));
});

test("rating points clamp at zero below three stars", () => {
  const low = calculateTapScore({
    business: completeBusiness,
    ratingAvg: 1,
    reviewCount: 50,
    responseRate: 100,
    avgResponseHours: 12,
    recentReviewCount: 4,
  });
  const high = calculateTapScore({
    business: completeBusiness,
    ratingAvg: 5,
    reviewCount: 50,
    responseRate: 100,
    avgResponseHours: 12,
    recentReviewCount: 4,
  });
  assert.equal(low.breakdown.reviews, high.breakdown.reviews - 10);
});

test("response speed awards 5, 3, or 1 point by tier", () => {
  const scoreFor = (avgResponseHours: number | null) =>
    calculateTapScore({
      business: completeBusiness,
      ratingAvg: 4.5,
      reviewCount: 20,
      responseRate: 100,
      avgResponseHours,
      recentReviewCount: 2,
    }).breakdown.responsiveness;

  assert.equal(scoreFor(12), 15);
  assert.equal(scoreFor(48), 13);
  assert.equal(scoreFor(120), 11);
  assert.equal(scoreFor(null), 10);
});
