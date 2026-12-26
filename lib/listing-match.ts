// Provider order is relevance, not proof of identity. Treat branches at
// different addresses as separate businesses, even on the same website.
export type Listing = {
  name?: string | null;
  city?: string | null;
  state?: string | null;
  stateCode?: string | null;
  phone?: string | null;
  website?: string | null;
  street?: string | null;
};

function clean(value?: string | null) {
  return (value ?? "").normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "")
    .replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
function business(value?: string | null) {
  return clean(value).replace(/ (?:llc|inc|incorporated|corp|ltd)$/, "");
}
function host(value?: string | null) {
  if (!value) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : "https://" + value);
    return url.hostname.toLowerCase().replace(/^www\./, "");
  } catch { return ""; }
}
function phone(value?: string | null) {
  const digits = (value ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return digits.length >= 7 ? digits : "";
}
function street(value?: string | null) {
  const short: Record<string, string> = { street:"st", avenue:"ave", boulevard:"blvd", highway:"hwy", road:"rd", drive:"dr", lane:"ln", suite:"ste" };
  return clean(value?.split(",")[0]).split(" ").map(word => short[word] ?? word).join(" ");
}

export function uniqueListing<T>(
  target: Listing, candidates: T[], details: (item: T) => Listing, internal = false,
): T | null {
  const matches = candidates.filter(candidate => {
    const found = details(candidate);
    if (!business(target.name) || business(target.name) !== business(found.name)) return false;
    if (target.city && clean(target.city) !== clean(found.city)) return false;
    if (target.state && ![found.state,found.stateCode].some(s => clean(s) === clean(target.state))) return false;
    const sameWebsite = Boolean(host(target.website) && host(target.website) === host(found.website));
    const samePhone = Boolean(phone(target.phone) && phone(target.phone) === phone(found.phone));
    const sameStreet = Boolean(street(target.street) && street(target.street) === street(found.street));
    if (target.street && found.street && !sameStreet) return false;
    if (internal) return sameWebsite || Boolean(target.city && target.state && !target.website);
    return samePhone || sameStreet || (sameWebsite && Boolean(target.city));
  });
  return matches.length === 1 ? matches[0] : null;
}
