import { and, eq, like, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { uniqueListing, type Listing } from "@/lib/listing-match";
import * as s from "@/lib/db/schema";

export type PlatformStatus = "FOUND" | "LINKED" | "NOT_FOUND" | "CHECK_REQUIRED" | "NOT_CONFIGURED";

export type PlatformResult = {
  platform: string;
  status: PlatformStatus;
  detail: string;
  url?: string;
  rating?: number;
  reviewCount?: number;
  websiteUrl?: string;
  phone?: string;
  address?: string;
  source: "google_places" | "yelp" | "tapor_profile" | "website" | "manual";
};

export type WebsiteAudit = {
  requestedUrl: string;
  finalUrl: string | null;
  reachable: boolean;
  statusCode: number | null;
  https: boolean;
  title: string | null;
  metaDescription: string | null;
  h1Count: number;
  hasPhone: boolean;
  hasAddress: boolean;
  hasLocalBusinessSchema: boolean;
  hasViewport: boolean;
  hasCanonical: boolean;
  linkedPlatforms: string[];
  issues: { severity: "high" | "medium" | "low"; title: string; detail: string }[];
  score: number;
};

export type VisibilityScanReport = {
  scannedAt: string;
  businessName: string;
  website: string | null;
  city: string | null;
  state: string | null;
  score: number;
  grade: string;
  websiteAudit: WebsiteAudit;
  platforms: PlatformResult[];
  profile: {
    found: boolean;
    name?: string;
    slug?: string;
    verified?: boolean;
    rating?: number;
    reviewCount?: number;
    tapScore?: number;
    directoryLinks: string[];
  };
  recommendations: { priority: "high" | "medium" | "low"; title: string; detail: string; href?: string }[];
  integrations: { googlePlaces: boolean; yelp: boolean };
  notes: string;
};

const PLATFORM_NAMES = [
  "Google",
  "Yelp",
  "Facebook",
  "Instagram",
  "LinkedIn",
  "Tripadvisor",
  "Trustpilot",
  "Bing",
  "Apple Maps",
  "BBB",
];

const SOCIAL_DOMAINS: Record<string, string> = {
  "facebook.com": "Facebook",
  "instagram.com": "Instagram",
  "linkedin.com": "LinkedIn",
  "tripadvisor.com": "Tripadvisor",
  "trustpilot.com": "Trustpilot",
  "bing.com": "Bing",
  "bbb.org": "BBB",
  "yelp.com": "Yelp",
  "google.com/maps": "Google",
  "maps.apple.com": "Apple Maps",
};

function normalizeWebsite(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function decodeEntities(value: string) {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .trim();
}

function extractMeta(html: string, name: string) {
  const first = new RegExp(`<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']*)["']`, "i").exec(html);
  const reversed = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+name=["']${name}["']`, "i").exec(html);
  return decodeEntities(first?.[1] ?? reversed?.[1] ?? "");
}

function phoneDigits(value: string) {
  return value.replace(/[^\d]/g, "").replace(/^1(?=\d{10}$)/, "");
}

function addressesMatch(a: string | null | undefined, b: string | null | undefined) {
  if (!a || !b) return true;
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const left = normalize(a);
  const right = normalize(b);
  return left.includes(right.slice(0, 12)) || right.includes(left.slice(0, 12));
}

export async function auditWebsite(rawUrl: string): Promise<WebsiteAudit> {
  const requestedUrl = normalizeWebsite(rawUrl) ?? rawUrl;
  const issues: WebsiteAudit["issues"] = [];
  let html = "";
  let finalUrl: string | null = null;
  let statusCode: number | null = null;
  let reachable = false;

  try {
    const response = await fetch(requestedUrl, {
      redirect: "follow",
      signal: AbortSignal.timeout(12_000),
      headers: {
        "User-Agent": "TapOrScanVisibilityScanner/1.0 (+https://taporscan.app)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    statusCode = response.status;
    finalUrl = response.url || requestedUrl;
    reachable = response.ok;
    if (response.ok) html = (await response.text()).slice(0, 350_000);
    else issues.push({ severity: "high", title: "Website returned an error", detail: `The page responded with HTTP ${response.status}.` });
  } catch (error) {
    issues.push({
      severity: "high",
      title: "Website could not be reached",
      detail: error instanceof Error ? error.message.slice(0, 180) : "The request failed or timed out.",
    });
  }

  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim() ?? null;
  const metaDescription = extractMeta(html, "description") || null;
  const h1Count = (html.match(/<h1\b/gi) ?? []).length;
  const hasPhone = /tel:[^"']+/i.test(html) || /\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/.test(html);
  const hasAddress = /\b\d{1,6}\s+[A-Za-z0-9.'-]+\s+(Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Boulevard|Blvd|Way|Lane|Ln|Court|Ct|Place|Pl)\b/i.test(html);
  const hasLocalBusinessSchema = /application\/ld\+json/i.test(html) && /LocalBusiness|Organization|Store|Restaurant/i.test(html);
  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  const hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);
  const https = (finalUrl ?? requestedUrl).startsWith("https://");
  const linkedPlatforms = Object.entries(SOCIAL_DOMAINS)
    .filter(([domain]) => html.toLowerCase().includes(domain))
    .map(([, platform]) => platform);

  if (reachable) {
    if (!https) issues.push({ severity: "high", title: "No HTTPS", detail: "The site loads over HTTP. HTTPS is a baseline trust and ranking signal." });
    if (!title) issues.push({ severity: "high", title: "Missing page title", detail: "Add a descriptive title that includes the business name and primary service." });
    else if (title.length < 20 || title.length > 65) issues.push({ severity: "medium", title: "Title length needs work", detail: `The title is ${title.length} characters. Aim for roughly 30–60.` });
    if (!metaDescription) issues.push({ severity: "high", title: "Missing meta description", detail: "Add a 140–160 character description with the service and city." });
    else if (metaDescription.length < 70 || metaDescription.length > 170) issues.push({ severity: "medium", title: "Meta description length needs work", detail: `The description is ${metaDescription.length} characters. Aim for roughly 140–160.` });
    if (h1Count !== 1) issues.push({ severity: "medium", title: h1Count === 0 ? "Missing H1 heading" : "Multiple H1 headings", detail: `Found ${h1Count} H1 heading${h1Count === 1 ? "" : "s"}. Use one clear page heading.` });
    if (!hasPhone) issues.push({ severity: "medium", title: "No visible phone link", detail: "Add a clickable phone number so mobile visitors can call in one tap." });
    if (!hasAddress) issues.push({ severity: "low", title: "No street address detected", detail: "If you serve customers at a location, add a consistent name, address, and phone block." });
    if (!hasLocalBusinessSchema) issues.push({ severity: "medium", title: "No LocalBusiness schema found", detail: "Add LocalBusiness structured data so search engines understand the business, location, and services." });
    if (!hasViewport) issues.push({ severity: "high", title: "No mobile viewport tag", detail: "The page may not render correctly on phones. Add a viewport meta tag." });
    if (!hasCanonical) issues.push({ severity: "low", title: "No canonical URL", detail: "Add a canonical link to prevent duplicate-page signals." });
  }

  const checks = [reachable, https, Boolean(title), Boolean(metaDescription), h1Count === 1, hasPhone, hasAddress, hasLocalBusinessSchema, hasViewport, hasCanonical];
  const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  return {
    requestedUrl,
    finalUrl,
    reachable,
    statusCode,
    https,
    title,
    metaDescription,
    h1Count,
    hasPhone,
    hasAddress,
    hasLocalBusinessSchema,
    hasViewport,
    hasCanonical,
    linkedPlatforms,
    issues,
    score,
  };
}

type GooglePlace = {
  displayName?: { text?: string };
  formattedAddress?: string;
  addressComponents?: { types: string[]; longText?: string; shortText?: string }[];
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  websiteUri?: string;
  nationalPhoneNumber?: string;
};

async function scanGooglePlaces(name: string, city: string, state: string, target: Listing): Promise<{ result: PlatformResult | null; configured: boolean }> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return { result: null, configured: false };
  try {
    const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "places.displayName,places.addressComponents,places.formattedAddress,places.rating,places.userRatingCount,places.googleMapsUri,places.websiteUri,places.nationalPhoneNumber",
      },
      body: JSON.stringify({ pageSize: 10, textQuery: [name, city, state].filter(Boolean).join(" ") }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      return { result: { platform: "Google", status: "CHECK_REQUIRED", detail: `Google Places returned HTTP ${response.status}. Check the API key and billing.`, source: "google_places" }, configured: true };
    }
    const data = (await response.json()) as { places?: GooglePlace[] };
    const place = uniqueListing(target, data.places ?? [], item => {
      const component = (type: string) => item.addressComponents?.find(part => part.types.includes(type));
      const region = component("administrative_area_level_1");
      return { name: item.displayName?.text, website: item.websiteUri, phone: item.nationalPhoneNumber,
        city: component("locality")?.longText ?? component("postal_town")?.longText, state: region?.longText,
        stateCode: region?.shortText, street: item.formattedAddress };
    });
    if (!place && data.places?.length) return { configured: true, result: { platform: "Google", status: "CHECK_REQUIRED", detail: "Confirm the exact business address or phone before using its Google rating.", source: "google_places" } };
    if (!place) return { result: { platform: "Google", status: "NOT_FOUND", detail: "No Google Business Profile match found for this name and location.", source: "google_places" }, configured: true };
    return {
      result: {
        platform: "Google",
        status: "FOUND",
        detail: place.formattedAddress ?? "Google Business Profile found.",
        url: place.googleMapsUri,
        rating: place.rating,
        reviewCount: place.userRatingCount,
        websiteUrl: place.websiteUri,
        phone: place.nationalPhoneNumber,
        address: place.formattedAddress,
        source: "google_places",
      },
      configured: true,
    };
  } catch (error) {
    return { result: { platform: "Google", status: "CHECK_REQUIRED", detail: error instanceof Error ? `Google Places check failed: ${error.message.slice(0, 120)}` : "Google Places check failed.", source: "google_places" }, configured: true };
  }
}

type YelpBusiness = {
  name?: string;
  rating?: number;
  review_count?: number;
  url?: string;
  phone?: string;
  location?: { display_address?: string[]; address1?: string; city?: string; state?: string };
};

async function scanYelp(name: string, city: string, state: string, target: Listing): Promise<{ result: PlatformResult | null; configured: boolean }> {
  const key = process.env.YELP_API_KEY;
  if (!key) return { result: null, configured: false };
  try {
    const params = new URLSearchParams({ term: name, location: [city, state].filter(Boolean).join(", "), limit: "10" });
    const response = await fetch(`https://api.yelp.com/v3/businesses/search?${params.toString()}`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      return { result: { platform: "Yelp", status: "CHECK_REQUIRED", detail: `Yelp returned HTTP ${response.status}. Check the API key.`, source: "yelp" }, configured: true };
    }
    const data = (await response.json()) as { businesses?: YelpBusiness[] };
    const business = uniqueListing(target, data.businesses ?? [], item => ({
      name: item.name, phone: item.phone, city: item.location?.city, stateCode: item.location?.state,
      street: item.location?.address1 ?? item.location?.display_address?.[0],
    }));
    if (!business && data.businesses?.length) return { configured: true, result: { platform: "Yelp", status: "CHECK_REQUIRED", detail: "Confirm the exact business address or phone before using its Yelp rating.", source: "yelp" } };
    if (!business) return { result: { platform: "Yelp", status: "NOT_FOUND", detail: "No Yelp listing found for this name and location.", source: "yelp" }, configured: true };
    return {
      result: {
        platform: "Yelp",
        status: "FOUND",
        detail: business.location?.display_address?.join(", ") ?? "Yelp listing found.",
        url: business.url,
        rating: business.rating,
        reviewCount: business.review_count,
        phone: business.phone,
        address: business.location?.display_address?.join(", "),
        source: "yelp",
      },
      configured: true,
    };
  } catch (error) {
    return { result: { platform: "Yelp", status: "CHECK_REQUIRED", detail: error instanceof Error ? `Yelp check failed: ${error.message.slice(0, 120)}` : "Yelp check failed.", source: "yelp" }, configured: true };
  }
}

async function findTapProfile(name: string, website: string | null, city: string | null, state: string | null) {
  const domain = website ? (() => { try { return new URL(website).hostname.replace(/^www\./, ""); } catch { return null; } })() : null;
  const conditions = [like(s.businesses.name, `%${name}%`)];
  if (domain) conditions.push(like(s.businesses.website, `%${domain}%`));
  const rows = await db
    .select({ business: s.businesses, category: s.categories, city: s.cities })
    .from(s.businesses)
    .innerJoin(s.categories, eq(s.businesses.categoryId, s.categories.id))
    .innerJoin(s.cities, eq(s.businesses.cityId, s.cities.id))
    .where(and(eq(s.businesses.status, "ACTIVE"), eq(s.businesses.isDemo, false), or(...conditions),
      city ? eq(s.cities.name, city) : undefined,
      state ? or(eq(s.cities.state, state), eq(s.cities.stateCode, state)) : undefined))
    .limit(26);
  if (rows.length > 25) return null;
  return uniqueListing({ name, website, city, state }, rows, row => ({
    name: row.business.name, website: row.business.website, city: row.city.name,
    state: row.city.state, stateCode: row.city.stateCode,
  }), true);
}

export async function runVisibilityScan(input: {
  businessName: string;
  website?: string;
  city?: string;
  state?: string;
}): Promise<VisibilityScanReport> {
  const businessName = input.businessName.trim();
  const website = input.website ? normalizeWebsite(input.website) : null;
  const city = input.city?.trim() || null;
  const state = input.state?.trim() || null;
  const profile = await findTapProfile(businessName, website, city, state);
  const target = {
    name: businessName, city: profile?.city.name ?? city, state: profile?.city.stateCode ?? state,
    website: website || profile?.business.website, phone: profile?.business.phone, street: profile?.business.address,
  };
  const [websiteAudit, google, yelp] = await Promise.all([
    website ? auditWebsite(website) : Promise.resolve({
      requestedUrl: "",
      finalUrl: null,
      reachable: false,
      statusCode: null,
      https: false,
      title: null,
      metaDescription: null,
      h1Count: 0,
      hasPhone: false,
      hasAddress: false,
      hasLocalBusinessSchema: false,
      hasViewport: false,
      hasCanonical: false,
      linkedPlatforms: [],
      issues: [{ severity: "high" as const, title: "No website provided", detail: "Add a website to get a full SEO and listing audit." }],
      score: 0,
    }),
    scanGooglePlaces(businessName, target.city ?? "", target.state ?? "", target),
    scanYelp(businessName, target.city ?? "", target.state ?? "", target),
  ]);

  const directoryPlatforms = new Set((profile?.business.directoryLinks ?? []).map((link) => link.platform.toLowerCase()));
  const websitePlatforms = new Set(websiteAudit.linkedPlatforms.map((platform) => platform.toLowerCase()));
  const platforms: PlatformResult[] = [];

  for (const platform of PLATFORM_NAMES) {
    const key = platform.toLowerCase();
    const linked = directoryPlatforms.has(key);
    const onWebsite = websitePlatforms.has(key);
    if (platform === "Google" && google.result) {
      platforms.push(google.result);
      continue;
    }
    if (platform === "Yelp" && yelp.result) {
      platforms.push(yelp.result);
      continue;
    }
    if (linked) {
      platforms.push({
        platform,
        status: "LINKED",
        detail: "Linked from your TapOrScan profile (owner-supplied link, not API-verified).",
        source: "tapor_profile",
      });
    } else if (onWebsite) {
      platforms.push({
        platform,
        status: "LINKED",
        detail: "Linked from your website. Confirm the listing is claimed and current.",
        source: "website",
      });
    } else if ((platform === "Google" && !google.configured) || (platform === "Yelp" && !yelp.configured)) {
      platforms.push({
        platform,
        status: "NOT_CONFIGURED",
        detail: `Live ${platform} listing checks need an API key. Add the link manually or configure the integration.`,
        source: "manual",
      });
    } else {
      platforms.push({
        platform,
        status: "CHECK_REQUIRED",
        detail: "No live integration or linked profile found. Verify this listing manually.",
        source: "manual",
      });
    }
  }

  const platformWeight = platforms.reduce((total, platform) => {
    if (platform.status === "FOUND" || platform.status === "LINKED") return total + 1;
    if (platform.status === "CHECK_REQUIRED") return total + 0.4;
    if (platform.status === "NOT_CONFIGURED") return total + 0.2;
    return total;
  }, 0);
  const score = Math.max(0, Math.min(100, Math.round(websiteAudit.score * 0.6 + (platformWeight / platforms.length) * 40)));
  const grade = score >= 80 ? "Strong visibility" : score >= 60 ? "Getting there" : score >= 40 ? "Needs work" : "Starting point";

  const recommendations: VisibilityScanReport["recommendations"] = [];
  if (!profile) {
    recommendations.push({
      priority: "high",
      title: "Create your free TapOrScan profile",
      detail: "Put every link, review platform, and contact detail on one page. It gives this scan a permanent home and a place to track improvements.",
      href: "/register",
    });
  } else {
    recommendations.push({
      priority: "medium",
      title: "Review your TapOrScan profile links",
      detail: "Keep Google, Facebook, Yelp, Bing, Yahoo, Tripadvisor, and Trustpilot links current so the review headquarters stays useful.",
      href: `/business/${profile.business.slug}`,
    });
  }
  if (!website) {
    recommendations.push({ priority: "high", title: "Add a website", detail: "A website is the anchor for your brand, services, and LocalBusiness schema. Even a one-page site helps." });
  } else if (!websiteAudit.reachable) {
    recommendations.push({ priority: "high", title: "Fix website availability", detail: "The scanner could not load the site. Check DNS, hosting, HTTPS, and firewall rules.", href: website });
  }
  for (const issue of websiteAudit.issues.slice(0, 5)) {
    recommendations.push({ priority: issue.severity, title: issue.title, detail: issue.detail, href: website ?? undefined });
  }
  const googleResult = platforms.find((platform) => platform.platform === "Google");
  const yelpResult = platforms.find((platform) => platform.platform === "Yelp");
  const googleLive = googleResult?.source === "google_places" ? googleResult : null;
  if (googleLive) {
    const googleHost = googleLive.websiteUrl ? (() => { try { return new URL(googleLive.websiteUrl).hostname.replace(/^www\./, ""); } catch { return null; } })() : null;
    const siteHost = website ? (() => { try { return new URL(website).hostname.replace(/^www\./, ""); } catch { return null; } })() : null;
    if (googleHost && siteHost && googleHost !== siteHost) {
      recommendations.push({ priority: "high", title: "Google lists a different website", detail: `Your Google Business Profile points to ${googleHost}, but this scan used ${siteHost}. Update the Google listing so customers and search engines see one canonical site.` });
    }
    if (googleLive.phone && profile?.business.phone && phoneDigits(googleLive.phone) !== phoneDigits(profile.business.phone)) {
      recommendations.push({ priority: "high", title: "Phone number mismatch", detail: "The phone number on your Google listing differs from your TapOrScan profile. Use one consistent number everywhere." });
    }
    if (googleLive.address && profile?.business.address && !addressesMatch(googleLive.address, profile.business.address)) {
      recommendations.push({ priority: "medium", title: "Address mismatch", detail: "Your Google listing address differs from your TapOrScan profile. Consistent name, address, and phone details build trust and local visibility." });
    }
  }
  for (const result of [googleResult, yelpResult]) {
    if (result?.status === "NOT_FOUND") {
      recommendations.push({ priority: "high", title: `Claim or create your ${result.platform} listing`, detail: `${result.platform} did not return a match for this name and location. Claim the listing or correct the business name.` });
    }
    if (result?.status === "NOT_CONFIGURED") {
      recommendations.push({ priority: "medium", title: `Connect ${result.platform} for live monitoring`, detail: `Add a ${result.platform} API key to turn this into a live listing check. Until then, add the profile link manually.` });
    }
  }
  if (!recommendations.length) {
    recommendations.push({ priority: "low", title: "Keep the profile fresh", detail: "Re-run this scan after updating hours, services, photos, or review links." });
  }

  return {
    scannedAt: new Date().toISOString(),
    businessName,
    website,
    city,
    state,
    score,
    grade,
    websiteAudit,
    platforms,
    profile: {
      found: Boolean(profile),
      name: profile?.business.name,
      slug: profile?.business.slug,
      verified: profile?.business.verified,
      rating: profile ? Number(profile.business.ratingAvg) : undefined,
      reviewCount: profile?.business.reviewCount,
      tapScore: profile?.business.tapScore,
      directoryLinks: profile?.business.directoryLinks?.map((link) => link.platform) ?? [],
    },
    recommendations,
    integrations: { googlePlaces: google.configured, yelp: yelp.configured },
    notes: "This scan combines a live crawl of your website, your TapOrScan profile, and any connected listing APIs. Platforms without a configured API are marked check required or not configured — never guessed as verified.",
  };
}
