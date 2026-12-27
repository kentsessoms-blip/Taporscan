import { strict as assert } from "node:assert";
import test from "node:test";
import { marketLinks, safeMarketUrl, validateHighlights } from "../lib/market-lookup";

const business = { name: "Example Repair", city: "Raleigh", website: "https://example.com" };
const source = (title:string, url="https://local.example/news") => ({ title,url,snippet:"",domain:"unused" });

test("possible mentions need a name, a city and a distinct external source", () => {
  const item = "Raleigh customers discuss Example Repair";
  const matches = marketLinks("mentions",business,[
    source(item), source(item,"https://local.example/news#other"), source("Example Repair in Boston"),
    source("Other Repair in Raleigh"),source(item,"https://shop.example.com"),source(item,"javascript:void(0)"),
  ]);
  assert.equal(matches.length,1);
  assert.equal(matches[0].label,"local.example");
  assert.equal(safeMarketUrl("https://user:pass@local.example"),undefined);
  assert.equal(safeMarketUrl("data:text/html,test"),undefined);
});

test("competitor results exclude the selected brand and its own website", () => {
  const matches = marketLinks("competitors",business,[
    source("Example Repair Raleigh"),source("Raleigh repair services","https://www.example.com"),
    source("Other Repair in Raleigh","https://other.example"),source("Other Repair in Durham"),
  ]);
  assert.deepEqual(matches.map(row => row.label),["other.example"]);
});

test("a model can highlight at most three existing source indices", () => {
  assert.deepEqual(validateHighlights([2,-1,"3",2,1,0,3,1.2,100],4),[2,1,0]);
  assert.deepEqual(validateHighlights({url:"not a result"},5),[]);
});
