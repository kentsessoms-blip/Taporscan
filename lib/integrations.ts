export type IntegrationAuth = "oauth" | "manual";

export type IntegrationPlatform = {
  key: string;
  name: string;
  envPrefix: string;
  auth: IntegrationAuth;
  reviewApi: string;
  docsUrl: string;
  note: string;
};

export const INTEGRATION_PLATFORMS: IntegrationPlatform[] = [
  {
    key: "google",
    name: "Google Business Profile",
    envPrefix: "GOOGLE",
    auth: "oauth",
    reviewApi: "Google Business Profile Reviews API",
    docsUrl: "https://developers.google.com/my-business/content/review-data",
    note: "Requires a Google Cloud OAuth app and Business Profile API approval.",
  },
  {
    key: "facebook",
    name: "Facebook Pages",
    envPrefix: "FACEBOOK",
    auth: "oauth",
    reviewApi: "Graph API Page ratings",
    docsUrl: "https://developers.facebook.com/docs/graph-api",
    note: "Requires a Meta app with pages_read_engagement and page access review.",
  },
  {
    key: "yelp",
    name: "Yelp",
    envPrefix: "YELP",
    auth: "oauth",
    reviewApi: "Yelp Fusion reviews",
    docsUrl: "https://docs.developer.yelp.com/",
    note: "Yelp controls review API access; a manual listing link remains available.",
  },
  {
    key: "tripadvisor",
    name: "Tripadvisor",
    envPrefix: "TRIPADVISOR",
    auth: "oauth",
    reviewApi: "Tripadvisor Content API",
    docsUrl: "https://developer-tripadvisor.com/content-api/",
    note: "Requires a Tripadvisor partner account and API approval.",
  },
  {
    key: "trustpilot",
    name: "Trustpilot",
    envPrefix: "TRUSTPILOT",
    auth: "oauth",
    reviewApi: "Trustpilot Business API",
    docsUrl: "https://developers.trustpilot.com/",
    note: "Requires a Trustpilot Business account and API credentials.",
  },
  {
    key: "bbb",
    name: "Better Business Bureau",
    envPrefix: "BBB",
    auth: "manual",
    reviewApi: "BBB business profile link",
    docsUrl: "https://www.bbb.org/",
    note: "BBB does not expose a public consumer-review API. Link your BBB profile and track it from Review HQ.",
  },
  {
    key: "yellowpages",
    name: "YellowPages",
    envPrefix: "YELLOWPAGES",
    auth: "manual",
    reviewApi: "YellowPages business profile link",
    docsUrl: "https://www.yellowpages.com/",
    note: "Link your YellowPages listing to keep it in one place.",
  },
  {
    key: "angi",
    name: "Angi",
    envPrefix: "ANGI",
    auth: "manual",
    reviewApi: "Angi business profile link",
    docsUrl: "https://www.angi.com/",
    note: "Link your Angi profile for visibility and review-link tracking.",
  },
  {
    key: "foursquare",
    name: "Foursquare",
    envPrefix: "FOURSQUARE",
    auth: "manual",
    reviewApi: "Foursquare place listing",
    docsUrl: "https://foursquare.com/",
    note: "Link your Foursquare place listing for local discovery.",
  },
];

export function getIntegrationPlatform(key: string) {
  return INTEGRATION_PLATFORMS.find((platform) => platform.key === key) ?? null;
}

export function integrationApiConfigured(platform: IntegrationPlatform) {
  if (platform.auth === "manual") return false;
  return Boolean(
    process.env[`${platform.envPrefix}_CLIENT_ID`] &&
      process.env[`${platform.envPrefix}_CLIENT_SECRET`],
  );
}

export function integrationStatusLabel(platform: string, status: string, scopes: string | null) {
  if (status === "CONNECTED" && scopes?.includes("manual")) return "Manual listing linked";
  if (status === "CONNECTED") return "API connected";
  if (status === "ERROR") return "Connection error";
  if (status === "PENDING") return "Authorization pending";
  return "Not connected";
}
