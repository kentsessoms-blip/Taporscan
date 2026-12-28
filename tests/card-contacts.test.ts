import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeExchange, saveCardExchange, noteTags, filterContacts, contactCsv,
  contactVcard, createVcard, csvText, followUpDraft, publicCardUrl, signatureText, type ContactRow,
} from "../lib/card-contacts";

const fixture = {
  slug:"example-business", name:"Taylor Example", email:"taylor@example.test", phone:"+1 (919) 555-0100",
  message:"Please tell me about your services.", consent:true, businessId:"wrong-workspace",
};
const row: ContactRow = {
  id:"synthetic", name:"Taylor Example", email:"taylor@example.test", phone:"+19195550100",
  message:"Question", source:"CARD", status:"NEW", notes:"Asked for details #Quote #NEW #quote", consent:true,
  createdAt:"2026-12-28T08:00:00Z",
};

test("explicit consent required, malformed details rejected, and contact method required", () => {
  for (const consent of [false, undefined, "true", 1]) assert.throws(() => normalizeExchange({...fixture, consent}), /agree/);
  for (const input of [
    {...fixture, email:"wrong"}, {...fixture, phone:"123"},
    {...fixture, email:"", phone:""}, {...fixture, name:"A\nB"},
    {...fixture, slug:"../business"}, {...fixture, email:"x@example.test?subject=x"}
  ]) assert.throws(() => normalizeExchange(input));
  assert.equal(normalizeExchange(fixture).phone,"+19195550100");
  assert.equal(normalizeExchange({...fixture, message:""}).message,null);
});

test("exchange resolves intended active card server-side, not a client-supplied workspace", async () => {
  const records: unknown[] = [];
  const id = await saveCardExchange(normalizeExchange(fixture), {
    activeCardBusiness: async slug => slug === "example-business" ? "intended-workspace" : null,
    insert: async record => {records.push(record);return "saved-id";},
  });
  assert.equal(id,"saved-id");
  assert.deepEqual(records,[{
    businessId:"intended-workspace",name:"Taylor Example",email:"taylor@example.test",phone:"+19195550100",
    message:"Please tell me about your services.",source:"CARD",status:"NEW",consent:true,
  }]);
});

test("inactive or missing card never persists, and unchecked consent fails before lookup", async () => {
  let inserts = 0, lookups = 0;
  const deps = { activeCardBusiness: async () => {lookups++;return null;}, insert: async () => {inserts++;return "bad";} };
  assert.equal(await saveCardExchange(normalizeExchange(fixture),deps),null);
  await assert.rejects(saveCardExchange({...normalizeExchange(fixture),consent:false} as never,deps), /consent/);
  assert.equal(inserts,0);
  assert.equal(lookups,1);
});

test("private note tags normalize, deduplicate, search and filter by status and tag", () => {
  assert.deepEqual(noteTags(row.notes),["quote","new"]);
  assert.deepEqual(filterContacts([row],"asked for","NEW","quote"),[row]);
  assert.deepEqual(filterContacts([row],"taylor","CLOSED","quote"),[]);
  assert.deepEqual(filterContacts([row],"taylor","NEW","missing"),[]);
});

test("CSV contains only consented rows and neutralizes spreadsheet formulas", () => {
  const csv = contactCsv([row,{...row,id:"2",name:"Unconsented",consent:false}]);
  assert.ok(csv.includes("Taylor Example"));
  assert.ok(csv.includes("quote; new"));
  assert.ok(!csv.includes("Unconsented"));
  assert.equal(csvText('=HYPERLINK("https://example.test")'),"\"'=HYPERLINK(\"\"https://example.test\"\")\"");
  assert.equal(csvText("  +1"),"\"'  +1\"");
  assert.equal(csvText("A,\"B\""),"\"A,\"\"B\"\"\"");
});

test("vCard escapes newlines, commas and semicolons, and omits private lead notes", () => {
  const v = createVcard({name:"Example, LLC\r\nX-BAD:inject", organization:"Example; LLC", address:["1 Road","Nassau","","","Bahamas"],website:"javascript:bad"});
  assert.ok(v.includes("FN:Example\\, LLC\\nX-BAD:inject"));
  assert.ok(!v.includes("\r\nX-BAD"));
  assert.ok(v.includes("ORG:Example\\; LLC"));
  assert.ok(v.includes("ADR;TYPE=WORK:;;1 Road;Nassau;;;Bahamas"));
  assert.ok(!v.includes("javascript"));
  assert.ok(!contactVcard(row)?.includes("Asked for"));
  assert.equal(contactVcard({...row,consent:false}),null);
});

test("follow-up is an ordinary editable draft only for a consented contact", () => {
  const draft = followUpDraft(row,"Example Business");
  assert.ok(draft?.includes("Hi Taylor"));
  assert.ok(draft?.includes("sharing your contact details"));
  assert.equal(followUpDraft({...row,consent:false},"Example"),null);
  assert.equal(followUpDraft({...row,email:null,phone:null},"Example"),null);
});

test("canonical direct-card QR never falls back to localhost, unsafe URLs or wrong host", () => {
  assert.equal(publicCardUrl("https://taporscan.app","/card/example-business"),"https://taporscan.app/card/example-business");
  assert.equal(publicCardUrl("https://www.taporscan.app/","/s/ABC123"),"https://www.taporscan.app/s/ABC123");
  for (const site of [undefined,"http://localhost:3000","http://taporscan.app","https://evil.test","https://taporscan.app.evil.test","https://u:p@taporscan.app","https://taporscan.app/other","https://taporscan.app?x=1"]) {
    assert.equal(publicCardUrl(site,"/card/example-business"),null);
  }
  assert.equal(publicCardUrl("https://taporscan.app","//evil.test"),null);
  assert.equal(publicCardUrl("https://taporscan.app","/card/../evil"),null);
  assert.ok(signatureText("Example",null,null,null,"https://taporscan.app/card/example").includes("https://taporscan.app/card/example"));
});
