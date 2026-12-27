import { strict as assert } from "node:assert";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fillReviewCard } from "../lib/review-card-artwork";

test("branded CR80 artwork has an empty slot with four QR modules of margin", () => {
  const template = readFileSync("public/images/products/taporscan-location-card.svg","utf8");
  assert.match(template,/width="53.98mm" height="85.6mm"/);
  const data = new Uint8Array(21*21);
  data[0] = data[1] = data[data.length-1] = 1;
  const svg = fillReviewCard(template,{ size:21,data });
  assert.ok(!svg.includes("CARD_QR"));
  assert.ok(svg.includes('d="M4 4h2v1h-2zM24 24h1v1h-1z"'));
  assert.throws(() => fillReviewCard(svg,{size:21,data}));
  assert.throws(() => fillReviewCard(template,{size:21,data:new Uint8Array(21*21)}));
});
