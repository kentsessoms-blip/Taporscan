import { countryCode, countryName, countryByName } from "./countries";
import { keywordCategorySlugs } from "./search-intent";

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
type Fields = { country?: string; q?: string; where?: string; city?: string; state?: string; zip?: string };

export function cityLabel(c: CityChoice) {
  return [c.name, c.stateCode, c.countryCode && c.countryCode !== "US" ? c.countryCode : ""].filter(Boolean).join(", ");
}
export function locationLabel(loc: SearchLocation) {
  const place = locationInput(loc).replace(/^Region of \s*/i,"");
  return loc.country === "US" || loc.country === "ALL" ? place : [place,countryName(loc.country)].filter(Boolean).join(", ");
}
export function locationInput(loc: SearchLocation) {
  const parts = !loc.name && loc.state && loc.country !== "US" ? "Region of " + loc.state : [loc.name,loc.state].filter(Boolean).join(", ");
  if (loc.country !== "US" && loc.zip && parts) return parts + ", " + loc.zip;
  return [parts,loc.zip].filter(Boolean).join(" ");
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

function address(raw: string, state = "", zip = "", selected = "ALL"): SearchLocation {
  let country = selected === "ALL" ? "ALL" : countryCode(selected);
  if (!country) return { country:"ALL", error:"Select a valid country or territory." };
  let value = clean(raw);
  const parts = value.split(",").map(v => v.trim());
  const end = parts[parts.length-1];
  // Two-part "San Diego, CA" stays in California. A full country name or a
  // three-part "Toronto, ON, CA" disambiguates an international address.
  const stateSuffix = stateOf(end) && parts.length <= 2 && (country === "US" || (country === "ALL" && parts.length === 2));
  const explicitCode = parts.length >= 3 || (country === "ALL" && parts.length === 2 && !stateOf(end));
  const suffix = stateSuffix ? undefined : countryByName(end) ?? (explicitCode ? countryCode(end) : undefined);
  if (suffix) {
    if (selected !== "ALL" && country !== suffix) return {country, error:"The country and location do not match."};
    country = suffix;
    value = parts.slice(0,-1).join(", ");
  }
  if (country === "US") return parseLocation(value,state,zip);
  if (country === "ALL") {
    const us = parseLocation(value,state,zip);
    if (!value.startsWith("Region of ") && (us.state || stateOf(state) || (us.zip && !state && !us.name))) return us;
  }
  const loc: SearchLocation = { country };
  const pieces = value.split(",").map(v => v.trim()).filter(Boolean);
  const last = pieces[pieces.length-1];
  // Postal codes are optional. Keep leading zeros, spaces and letters.
  const isPostal = last && /[0-9]/.test(last) && /^[\p{L}\d -]{2,20}$/u.test(last) &&
    (/^\d[\d -]+$/.test(last) || /^[a-z]{0,3}\d[a-z\d -]{1,12}$/i.test(last));
  if (isPostal && (pieces.length === 1 || !/^\d{1,2}$/.test(last))) {
    if (zip && postalKey(last) !== postalKey(zip)) loc.error = "Enter one postal code.";
    zip = pieces.pop()!;
  } else if (last) {
    const tail = last.match(/^(.+?)\s+(\d{4,10}(?:-\d{3,4})?|[A-Z]\d[A-Z] ?\d[A-Z]\d|[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2})$/i);
    if (tail) {
      if (zip && postalKey(tail[2]) !== postalKey(zip)) loc.error = "Enter one postal code.";
      pieces[pieces.length-1] = tail[1];
      zip = tail[2];
    }
  }
  if (zip && !/^[\p{L}\d -]{1,20}$/u.test(zip)) loc.error = "Check the postal code.";
  if (pieces.length > 2 || (pieces[1] && state && pieces[1].toUpperCase() !== state.toUpperCase()))
    loc.error = "Use a city and one region or province.";
  if (pieces[0]?.startsWith("Region of ")) {
    state = pieces[0].slice(10).trim();
    if (!state || pieces[1]) loc.error = "Enter one region.";
  } else if (pieces[0]) loc.name = pieces[0];
  if (pieces[1] || state) loc.state = pieces[1] || state;
  if (zip) loc.zip = zip.toUpperCase();
  return loc;
}
export function postalKey(value: string) {
  return value.replace(/[ -]/g,"").toUpperCase();
}

/** Keep the requested place even when there are no matching rows in the directory. */
export function resolveDirectorySearch(input: Fields, cities: readonly CityChoice[] = []) {
  let q = clean(input.q).replace(/\s+near me[?!.]?$/i,"");
  let place = clean(input.where || input.city);
  const selected = input.country?.trim().toUpperCase() || "ALL";
  const named = cities.find(c => cityLabel(c).toLowerCase() === place.toLowerCase());
  const legacy = !input.where && input.city ? cities.find(c => c.slug === input.city) : undefined;
  const known = legacy ?? (named && named.countryCode && named.countryCode !== "US" ? named : undefined);
  if (known) {
    const loc: SearchLocation = {
      name: known.name, state: known.stateCode, country: known.countryCode ?? "US", slug: known.slug,
    };
    if (selected !== "ALL" && selected !== loc.country) loc.error = "The country and location do not match.";
    if (input.zip) {
      const postal = address("", "", clean(input.zip), loc.country);
      if (postal.error) loc.error = postal.error;
      if (postal.zip) loc.zip = postal.zip;
    }
    if (input.state && (loc.country === "US" ? stateOf(input.state) : input.state.toUpperCase()) !== known.stateCode) loc.error = "Choose the same state in both location fields.";
    return { q, loc };
  }
  if (!place && !input.state && !input.zip) {
    // Recognize "coffee shop Raleigh, NC" without splitting arbitrary company names.
    if (/,\s*[a-z]{2}(?:\s+\d{5})?$/i.test(q)) {
      const terms = q.split(" ");
      for (let i = Math.min(7,terms.length-2); i >= 1; i--) {
        const prefix = terms.slice(0,i).join(" ");
        const tail = terms.slice(i).join(" ");
        if (/^(?:in|near|around)\s/i.test(tail)) break;
        if (!keywordCategorySlugs(prefix).length) continue;
        return { q: prefix, loc: address(tail,clean(input.state),clean(input.zip),selected) };
      }
    }
    const inline = q.match(/^(.+)\s+(?:in|near|around)\s+(.+)$/i);
    const trailing = q.match(/^(.+?)\s+(\d{5}(?:-\d{4})?)$/);
    const split = inline && !/^(me|my area|my town|the area)$/i.test(inline[2]) ? inline : trailing;
    if (split) {
      q = clean(split[1]);
      place = clean(split[2]).replace(/[?!]$/,"");
    } else if (/^\d{5}(?:-\d{4})?$/.test(q) || countryByName(q) || (q.includes(",") && countryByName(q.split(",").at(-1) ?? "")) || (selected === "US" && stateOf(q)) || (q.length > 2 && stateOf(q)) || /^[^,]+,\s*[A-Za-z]{2}$/.test(q)) {
      place = q;
      q = "";
    }
  }
  return { q, loc: address(place, clean(input.state), clean(input.zip),selected) };
}

export function locationQuery(service: string, loc: SearchLocation) {
  return [clean(service), locationLabel(loc), loc.country === "US" ? "United States" : ""].filter(Boolean).join(" ");
}

export function mapsSearch(query: string) {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
}
