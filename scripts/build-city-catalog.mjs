import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const US_COUNT = 242;
const minimumPopulation = 100_000;
const sourceDirectory = process.env.GEONAMES_DIR || "/tmp/taporscan-catalog";
const sourceUrl = "https://download.geonames.org/export/dump/";
const retrievedAt = "2026-12-30";

const stateCodes = {
  Alabama: "AL", Alaska: "AK", Arizona: "AZ", Arkansas: "AR", California: "CA",
  Colorado: "CO", Connecticut: "CT", Delaware: "DE", "District of Columbia": "DC",
  Florida: "FL", Georgia: "GA", Hawaii: "HI", Idaho: "ID", Illinois: "IL",
  Indiana: "IN", Iowa: "IA", Kansas: "KS", Kentucky: "KY", Louisiana: "LA",
  Maine: "ME", Maryland: "MD", Massachusetts: "MA", Michigan: "MI", Minnesota: "MN",
  Mississippi: "MS", Missouri: "MO", Montana: "MT", Nebraska: "NE", Nevada: "NV",
  "New Hampshire": "NH", "New Jersey": "NJ", "New Mexico": "NM", "New York": "NY",
  "North Carolina": "NC", "North Dakota": "ND", Ohio: "OH", Oklahoma: "OK", Oregon: "OR",
  Pennsylvania: "PA", "Puerto Rico": "PR", "Rhode Island": "RI", "South Carolina": "SC",
  "South Dakota": "SD", Tennessee: "TN", Texas: "TX", Utah: "UT", Vermont: "VT",
  Virginia: "VA", Washington: "WA", "West Virginia": "WV", Wisconsin: "WI", Wyoming: "WY",
};

const existing = [
  { slug: "san-rafael", name: "San Rafael", state: "California", stateCode: "CA", postalCode: "94901", lat: "37.9735", lng: "-122.5311", description: "Marin County's civic and commercial hub, from downtown Fourth Street to the Canal and Terra Linda." },
  { slug: "mill-valley", name: "Mill Valley", state: "California", stateCode: "CA", postalCode: "94941", lat: "37.9060", lng: "-122.5450", description: "A redwood-lined town at the foot of Mount Tamalpais with a walkable downtown and a strong independent streak." },
  { slug: "sausalito", name: "Sausalito", state: "California", stateCode: "CA", postalCode: "94965", lat: "37.8591", lng: "-122.4853", description: "A waterfront town of houseboats, ferries, galleries, and hillside views back toward San Francisco." },
  { slug: "larkspur", name: "Larkspur", state: "California", stateCode: "CA", postalCode: "94939", lat: "37.9341", lng: "-122.5353", description: "Historic downtown Larkspur, the Marin Country Mart, and family-run shops along Magnolia Avenue." },
  { slug: "corte-madera", name: "Corte Madera", state: "California", stateCode: "CA", postalCode: "94925", lat: "37.9255", lng: "-122.5275", description: "A central Marin crossroads with the Town Center, local services, and easy access to the bay." },
  { slug: "novato", name: "Novato", state: "California", stateCode: "CA", postalCode: "94945", lat: "38.1074", lng: "-122.5697", description: "North Marin's largest city, with historic Old Town, family neighborhoods, and open space at the edge." },
  { slug: "fairfax", name: "Fairfax", state: "California", stateCode: "CA", postalCode: "94930", lat: "37.9871", lng: "-122.5886", description: "A small, lively town known for music, bikes, local food, and a fiercely independent main street." },
  { slug: "tiburon", name: "Tiburon", state: "California", stateCode: "CA", postalCode: "94920", lat: "37.8735", lng: "-122.4566", description: "A peninsula town of ferries, waterfront paths, and views across the bay to Angel Island." },
];

function clean(value) {
  return value.trim().replace(/\s+/g, " ");
}
function identity(city) {
  return `${city.name.toLowerCase()}|${city.stateCode}|${city.countryCode}`;
}
function slugFor(name, stateCode, countryCode) {
  return [
    clean(name).replace(/['’]/g, "").toLowerCase()
      .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "").slice(0, 80),
    stateCode.toLowerCase(),
    countryCode === "US" ? "" : countryCode.toLowerCase(),
  ].filter(Boolean).join("-");
}
function rows(text) {
  return text.split("\n").filter((line) => line && !line.startsWith("#"));
}

const countries = new Map();
for (const line of rows(await readFile(path.join(sourceDirectory, "countryInfo.txt"), "utf8"))) {
  const fields = line.split("\t");
  countries.set(fields[0], { code: fields[0], name: clean(fields[4]), continent: fields[8] });
}
const regions = new Map();
for (const line of rows(await readFile(path.join(sourceDirectory, "admin1CodesASCII.txt"), "utf8"))) {
  const fields = line.split("\t");
  regions.set(fields[0], fields[1]);
}
const byIdentity = new Map();
for (const line of rows(await readFile(path.join(sourceDirectory, "cities5000.txt"), "utf8"))) {
  const fields = line.split("\t");
  const population = Number(fields[14]);
  const countryCode = fields[8];
  const threshold = countryCode === "US" ? 40_000 : minimumPopulation;
  if (fields[6] !== "P" || population < threshold || !countries.has(countryCode)) continue;
  if (["PPLX", "PPLQ", "PPLH", "PPLW"].includes(fields[7])) continue;
  const country = countries.get(countryCode);
  const region = regions.get(`${countryCode}.${fields[10]}`) || country.name;
  const stateCode = countryCode === "US" ? stateCodes[region] : clean(fields[10]).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4) || countryCode;
  const name = clean(fields[2]);
  if (!name || !stateCode) continue;
  const lat = Number(fields[4]);
  const lng = Number(fields[5]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
  const record = { geonameId: fields[0], population, slug: slugFor(name, stateCode, countryCode), name, state: region, stateCode, country: country.name, countryCode, continent: country.continent, postalCode: null, lat: lat.toFixed(6), lng: lng.toFixed(6) };
  const key = identity(record);
  if (!byIdentity.has(key) || byIdentity.get(key).population < population) byIdentity.set(key, record);
}
const all = [...byIdentity.values()].sort((a, b) => b.population - a.population || a.name.localeCompare(b.name));
const selected = [];
const seen = new Set();
function add(record) {
  if (!record || seen.has(identity(record))) return;
  selected.push(record);
  seen.add(identity(record));
}
const us = all.filter((city) => city.countryCode === "US");
const perUSState = new Map();
for (const city of us) if (!perUSState.has(city.stateCode)) perUSState.set(city.stateCode, city);
for (const city of [...perUSState.values()].sort((a, b) => b.population - a.population)) add(city);
for (const city of us) { if (selected.filter((city) => city.countryCode === "US").length >= US_COUNT) break; add(city); }
const world = all.filter((city) => city.countryCode !== "US");
const perCountry = new Map();
for (const city of world) if (!perCountry.has(city.countryCode)) perCountry.set(city.countryCode, city);
for (const city of [...perCountry.values()].sort((a, b) => b.population - a.population)) add(city);
// Never drop a country's representative city to satisfy a round number.
const WORLD_COUNT = Math.max(252, perCountry.size);
for (const city of world) { if (selected.filter((city) => city.countryCode !== "US").length >= WORLD_COUNT) break; add(city); }
const slugs = new Set(existing.map((city) => city.slug));
const catalog = existing.map((city) => ({ ...city, country: "United States", countryCode: "US", status: "ACTIVE", featured: true, geonameId: null }));
for (const city of selected) {
  const description = `${city.name} is a city in ${city.state}, ${city.country}. Explore business profiles, contact details and customer reviews on TapOrScan, or add your local business to this city's directory.`;
  let slug = city.slug;
  let suffix = 2;
  while (slugs.has(slug)) slug = `${city.slug}-${suffix++}`;
  slugs.add(slug);
  catalog.push({ ...city, slug, description, status: "ACTIVE", featured: false });
}
if (catalog.length !== US_COUNT + WORLD_COUNT + existing.length) throw new Error(`Expected ${US_COUNT + WORLD_COUNT + existing.length} cities, got ${catalog.length}`);
if (new Set(catalog.map(identity)).size !== catalog.length) throw new Error("Duplicate city identity");
const output = {
  version: "2026-12-30-2",
  source: "GeoNames cities5000, admin1CodesASCII and countryInfo",
  sourceUrl,
  retrievedAt,
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  attribution: "City names, region names and geographic coordinates derived from GeoNames (https://www.geonames.org/). Modified by selecting eligible populated places, normalizing names, adding directory copy and generating stable slugs. GeoNames does not endorse TapOrScan.",
  minimumSourcePopulation: minimumPopulation,
  note: "Reviewed city discovery catalog, not a business inventory. All postal codes outside the eight original Marin towns are intentionally null. Cities do not imply published businesses, verification or live reviews.",
  cities: catalog,
};
await mkdir(path.resolve("catalog"), { recursive: true });
await writeFile(path.resolve("catalog/city-catalog.json"), JSON.stringify(output, null, 2) + "\n");
await writeFile(path.resolve("catalog/ATTRIBUTION.md"), `# City catalog attribution\n\nThe city discovery catalog is derived from [GeoNames](${sourceUrl}). Source files: \`cities5000.zip\`, \`admin1CodesASCII.txt\` and \`countryInfo.txt\`. Retrieved ${retrievedAt}. Catalog version: ${output.version}.\n\nGeoNames data is licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). This application selects US populated places with a source population of at least 40,000 and international populated places with a source population of at least ${minimumPopulation.toLocaleString("en-US")}. It prefers one city per US state and one city per eligible country, fills the remaining slots with larger cities, normalizes location names, generates URL slugs and adds directory copy. The US threshold includes representative places in smaller states, not just the largest national metros. This catalog is not a business inventory or an endorsement by GeoNames.\n\nGeoNames is not a partner or endorser of TapOrScan. Representative coordinates are provided by the source; they are not municipal boundaries or business locations. No postal code is inferred for a new catalog city.\n\nTo regenerate after changing source rules:\n\n\`\`\`sh\npnpm cities:build\npnpm cities:validate\n\`\`\`\n`);
console.log(JSON.stringify({ cities: catalog.length, us: catalog.filter((city) => city.countryCode === "US").length, worldwide: catalog.filter((city) => city.countryCode !== "US").length, countries: new Set(catalog.filter((city) => city.countryCode !== "US").map((city) => city.countryCode)).size, usRegions: new Set(catalog.filter((city) => city.countryCode === "US").map((city) => city.stateCode)).size, examples: ["Tokyo", "Paris", "London", "Sydney", "Mexico City", "Nairobi"].map((name) => catalog.find((city) => city.name === name)?.name).filter(Boolean) }, null, 2));
