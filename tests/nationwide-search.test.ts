import { strict as assert } from "node:assert";
import test from "node:test";
import { locationLabel, locationQuery, mapsSearch, parseLocation, resolveDirectorySearch, US_STATES } from "../lib/directory-location";
import { scopedPlaces } from "../lib/nationwide-discovery";

test("every state and DC work by full name or abbreviation without preloaded cities", () => {
  assert.equal(Object.keys(US_STATES).length, 51);
  for (const [code,name] of Object.entries(US_STATES)) {
    for (const state of [code,name.toLowerCase(),name]) {
      assert.deepEqual(parseLocation(state), { country: "US", state: code });
      assert.deepEqual(parseLocation("Example, " + state), { country: "US", state: code, name: "Example" });
    }
  }
  assert.deepEqual(resolveDirectorySearch({ q:"diesel mechanic" }).loc, { country:"US" });
});

test("a location remains a filter even when that city has no profiles", () => {
  for (const q of ["truck repair in Raleigh, NC","truck repair near Raleigh North Carolina", "truck repair Raleigh, NC"]) {
    const result = resolveDirectorySearch({ q }, [{name:"San Rafael",slug:"san-rafael",stateCode:"CA"}]);
    assert.equal(result.q,"truck repair");
    assert.deepEqual(result.loc, { name:"Raleigh", state:"NC", country:"US" });
    assert.equal(locationQuery(result.q,result.loc),"truck repair Raleigh, NC United States");
  }
  for (const where of ["Spring Hope NC", "Spring Hope, North Carolina"]) {
    assert.equal(locationLabel(parseLocation(where)), "Spring Hope, NC");
  }
  assert.equal(parseLocation("Washington","DC").name,"Washington");
  assert.equal(parseLocation("New York","NY").name,"New York");
  assert.equal(parseLocation("Portland, ME").state,"ME");
  assert.equal(parseLocation("Portland, OR").state,"OR");
  assert.equal(parseLocation("Fort Wayne, IN").state,"IN");
  assert.equal(resolveDirectorySearch({q:"barbers in Honolulu, HI"}).loc.state,"HI");
  assert.equal(parseLocation("Anchorage Alaska").state,"AK");
});

test("ZIP search preserves leading zeros and accepts ZIP+4", () => {
  assert.equal(parseLocation("02108-1212").zip,"02108");
  assert.equal(resolveDirectorySearch({q:"truck repair 00501"}).loc.zip,"00501");
  assert.equal(resolveDirectorySearch({q:"02108"}).q,"");
  assert.equal(resolveDirectorySearch({zip:"02108"}).loc.zip,"02108");
  assert.equal(locationLabel(parseLocation("Boston MA 02108")), "Boston, MA 02108");
  assert.ok(parseLocation("0210").error);
  assert.ok(parseLocation("Raleigh, NC","WA").error);
  assert.ok(parseLocation("Raleigh, XX").error);
  assert.ok(parseLocation("10001","","02108").error);
  assert.ok(parseLocation("", "", "123ab").error);
});

test("legacy city pages still work, including international destinations", () => {
  const choices = [
    { name: "San Rafael", slug: "san-rafael", stateCode:"CA" },
    { name:"Toronto", slug:"toronto-ca", stateCode:"ON", countryCode:"CA" },
  ];
  assert.equal(resolveDirectorySearch({ city:"san-rafael" },choices).loc.slug,"san-rafael");
  assert.equal(resolveDirectorySearch({ city:"toronto-ca" },choices).loc.country,"CA");
  assert.equal(resolveDirectorySearch({ where:"Toronto, ON, CA" },choices).loc.country,"CA");
  assert.equal(resolveDirectorySearch({ city:"Durham" },choices).loc.name,"Durham");
  const link = new URL(mapsSearch("A&B + service Raleigh, NC"));
  assert.equal(link.searchParams.get("query"),"A&B + service Raleigh, NC");
});

test("outside places exclude wrong cities, states, ZIPs, countries and duplicates", () => {
  const address = { label:"Example Ave", countryCode:"USA", city:"Raleigh", stateCode:"NC", postalCode:"27601" };
  const result = { title:"Example shop", resultType:"place", address };
  const cities = [result,result,{ ...result, resultType:"locality" },
    ...[{countryCode:"CAN"},{city:"Durham"},{stateCode:"WV"},{postalCode:"27602"}].map(v => ({...result,title:"Another shop",address:{...address,...v}}))];
  const rows = scopedPlaces(cities,parseLocation("Raleigh NC 27601"));
  assert.equal(rows.length,1);
  assert.equal(rows[0].name,"Example shop");
  assert.equal(scopedPlaces(cities,parseLocation("Portland OR")).length,0);
  assert.equal(scopedPlaces(cities,parseLocation("invalid, ZZ")).length,0);
});
