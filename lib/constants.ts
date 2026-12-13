export const SITE_NAME = "Tap or Scan";
export const SITE_TAGLINE = "One tap. One scan. Your entire business.";
export const SITE_DESCRIPTION =
  "All your business links, reviews, and contact details on one powerful profile. Tap or Scan — get discovered, get reviewed, get trusted.";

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
    name: "Basic profile",
    price: 0,
    description: "One page for every link, review, and contact detail. Free forever.",
    features: [
      "Personalized business page",
      "All your business links",
      "Review headquarters + platform links",
      "Unlimited manual review replies",
      "Basic TapScore",
      "One QR code",
    ],
    cta: "Create your free profile",
  },
  PRO: {
    name: "Business Pro",
    price: 9.99,
    priceEnv: "STRIPE_PRICE_PRO",
    description: "For owner-operators who want every link and every review working together.",
    features: [
      "Everything in Basic",
      "Unlimited review replies",
      "AI reply and promotion tools",
      "Full TapScore breakdown",
      "Digital business card",
      "Five QR and NFC tags",
      "Verification application",
    ],
    cta: "Upgrade to Business Pro",
  },
  BUSINESS: {
    name: "AI Visibility & Reputation",
    price: 39.99,
    priceEnv: "STRIPE_PRICE_BUSINESS",
    description: "The full business management dashboard for reputation, visibility, and reach.",
    features: [
      "Everything in Pro",
      "Cross-platform reputation dashboard",
      "Review-hub click analytics",
      "Unlimited team members",
      "Advertising campaign tools",
      "Advanced AI visibility report",
      "Priority verification review",
      "Custom QR and NFC kit",
    ],
    cta: "Upgrade to the AI suite",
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
