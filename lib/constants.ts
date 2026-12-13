export const SITE_NAME = "Tap or Scan";
export const SITE_TAGLINE = "Find. List. Promote. Be Trusted.";
export const SITE_DESCRIPTION =
  "Find trusted local businesses, compare verified profiles, read real reviews, and grow your business with Tap or Scan.";

export const NAV_LINKS = [
  { href: "/search", label: "Find businesses" },
  { href: "/categories", label: "Categories" },
  { href: "/cities", label: "Cities" },
  { href: "/pricing", label: "For business" },
  { href: "/store", label: "Store" },
];

export const FOOTER_LINKS = {
  discover: [
    { href: "/search", label: "Search businesses" },
    { href: "/categories", label: "Browse categories" },
    { href: "/cities", label: "Browse cities" },
    { href: "/store", label: "Merchandise" },
  ],
  business: [
    { href: "/register", label: "Add your business" },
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
    name: "Free",
    price: 0,
    description: "A complete profile and a fair start for every local business.",
    features: [
      "Personalized business page",
      "Up to 3 review replies per month",
      "Basic TapScore",
      "One QR code",
      "Directory and social links",
    ],
    cta: "Start free",
  },
  PRO: {
    name: "Pro",
    price: 79,
    priceEnv: "STRIPE_PRICE_PRO",
    description: "For owner-operators who want every review answered and found.",
    features: [
      "Unlimited review replies",
      "AI reply and promotion tools",
      "Full TapScore breakdown",
      "Digital business card",
      "Five QR and NFC tags",
      "Verification application",
    ],
    cta: "Upgrade to Pro",
  },
  BUSINESS: {
    name: "Business",
    price: 199,
    priceEnv: "STRIPE_PRICE_BUSINESS",
    description: "For teams that compete on trust, visibility, and local reach.",
    features: [
      "Everything in Pro",
      "Unlimited team members",
      "Advertising campaign tools",
      "Advanced AI visibility report",
      "Priority verification review",
      "Custom QR and NFC kit",
    ],
    cta: "Upgrade to Business",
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
  TAPORSCAN: "Tap or Scan",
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
