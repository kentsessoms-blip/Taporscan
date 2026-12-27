import { catalog, normalizeCategory } from "./category-catalog";

export const US_STATES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon",
  PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
  WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

const states = Object.entries(US_STATES).sort((a,b) => b[1].length - a[1].length);
const clean = (text = "") => text.trim().replace(/\s+/g, " ").replace(/[, ]+$/,"");
function stateOf(input: string) {
  const value = clean(input).replaceAll(".", "").toLowerCase();
  return states.find(([code, name]) => code.toLowerCase() === value || name.toLowerCase() === value)?.[0];
}

export type CityChoice = { slug: string; name: string; stateCode: string; countryCode?: string };
export type SearchLocation = {
  country: string; state?: string; name?: string; slug?: string; zip?: string; error?: string;
};
type Fields = { q?: string; where?: string; city?: string; state?: string; zip?: string };

export function cityLabel(c: CityChoice) {
  return [c.name, c.stateCode, c.countryCode && c.countryCode !== "US" ? c.countryCode : ""].filter(Boolean).join(", ");
}
export function locationLabel(loc: SearchLocation) {
  return [[loc.name, loc.state, loc.country !== "US" ? loc.country : ""].filter(Boolean).join(", "), loc.zip].filter(Boolean).join(" ");
}

export function parseLocation(raw: string, state = "", zip = ""): SearchLocation {
  let value = clean(raw).replace(/,?\s+(?:USA|United States)$/i,"");
  const loc: SearchLocation = { country: "US" };
  const postal = value.match(/(?:^|[\s,])(\d{5})(?:-\d{4})?$/);
  if (postal) {
    value = clean(value.slice(0,postal.index));
    if (zip && postal[1] !== zip.slice(0,5)) loc.error = "Enter one ZIP code.";
    loc.zip = postal[1];
  }
  if (zip) {
    if (/^\d{5}(?:-\d{4})?$/.test(zip)) loc.zip = zip.slice(0,5);
    else loc.error = "Enter a five-digit ZIP code.";
  }
  if (/^\d[\d -]*$/.test(value)) loc.error = "Enter a five-digit ZIP code.";
  if (state) {
    loc.state = stateOf(state);
    if (!loc.state) loc.error = "Choose a U.S. state or Washington, DC.";
  }
  // Prefer an explicit comma, then the longest matching full state name.
  const comma = value.lastIndexOf(",");
  const parts = value.split(" ");
  const suffix = state && comma < 0 && stateOf(value) ? undefined : comma >= 0 ? value.slice(comma+1).trim()
    : [4,3,2,1].map(size => parts.slice(-size).join(" ")).find(part => stateOf(part));
  const code = suffix && stateOf(suffix);
  if (suffix && code) {
    if (loc.state && loc.state !== code) loc.error = "Choose the same state in both location fields.";
    loc.state = code;
    value = clean(value.slice(0,value.length-suffix.length));
  } else if (comma >= 0) loc.error = "Use a city and U.S. state, such as Raleigh, NC.";
  if (value) loc.name = value;
  return loc;
}

/** Keep the requested place even when there are no matching rows in the directory. */
export function resolveDirectorySearch(input: Fields, cities: readonly CityChoice[] = []) {
  let q = clean(input.q).replace(/\s+near me[?!.]?$/i,"");
  let place = clean(input.where || input.city);
  const named = cities.find(c => cityLabel(c).toLowerCase() === place.toLowerCase());
  const legacy = !input.where && input.city ? cities.find(c => c.slug === input.city) : undefined;
  const known = legacy ?? (named && named.countryCode && named.countryCode !== "US" ? named : undefined);
  if (known) {
    const loc: SearchLocation = {
      name: known.name, state: known.stateCode, country: known.countryCode ?? "US", slug: known.slug,
    };
    if (input.zip) loc.zip = clean(input.zip);
    if (input.state && stateOf(input.state) !== known.stateCode) loc.error = "Choose the same state in both location fields.";
    return { q, loc };
  }
  if (!place) {
    // Recognize "truck repair Raleigh, NC" without splitting arbitrary company names.
    if (/,\s*[a-z]{2}(?:\s+\d{5})?$/i.test(q)) {
      const knownServices = catalog.flatMap(c => [c.name, ...c.aliases]);
      const terms = q.split(" ");
      for (let i = Math.min(7,terms.length-2); i >= 1; i--) {
        const prefix = terms.slice(0,i).join(" ");
        const tail = terms.slice(i).join(" ");
        if (/^(?:in|near|around)\s/i.test(tail)) break;
        if (!knownServices.some(s => normalizeCategory(s) === normalizeCategory(prefix))) continue;
        return { q: prefix, loc: parseLocation(tail,clean(input.state),clean(input.zip)) };
      }
    }
    const inline = q.match(/^(.+)\s+(?:in|near|around)\s+(.+)$/i);
    const trailing = q.match(/^(.+?)\s+(\d{5}(?:-\d{4})?)$/);
    const split = inline && !/^(me|my area|my town|the area)$/i.test(inline[2]) ? inline : trailing;
    if (split) {
      q = clean(split[1]);
      place = clean(split[2]).replace(/[?!]$/,"");
    } else if (/^\d{5}(?:-\d{4})?$/.test(q) || stateOf(q) || /^[^,]+,\s*[A-Za-z]{2}$/.test(q)) {
      place = q;
      q = "";
    }
  }
  return { q, loc: parseLocation(place, clean(input.state), clean(input.zip)) };
}

export function locationQuery(service: string, loc: SearchLocation) {
  return [clean(service), locationLabel(loc), loc.country === "US" ? "United States" : ""].filter(Boolean).join(" ");
}

export function mapsSearch(query: string) {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
}
