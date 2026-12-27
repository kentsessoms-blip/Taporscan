import test from "node:test";
import assert from "node:assert/strict";
import { countries, countryByName } from "../lib/countries";
import { resolveDirectorySearch, locationInput, postalKey } from "../lib/directory-location";
import { scopedPlaces } from "../lib/nationwide-discovery";

test("worldwide by default, all country choices and country-only searches", () => {
  assert.equal(resolveDirectorySearch({q:"great barber"}).loc.country,"ALL");
  assert.equal(countries.length,249);
  assert.equal(new Set(countries.map(c=>c.alpha3)).size,249);
  for (const { name,code } of countries) {
    assert.equal(countryByName(name),code);
    assert.deepEqual(resolveDirectorySearch({country:code}).loc,{country:code});
  }
  assert.ok(resolveDirectorySearch({country:"ZZ"}).loc.error);
  assert.ok(resolveDirectorySearch({country:"GB",where:"Paris, France"}).loc.error);
});
test("country, province, postal code and international city names survive resubmission", () => {
  for (const [country,where,name,state,zip] of [
    ["CA","Toronto, ON M5V 3A8","Toronto","ON","M5V 3A8"],
    ["GB","London, SW1A 1AA","London",undefined,"SW1A 1AA"],
    ["FR","Paris, 75001","Paris",undefined,"75001"],
    ["JP","京都市","京都市",undefined,undefined],
    ["AU","Sydney, NSW 2000","Sydney","NSW","2000"],
    ["BR","São Paulo, SP","São Paulo","SP",undefined],
  ] as const) {
    const {loc}=resolveDirectorySearch({country,where});
    assert.deepEqual([loc.country,loc.name,loc.state,loc.zip],[country,name,state,zip]);
    assert.deepEqual(resolveDirectorySearch({country,where:locationInput(loc)}).loc,loc);
  }
  assert.equal(resolveDirectorySearch({q:"great barber in Toronto, Canada"}).loc.country,"CA");
  assert.equal(resolveDirectorySearch({where:"San Diego, CA"}).loc.country,"US");
  assert.equal(resolveDirectorySearch({q:"great barber Raleigh, NC"}).q,"great barber");
  assert.equal(postalKey("m5v 3a8"),"M5V3A8");
});
test("outside places are scoped by country and preserve non-Latin text", () => {
  const item={title:"店",resultType:"place",address:{label:"京都市",city:"京都市",countryCode:"JPN"}};
  const wrong={...item,address:{...item.address,city:"東京",label:"東京"}};
  assert.equal(scopedPlaces([wrong,item],{country:"JP",name:"京都市"}).length,1);
  assert.equal(scopedPlaces([item],{country:"CA"}).length,0);
});
