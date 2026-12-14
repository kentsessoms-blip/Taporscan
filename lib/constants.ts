export const SITE_NAME = "TapOrScan";
export const SITE_TAGLINE = "All Your Business Reviews. One Powerful Platform.";
export const SITE_DESCRIPTION =
  "TapOrScan brings every business review, listing, link, and customer conversation into one powerful platform. Get found. Get reviewed. Get customers.";

export const NAV_LINKS = [
  { href: "/search", label: "Business directory" },
  { href: "/reviews", label: "Reviews" },
  { href: "/scan", label: "Free scan" },
  { href: "/categories", label: "Categories" },
  { href: "/pricing", label: "Pricing" },
  { href: "/store", label: "Store" },
];

export const FOOTER_LINKS = {
  discover: [
    { href: "/search", label: "Search businesses" },
    { href: "/reviews", label: "Latest reviews" },
    { href: "/categories", label: "Browse categories" },
    { href: "/cities", label: "Browse cities" },
    { href: "/store", label: "Merchandise" },
  ],
  business: [
    { href: "/register", label: "Add your business" },
    { href: "/scan", label: "Free visibility scan" },
    { href: "/pricing", label: "Plans and pricing" },
    { href: "/dashboard", label: "Owner dashboard" },
    { href: "/dashboard/verification", label: "Get verified" },
  ],
  trust: [
    { href: "/how-reviews-work", label: "How reviews work" },
    { href: "/verification", label: "Verification method" },
    { href: "/ranking-policy", label: "Ranking policy" },
    { href: "/dispute", label: "Dispute a review" },
  ],
};

export type PlanKey = "FREE" | "PRO" | "BUSINESS";

export const PLANS: Record<
  PlanKey,
  {
    name: string;
    price: number;
    priceEnv?: string;
    description: string;
    features: string[];
    cta: string;
  }
> = {
  FREE: {
    name: "Free listing",
    price: 0,
    description: "Your reviews, links, and contact details on one profile. Free forever.",
    features: [
      "Personalized business page",
      "All your business links",
      "Review headquarters + platform links",
      "Unlimited manual review replies",
      "Basic TapScore",
      "One QR code",
    ],
    cta: "Create your free listing",
  },
  PRO: {
    name: "Business Pro",
    price: 39.99,
    priceEnv: "STRIPE_PRICE_PRO",
    description: "The complete review, reputation, and marketing workspace for one flat monthly price.",
    features: [
      "Everything in the free listing",
      "Unified multi-platform review dashboard",
      "AI review replies and promotion tools",
      "Full TapScore breakdown and history",
      "Review-request kit and QR studio",
      "Cross-platform reputation analytics",
      "Visibility management and scan history",
      "Digital business card",
      "Five QR and NFC tags",
      "Advertising campaign tools",
      "Priority verification review",
    ],
    cta: "Upgrade to Business Pro",
  },
  BUSINESS: {
    name: "Enterprise (legacy)",
    price: 99.99,
    priceEnv: "STRIPE_PRICE_BUSINESS",
    description: "Legacy enterprise plan retained for existing customers. New customers join Business Pro.",
    features: [
      "Everything in Pro",
      "Unlimited team members",
      "Custom QR and NFC kit",
      "Dedicated onboarding",
    ],
    cta: "Contact sales",
  },
};

export const REVIEW_JOB_TYPES = [
  "Installation",
  "Battery",
  "Service",
  "Maintenance",
  "Quote",
  "Other",
];

export const REVIEW_SOURCES = ["TAPORSCAN", "GOOGLE", "YELP", "FACEBOOK", "BING"] as const;

export const SOURCE_LABELS: Record<string, string> = {
  TAPORSCAN: "TapOrScan",
  GOOGLE: "Google",
  YELP: "Yelp",
  FACEBOOK: "Facebook",
  BING: "Bing",
};

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const MAX_REVIEW_PHOTOS = 4;
export const MAX_GALLERY_IMAGES = 8;
export const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB ?? 8);

export const DEMO_ACCOUNTS = [
  { label: "Business owner", email: "owner@sunridgesolar.com", password: "Owner123!" },
  { label: "Customer", email: "demo@taporscan.app", password: "Demo123!" },
  { label: "Administrator", email: "admin@taporscan.app", password: "Admin123!" },
];
