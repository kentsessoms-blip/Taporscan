import { test } from "node:test";
import assert from "node:assert/strict";
import { uniqueListing, type Listing } from "../lib/listing-match";
import { siteOrigin, absoluteUrl } from "../lib/utils";
import { googleRedirectUri, listGoogleLocations, listGoogleReviews, createGoogleOAuthState } from "../lib/google-provider";
import { completeGoogleOAuthCallback } from "../lib/google-sync";
import { monthlyCents, subscriptionParams, validMonthlyPrice } from "../lib/stripe";
import { ecosystem } from "../lib/ecosystem";

const target = { name: "JTR Truck Repair", city: "Raleigh", state: "NC", phone: "919-555-0100" };
const right = { ...target, name: "JTR Truck Repair LLC", phone: "+19195550100" };
const same = (row: Listing) => row;

test("production never issues a loopback or insecure printed link", () => {
  for (const origin of [undefined, "", "http://localhost:3000", "https://127.0.0.1", "http://test.example", "https://a@evil.test", "https://a.test/x"]) {
    assert.equal(siteOrigin(origin, true), "https://taporscan.app");
  }
  assert.equal(siteOrigin("https://stage.example/", true), "https://stage.example");
  assert.equal(siteOrigin(undefined, false), "http://localhost:3000");
});

test("public scan, social share, subscription and Google callback share a single origin", () => {
  process.env.NEXT_PUBLIC_SITE_URL = "https://taporscan.app/";
  delete process.env.GOOGLE_OAUTH_REDIRECT_URI;
  assert.equal(absoluteUrl("/s/PILOT"), "https://taporscan.app/s/PILOT");
  assert.equal(absoluteUrl("/business/jtr#write-review"), "https://taporscan.app/business/jtr#write-review");
  assert.equal(googleRedirectUri(), "https://taporscan.app/api/integrations/google/callback");
  const checkout = subscriptionParams({ plan: "PRO", priceId: "price_trial", businessId: "jtr", customerId: "cus_trial", userId: "owner" });
  assert.equal(checkout.success_url, "https://taporscan.app/dashboard/billing?business=jtr&upgraded=1");
  assert.equal(checkout.cancel_url, "https://taporscan.app/dashboard/billing?business=jtr&canceled=1");
  assert.equal(checkout.mode, "subscription");
  assert.equal(checkout.subscription_data?.metadata?.businessId, "jtr");
  assert.deepEqual(checkout.line_items, [{ price: "price_trial", quantity: 1 }]);
});

test("Business Pro checkout checks the active USD price, amount and billing interval", () => {
  assert.equal(monthlyCents("PRO"), 3999);
  const price = { active:true, billing_scheme:"per_unit", currency:"usd", unit_amount:3999,
    recurring:{ interval:"month", interval_count:1, usage_type:"licensed", meter:null, trial_period_days:null } } as const;
  assert.equal(validMonthlyPrice("PRO",price), true);
  assert.equal(validMonthlyPrice("PRO",{...price, unit_amount:9999}), false);
  assert.equal(validMonthlyPrice("PRO",{...price, active:false}), false);
  assert.equal(validMonthlyPrice("PRO",{...price, currency:"cad"}), false);
  assert.equal(validMonthlyPrice("PRO",{...price, recurring:{...price.recurring,interval:"year"}}), false);
  assert.equal(validMonthlyPrice("PRO",{...price, recurring:null}), false);
});

test("same-name shops in different cities cannot inherit each other's ratings", () => {
  assert.equal(uniqueListing(target,[{...right,city:"Durham"},right],same), right);
  assert.equal(uniqueListing(target,[{...right, state:"SC"}],same), null);
  assert.equal(uniqueListing(target,[{...right, name:"JTR Truck Repair East"}],same), null);
  assert.equal(uniqueListing(target,[right, {...right}],same), null);
  assert.equal(uniqueListing(target,[{...right, phone:undefined}],same), null);
  const branch = {...target, street:"14 Pilot Street"};
  assert.equal(uniqueListing(branch,[{...right,street:"114 Pilot Street"}],same), null);
  assert.ok(uniqueListing(branch,[{...right,phone:null,street:"14 Pilot St, Raleigh, NC"}],same));
  assert.equal(uniqueListing({...target, website:"example.test"},[{...right, website:"example.test.invalid"}],same,true), null);
});

test("Google Business Information v1 location names are expanded for reviews v4 and cannot change parent",async()=>{
  const locations = (name:string) => async () => Response.json({locations:[{name,title:target.name}]});
  const list = await listGoogleLocations("mock","accounts/123",locations("locations/456"));
  assert.equal(list[0].resource, "accounts/123/locations/456");
  await assert.rejects(listGoogleLocations("mock","accounts/123",locations("accounts/999/locations/456")),/different account/);
  await assert.rejects(listGoogleReviews("mock", list[0].resource, async () => Response.json({
    reviews:[{name:"accounts/123/locations/222/reviews/x", reviewId:"x",starRating:"FIVE"}],
  })),/different location/);
});

test("OAuth callback uses the account owner's ID first in the membership check",async()=>{
  process.env.AUTH_SECRET = "test-only-secret-for-authentication-123";
  const state = await createGoogleOAuthState({businessId:"business",userId:"owner",nonce:"fake-nonce"});
  const args:string[]=[];
  await assert.rejects(completeGoogleOAuthCallback(state,"fake",{id:"owner",role:"USER"},async (user,business)=>{
    args.push(user,business);
    return false;
  }),/no longer have access/);
  assert.deepEqual(args,["owner","business"]);
});

test("gateway calls only send a pseudonym and the server credential stays out of the payload", async t => {
  const secret = "testing-only-not-a-real-service-credential";
  process.env.TMG_GATEWAY_TAPORSCAN_TOKEN = secret;
  t.after(() => {delete process.env.TMG_GATEWAY_TAPORSCAN_TOKEN;});
  const stub = t.mock.method(globalThis,"fetch", async ()=>Response.json({ok:true,match:null}));
  await ecosystem("here.geocode",{q:"Raleigh NC"},"source-address");
  const [url,opts] = stub.mock.calls[0].arguments;
  assert.equal(String(url),"https://adventurous-nexus-command-core.base44.app/api/public-routes/tmg-taporscan");
  assert.equal(new Headers(opts?.headers).get("authorization"),"Bearer "+secret);
  assert.equal(opts?.redirect,"error");
  const raw = String(opts?.body);
  assert.ok(!raw.includes(secret) && !raw.includes("source-address"));
  assert.match(JSON.parse(raw).actor,/^[a-f0-9]{64}$/);
});
