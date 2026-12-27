import assert from "node:assert/strict";
import test from "node:test";
import { assessReview, proAlerts, redactReview } from "../lib/review-triage";
import { aiPromote, analyzePublishedReview } from "../lib/ai";

test("ratings 1–3 cannot be downgraded, normal reviews remain normal", () => {
  for (const rating of [1,2,3,4,5]) {
    const result = assessReview({ rating, body:"Thanks for your time" },true,{complaint:false});
    assert.equal(result.priority,rating <= 3 ? "URGENT" : "NORMAL");
    assert.equal(Boolean(result.draft),rating <= 3);
  }
});

test("higher ratings with complaints, negations and serious incidents", () => {
  const check = (body:string) => assessReview({rating:4,body},true).priority;
  assert.equal(check("Friendly, but they overcharged me."),"URGENT");
  assert.equal(check("Never overcharged, no hidden fees."),"NORMAL");
  assert.equal(check("Waited 2 hours and nobody called."),"URGENT");
  for (const text of ["Unsafe equipment","Customer was injured","Racial discrimination","I will sue","I am taking legal action"]) {
    assert.equal(check(text),"CRITICAL",text);
  }
});

test("a higher-star AI complaint must cite the actual review", () => {
  const review={rating:5,body:"Kind staff, but the package was crushed."};
  const ai={complaint:true,evidence:"the package was crushed",summary:"Customer reports a crushed package.",topic:"service",draft:"Sorry to hear that. Please contact us privately."};
  assert.equal(assessReview(review,true,ai).priority,"URGENT");
  assert.equal(assessReview(review,true,ai).draft,ai.draft);
  assert.equal(assessReview(review,true,{...ai,evidence:"broken arm",topic:"injury"}).priority,"NORMAL");
  assert.equal(assessReview(review,true,{...ai,draft:"We are glad to see you again!"}).draft?.includes("glad"),false);
  assert.equal(assessReview(review,true,{...ai,summary:"Visit https://example.org"}).summary,null);
  assert.equal(assessReview(review,false,ai).draft,null);
  assert.equal(assessReview(review,false,ai).summary,null);
  assert.doesNotMatch(redactReview("Contact me at person@example.org or +14155550123"),/@|415/);
});

test("Pro entitlements honor canceled plans and included locations", () => {
  assert.equal(proAlerts({plan:"FREE",subscriptionStatus:null}),false);
  assert.equal(proAlerts({plan:"PRO",subscriptionStatus:"canceled"}),false);
  assert.equal(proAlerts({plan:"BUSINESS",subscriptionStatus:"active"}),true);
  assert.equal(proAlerts({plan:"PRO",subscriptionStatus:"included"}),true);
});

test("no AI or provider failure yields a neutral private draft, never marketing", async () => {
  const oldKey = process.env.OPENAI_API_KEY;
  const original = globalThis.fetch;
  const originalLog = console.error;
  try {
    console.error = () => {};
    globalThis.fetch = async () => { throw new Error("simulated failure"); };
    for (const configured of [false,true]) {
      if (configured) process.env.OPENAI_API_KEY = "stub";
      else delete process.env.OPENAI_API_KEY;
      const alert = await analyzePublishedReview({rating:1,body:"Unacceptable."},true);
      assert.equal(alert.priority,"URGENT");
      assert.equal(alert.ai,false);
      const response = await aiPromote({business:{name:"Sample",tagline:null,description:null,serviceArea:null},kind:"reply",tone:"professional",platform:"TapOrScan",context:"Public review (1/5). Terrible."});
      assert.match(response.text,/privately/);
      assert.doesNotMatch(response.text,/glad|invite|come back|quote/i);
    }
  } finally {
    if (oldKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY=oldKey;
    globalThis.fetch=original;
    console.error = originalLog;
  }
});
