import {
  boolean,
  date,
  decimal,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  tinyint,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { newId } from "../ids";

export type HoursEntry = {
  day: string;
  open: string;
  close: string;
  closed: boolean;
};

export type ServiceEntry = {
  name: string;
  description: string;
  price?: string;
};

export type LinkEntry = {
  label: string;
  url: string;
  handle?: string;
};

export type DirectoryEntry = {
  platform: string;
  url: string;
  reviewUrl?: string;
  rating?: number;
  reviewCount?: number;
};

export type ScoreBreakdown = {
  profile: number;
  verification: number;
  reviews: number;
  responsiveness: number;
  reach: number;
};

export type ShippingAddress = {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

const id = () =>
  varchar("id", { length: 32 })
    .primaryKey()
    .$defaultFn(() => newId());

export const users = mysqlTable(
  "users",
  {
    id: id(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 190 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    role: mysqlEnum("role", ["USER", "ADMIN"]).default("USER").notNull(),
    avatarUrl: varchar("avatar_url", { length: 500 }),
    status: mysqlEnum("status", ["ACTIVE", "SUSPENDED"]).default("ACTIVE").notNull(),
    isDemo: boolean("is_demo").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [uniqueIndex("users_email_unique").on(table.email)],
);

// Brand-scoped, opaque identity. Never expose the internal account key as a member ID.
export const tapMemberIds = mysqlTable(
  "tap_member_ids",
  {
    userId: varchar("user_id", { length: 32 }).primaryKey(),
    memberId: varchar("member_id", { length: 35 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("tap_member_ids_member_unique").on(table.memberId)],
);

export const categories = mysqlTable(
  "categories",
  {
    id: id(),
    slug: varchar("slug", { length: 160 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    description: text("description"),
    icon: varchar("icon", { length: 60 }).default("Building2").notNull(),
    imageUrl: varchar("image_url", { length: 500 }),
    featured: boolean("featured").default(false).notNull(),
    sortOrder: int("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("categories_slug_unique").on(table.slug)],
);

export const cities = mysqlTable(
  "cities",
  {
    id: id(),
    slug: varchar("slug", { length: 160 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    state: varchar("state", { length: 80 }).notNull(),
    stateCode: varchar("state_code", { length: 4 }).notNull(),
    country: varchar("country", { length: 80 }).default("United States").notNull(),
    countryCode: varchar("country_code", { length: 2 }).default("US").notNull(),
    postalCode: varchar("postal_code", { length: 20 }),
    description: text("description"),
    imageUrl: varchar("image_url", { length: 500 }),
    lat: decimal("lat", { precision: 9, scale: 6 }),
    lng: decimal("lng", { precision: 9, scale: 6 }),
    status: mysqlEnum("status", ["PENDING", "ACTIVE", "REJECTED"])
      .default("ACTIVE")
      .notNull(),
    featured: boolean("featured").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("cities_slug_unique").on(table.slug),
    index("cities_status_idx").on(table.status),
  ],
);

export const businesses = mysqlTable(
  "businesses",
  {
    id: id(),
    slug: varchar("slug", { length: 190 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    tagline: varchar("tagline", { length: 220 }),
    description: text("description"),
    categoryId: varchar("category_id", { length: 32 }).notNull(),
    cityId: varchar("city_id", { length: 32 }).notNull(),
    parentBusinessId: varchar("parent_business_id", { length: 32 }),
    locationLabel: varchar("location_label", { length: 100 }),
    address: varchar("address", { length: 255 }).notNull(),
    postalCode: varchar("postal_code", { length: 20 }),
    lat: decimal("lat", { precision: 9, scale: 6 }),
    lng: decimal("lng", { precision: 9, scale: 6 }),
    phone: varchar("phone", { length: 40 }),
    email: varchar("email", { length: 190 }),
    website: varchar("website", { length: 255 }),
    bookingUrl: varchar("booking_url", { length: 255 }),
    logoUrl: varchar("logo_url", { length: 500 }),
    coverUrl: varchar("cover_url", { length: 500 }),
    gallery: json("gallery").$type<string[]>(),
    hours: json("hours").$type<HoursEntry[]>(),
    services: json("services").$type<ServiceEntry[]>(),
    socialLinks: json("social_links").$type<LinkEntry[]>(),
    directoryLinks: json("directory_links").$type<DirectoryEntry[]>(),
    licenseNumber: varchar("license_number", { length: 80 }),
    licenseType: varchar("license_type", { length: 80 }),
    licenseState: varchar("license_state", { length: 40 }),
    insuranceCarrier: varchar("insurance_carrier", { length: 120 }),
    insuranceExpiry: date("insurance_expiry", { mode: "string" }),
    yearsInBusiness: int("years_in_business"),
    employees: varchar("employees", { length: 40 }),
    serviceArea: varchar("service_area", { length: 255 }),
    verified: boolean("verified").default(false).notNull(),
    verificationLevel: mysqlEnum("verification_level", [
      "NONE",
      "BASIC",
      "LICENSED",
      "INSURED",
      "FULL",
    ])
      .default("NONE")
      .notNull(),
    status: mysqlEnum("status", ["DRAFT", "PENDING", "ACTIVE", "SUSPENDED"])
      .default("ACTIVE")
      .notNull(),
    plan: mysqlEnum("plan", ["FREE", "PRO", "BUSINESS"]).default("FREE").notNull(),
    stripeCustomerId: varchar("stripe_customer_id", { length: 120 }),
    stripeSubscriptionId: varchar("stripe_subscription_id", { length: 120 }),
    subscriptionStatus: varchar("subscription_status", { length: 40 }),
    featured: boolean("featured").default(false).notNull(),
    ratingAvg: decimal("rating_avg", { precision: 2, scale: 1 }).default("0.0").notNull(),
    reviewCount: int("review_count").default(0).notNull(),
    tapScore: int("tap_score").default(0).notNull(),
    responseRate: int("response_rate").default(0).notNull(),
    avgResponseHours: int("avg_response_hours"),
    views: int("views").default(0).notNull(),
    isDemo: boolean("is_demo").default(false).notNull(),
    claimedAt: timestamp("claimed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    uniqueIndex("businesses_slug_unique").on(table.slug),
    index("businesses_category_idx").on(table.categoryId),
    index("businesses_city_idx").on(table.cityId),
    index("businesses_status_idx").on(table.status),
    index("businesses_rating_idx").on(table.ratingAvg),
    index("businesses_geo_idx").on(table.lat, table.lng),
  ],
);

export const businessMembers = mysqlTable(
  "business_members",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    userId: varchar("user_id", { length: 32 }).notNull(),
    role: mysqlEnum("role", ["OWNER", "STAFF"]).default("OWNER").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("business_members_unique").on(table.businessId, table.userId),
    index("business_members_user_idx").on(table.userId),
  ],
);

export const reviews = mysqlTable(
  "reviews",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    userId: varchar("user_id", { length: 32 }),
    authorName: varchar("author_name", { length: 120 }).notNull(),
    authorEmail: varchar("author_email", { length: 190 }),
    rating: tinyint("rating").notNull(),
    title: varchar("title", { length: 180 }),
    body: text("body").notNull(),
    photos: json("photos").$type<string[]>(),
    jobType: varchar("job_type", { length: 80 }),
    source: mysqlEnum("source", ["TAPORSCAN", "GOOGLE", "YELP", "FACEBOOK", "BING"])
      .default("TAPORSCAN")
      .notNull(),
    sourceUrl: varchar("source_url", { length: 500 }),
    verifiedVisit: boolean("verified_visit").default(false).notNull(),
    visitedAt: date("visited_at", { mode: "string" }),
    status: mysqlEnum("status", ["PUBLISHED", "PENDING", "HIDDEN", "REMOVED"])
      .default("PUBLISHED")
      .notNull(),
    helpfulCount: int("helpful_count").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    uniqueIndex("reviews_business_user_unique").on(table.businessId, table.userId),
    index("reviews_business_status_idx").on(table.businessId, table.status),
    index("reviews_created_idx").on(table.createdAt),
  ],
);

export const reviewResponses = mysqlTable(
  "review_responses",
  {
    id: id(),
    reviewId: varchar("review_id", { length: 32 }).notNull(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    userId: varchar("user_id", { length: 32 }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    uniqueIndex("review_responses_review_unique").on(table.reviewId),
    index("review_responses_business_idx").on(table.businessId),
  ],
);

export const reviewInvitations = mysqlTable(
  "review_invitations",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    createdBy: varchar("created_by", { length: 32 }),
    customerName: varchar("customer_name", { length: 120 }).notNull(),
    customerEmail: varchar("customer_email", { length: 190 }),
    customerPhone: varchar("customer_phone", { length: 40 }),
    channel: mysqlEnum("channel", ["EMAIL", "SMS", "LINK"]).default("LINK").notNull(),
    status: mysqlEnum("status", ["CREATED", "SENT", "FAILED", "COMPLETED", "EXPIRED"])
      .default("CREATED")
      .notNull(),
    token: varchar("token", { length: 48 }).notNull(),
    reviewId: varchar("review_id", { length: 32 }),
    lastError: varchar("last_error", { length: 500 }),
    sentAt: timestamp("sent_at"),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("review_invitations_token_unique").on(table.token),
    index("review_invitations_business_idx").on(table.businessId, table.createdAt),
  ],
);

export const leads = mysqlTable(
  "leads",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 190 }),
    phone: varchar("phone", { length: 40 }),
    message: text("message"),
    source: mysqlEnum("source", ["PROFILE", "CONTACT_FORM", "QR", "CARD", "MANUAL"])
      .default("PROFILE")
      .notNull(),
    status: mysqlEnum("status", ["NEW", "CONTACTED", "QUALIFIED", "WON", "CLOSED"])
      .default("NEW")
      .notNull(),
    consent: boolean("consent").default(false).notNull(),
    assignedTo: varchar("assigned_to", { length: 32 }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index("leads_business_status_idx").on(table.businessId, table.status),
    index("leads_created_idx").on(table.createdAt),
  ],
);

export const competitors = mysqlTable(
  "competitors",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    website: varchar("website", { length: 255 }),
    city: varchar("city", { length: 120 }),
    state: varchar("state", { length: 40 }),
    notes: text("notes"),
    ratings: json("ratings").$type<
      Record<string, { rating?: number; reviewCount?: number; url?: string }>
    >(),
    visibilityScore: int("visibility_score"),
    lastCheckedAt: timestamp("last_checked_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("competitors_business_idx").on(table.businessId)],
);

export const platformIntegrations = mysqlTable(
  "platform_integrations",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    platform: varchar("platform", { length: 40 }).notNull(),
    status: mysqlEnum("status", ["NOT_CONNECTED", "PENDING", "CONNECTED", "ERROR"])
      .default("NOT_CONNECTED")
      .notNull(),
    accountName: varchar("account_name", { length: 160 }),
    accountUrl: varchar("account_url", { length: 500 }),
    accessTokenEnc: text("access_token_enc"),
    refreshTokenEnc: text("refresh_token_enc"),
    tokenExpiresAt: timestamp("token_expires_at"),
    scopes: text("scopes"),
    lastSyncedAt: timestamp("last_synced_at"),
    syncError: varchar("sync_error", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    uniqueIndex("platform_integrations_business_platform_unique").on(
      table.businessId,
      table.platform,
    ),
  ],
);

export const coupons = mysqlTable(
  "coupons",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    code: varchar("code", { length: 40 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    description: varchar("description", { length: 500 }),
    discountType: mysqlEnum("discount_type", ["PERCENT", "FIXED"]).default("PERCENT").notNull(),
    discountValue: decimal("discount_value", { precision: 10, scale: 2 }).notNull(),
    terms: varchar("terms", { length: 500 }),
    startsAt: timestamp("starts_at"),
    endsAt: timestamp("ends_at"),
    active: boolean("active").default(true).notNull(),
    redemptions: int("redemptions").default(0).notNull(),
    maxRedemptions: int("max_redemptions"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("coupons_business_code_unique").on(table.businessId, table.code),
    index("coupons_business_idx").on(table.businessId),
  ],
);

export const monthlyReports = mysqlTable(
  "monthly_reports",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    period: varchar("period", { length: 7 }).notNull(),
    metrics: json("metrics").$type<Record<string, number>>(),
    summary: text("summary"),
    status: mysqlEnum("status", ["DRAFT", "GENERATED", "SENT"]).default("GENERATED").notNull(),
    generatedAt: timestamp("generated_at").defaultNow().notNull(),
    sentAt: timestamp("sent_at"),
  },
  (table) => [
    uniqueIndex("monthly_reports_business_period_unique").on(table.businessId, table.period),
  ],
);

export const notifications = mysqlTable(
  "notifications",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }),
    userId: varchar("user_id", { length: 32 }),
    channel: mysqlEnum("channel", ["EMAIL", "SMS", "IN_APP"]).notNull(),
    kind: mysqlEnum("kind", ["REVIEW_ALERT", "INVITATION", "REPORT", "LEAD_ALERT"]).notNull(),
    recipient: varchar("recipient", { length: 190 }).notNull(),
    subject: varchar("subject", { length: 200 }),
    body: text("body").notNull(),
    status: mysqlEnum("status", ["PENDING", "SENT", "FAILED"]).default("PENDING").notNull(),
    provider: varchar("provider", { length: 40 }),
    providerId: varchar("provider_id", { length: 120 }),
    error: varchar("error", { length: 500 }),
    sentAt: timestamp("sent_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("notifications_business_idx").on(table.businessId, table.createdAt),
    index("notifications_status_idx").on(table.status),
  ],
);

export const reviewHelpful = mysqlTable(
  "review_helpful",
  {
    id: id(),
    reviewId: varchar("review_id", { length: 32 }).notNull(),
    userId: varchar("user_id", { length: 32 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("review_helpful_unique").on(table.reviewId, table.userId)],
);

export const reviewReports = mysqlTable(
  "review_reports",
  {
    id: id(),
    reviewId: varchar("review_id", { length: 32 }).notNull(),
    userId: varchar("user_id", { length: 32 }),
    reason: varchar("reason", { length: 80 }).notNull(),
    details: text("details"),
    status: mysqlEnum("status", ["OPEN", "RESOLVED", "DISMISSED"]).default("OPEN").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("review_reports_status_idx").on(table.status)],
);

export const reviewClicks = mysqlTable(
  "review_clicks",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    platform: varchar("platform", { length: 60 }).notNull(),
    source: varchar("source", { length: 40 }).default("PROFILE").notNull(),
    userId: varchar("user_id", { length: 32 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("review_clicks_business_idx").on(table.businessId, table.createdAt),
    index("review_clicks_platform_idx").on(table.platform),
  ],
);

export const visibilityScans = mysqlTable(
  "visibility_scans",
  {
    id: id(),
    userId: varchar("user_id", { length: 32 }),
    businessId: varchar("business_id", { length: 32 }),
    businessName: varchar("business_name", { length: 160 }).notNull(),
    website: varchar("website", { length: 255 }),
    city: varchar("city", { length: 120 }),
    state: varchar("state", { length: 40 }),
    score: int("score").default(0).notNull(),
    grade: varchar("grade", { length: 40 }).notNull(),
    report: json("report").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("visibility_scans_created_idx").on(table.createdAt)],
);

export const verificationRecords = mysqlTable(
  "verification_records",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    type: mysqlEnum("type", ["IDENTITY", "LICENSE", "INSURANCE", "ADDRESS", "EMAIL", "PHONE"])
      .notNull(),
    status: mysqlEnum("status", ["PENDING", "VERIFIED", "REJECTED", "EXPIRED"])
      .default("PENDING")
      .notNull(),
    evidenceUrl: varchar("evidence_url", { length: 500 }),
    referenceNumber: varchar("reference_number", { length: 120 }),
    issuer: varchar("issuer", { length: 160 }),
    issuedAt: date("issued_at", { mode: "string" }),
    expiresAt: date("expires_at", { mode: "string" }),
    verifiedAt: timestamp("verified_at"),
    verifiedBy: varchar("verified_by", { length: 32 }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("verification_business_idx").on(table.businessId),
    index("verification_status_idx").on(table.status),
  ],
);

export const tapScoreSnapshots = mysqlTable(
  "tap_score_snapshots",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    score: int("score").notNull(),
    breakdown: json("breakdown").$type<ScoreBreakdown>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("tap_score_business_idx").on(table.businessId, table.createdAt)],
);

export const businessViews = mysqlTable(
  "business_views",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    sessionId: varchar("session_id", { length: 64 }),
    source: varchar("source", { length: 40 }).default("direct").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("business_views_business_idx").on(table.businessId, table.createdAt)],
);

export const scanTags = mysqlTable(
  "scan_tags",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    label: varchar("label", { length: 120 }).notNull(),
    type: mysqlEnum("type", ["QR", "NFC"]).default("QR").notNull(),
    code: varchar("code", { length: 24 }).notNull(),
    destination: mysqlEnum("destination", ["PROFILE", "REVIEW", "CARD"])
      .default("PROFILE")
      .notNull(),
    scans: int("scans").default(0).notNull(),
    active: boolean("active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("scan_tags_code_unique").on(table.code),
    index("scan_tags_business_idx").on(table.businessId),
  ],
);

// Kept separate from public tag rows to prevent accidental secret serialization.
// Missing lifecycle rows represent existing, already-issued legacy tags.
export const scanTagActivations = mysqlTable(
  "scan_tag_activations",
  {
    tagId: varchar("tag_id", { length: 32 }).primaryKey(),
    state: mysqlEnum("state", ["PENDING", "CLAIMED", "LOST"]).notNull(),
    secretHash: varchar("secret_hash", { length: 64 }),
    claimedBy: varchar("claimed_by", { length: 32 }),
    claimedAt: timestamp("claimed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
);

export const scanEvents = mysqlTable(
  "scan_events",
  {
    id: id(),
    tagId: varchar("tag_id", { length: 32 }).notNull(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    sessionId: varchar("session_id", { length: 64 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("scan_events_business_idx").on(table.businessId, table.createdAt)],
);

export const digitalCards = mysqlTable(
  "digital_cards",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    slug: varchar("slug", { length: 190 }).notNull(),
    headline: varchar("headline", { length: 180 }),
    bio: text("bio"),
    phone: varchar("phone", { length: 40 }),
    email: varchar("email", { length: 190 }),
    website: varchar("website", { length: 255 }),
    socialLinks: json("social_links").$type<LinkEntry[]>(),
    theme: varchar("theme", { length: 30 }).default("blue").notNull(),
    views: int("views").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    uniqueIndex("digital_cards_business_unique").on(table.businessId),
    uniqueIndex("digital_cards_slug_unique").on(table.slug),
  ],
);

export const adCampaigns = mysqlTable(
  "ad_campaigns",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    headline: varchar("headline", { length: 180 }).notNull(),
    body: varchar("body", { length: 400 }).notNull(),
    imageUrl: varchar("image_url", { length: 500 }),
    ctaUrl: varchar("cta_url", { length: 500 }).notNull(),
    budgetCents: int("budget_cents").default(0).notNull(),
    spentCents: int("spent_cents").default(0).notNull(),
    startsAt: timestamp("starts_at"),
    endsAt: timestamp("ends_at"),
    status: mysqlEnum("status", ["DRAFT", "ACTIVE", "PAUSED", "ENDED"]).default("DRAFT").notNull(),
    impressions: int("impressions").default(0).notNull(),
    clicks: int("clicks").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("ad_campaigns_business_idx").on(table.businessId)],
);

export const adEvents = mysqlTable(
  "ad_events",
  {
    id: id(),
    campaignId: varchar("campaign_id", { length: 32 }).notNull(),
    type: mysqlEnum("type", ["IMPRESSION", "CLICK"]).notNull(),
    sessionId: varchar("session_id", { length: 64 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("ad_events_campaign_idx").on(table.campaignId, table.type)],
);

export const products = mysqlTable(
  "products",
  {
    id: id(),
    slug: varchar("slug", { length: 160 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    description: text("description"),
    priceCents: int("price_cents").notNull(),
    imageUrl: varchar("image_url", { length: 500 }),
    category: mysqlEnum("category", ["APPAREL", "ACCESSORIES", "SIGNAGE", "CARDS"])
      .default("APPAREL")
      .notNull(),
    variants: json("variants").$type<string[]>(),
    inventory: int("inventory").default(100).notNull(),
    active: boolean("active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("products_slug_unique").on(table.slug)],
);

export const orders = mysqlTable(
  "orders",
  {
    id: id(),
    userId: varchar("user_id", { length: 32 }),
    email: varchar("email", { length: 190 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    status: mysqlEnum("status", ["PENDING", "PAID", "SHIPPED", "CANCELLED"])
      .default("PENDING")
      .notNull(),
    totalCents: int("total_cents").notNull(),
    stripeSessionId: varchar("stripe_session_id", { length: 120 }),
    shippingAddress: json("shipping_address").$type<ShippingAddress>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("orders_user_idx").on(table.userId)],
);

export const orderItems = mysqlTable(
  "order_items",
  {
    id: id(),
    orderId: varchar("order_id", { length: 32 }).notNull(),
    productId: varchar("product_id", { length: 32 }),
    productName: varchar("product_name", { length: 160 }).notNull(),
    quantity: int("quantity").notNull(),
    unitPriceCents: int("unit_price_cents").notNull(),
    variant: varchar("variant", { length: 80 }),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

export const payments = mysqlTable(
  "payments",
  {
    id: id(),
    userId: varchar("user_id", { length: 32 }),
    businessId: varchar("business_id", { length: 32 }),
    kind: mysqlEnum("kind", ["SUBSCRIPTION", "AD", "MERCH"]).notNull(),
    stripeSessionId: varchar("stripe_session_id", { length: 120 }),
    stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 120 }),
    stripeSubscriptionId: varchar("stripe_subscription_id", { length: 120 }),
    amountCents: int("amount_cents").default(0).notNull(),
    currency: varchar("currency", { length: 8 }).default("usd").notNull(),
    status: varchar("status", { length: 40 }).default("pending").notNull(),
    metadata: json("metadata").$type<Record<string, string>>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("payments_business_idx").on(table.businessId)],
);

export const stripeEvents = mysqlTable("stripe_events", {
  id: varchar("id", { length: 120 }).primaryKey(),
  type: varchar("type", { length: 120 }).notNull(),
  processedAt: timestamp("processed_at").defaultNow().notNull(),
});

export const aiSearches = mysqlTable(
  "ai_searches",
  {
    id: id(),
    userId: varchar("user_id", { length: 32 }),
    query: text("query").notNull(),
    answer: text("answer"),
    filters: json("filters").$type<Record<string, string>>(),
    businessIds: json("business_ids").$type<string[]>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("ai_searches_created_idx").on(table.createdAt)],
);

export const media = mysqlTable(
  "media",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }),
    userId: varchar("user_id", { length: 32 }),
    key: varchar("key", { length: 255 }).notNull(),
    url: varchar("url", { length: 500 }).notNull(),
    mime: varchar("mime", { length: 80 }).notNull(),
    size: int("size").notNull(),
    width: int("width"),
    height: int("height"),
    alt: varchar("alt", { length: 200 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("media_business_idx").on(table.businessId)],
);

export const auditLogs = mysqlTable(
  "audit_logs",
  {
    id: id(),
    userId: varchar("user_id", { length: 32 }),
    action: varchar("action", { length: 80 }).notNull(),
    entity: varchar("entity", { length: 60 }).notNull(),
    entityId: varchar("entity_id", { length: 32 }),
    details: json("details").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("audit_logs_created_idx").on(table.createdAt)],
);

export const claimRequests = mysqlTable(
  "claim_requests",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    userId: varchar("user_id", { length: 32 }).notNull(),
    channel: mysqlEnum("channel", ["EMAIL", "PHONE", "DOMAIN"]).notNull(),
    proofValue: varchar("proof_value", { length: 255 }).notNull(),
    tokenHash: varchar("token_hash", { length: 64 }),
    tokenExpiresAt: timestamp("token_expires_at"),
    attempts: int("attempts").default(0).notNull(),
    status: mysqlEnum("status", ["PENDING", "VERIFIED", "APPROVED", "REJECTED", "EXPIRED", "CANCELLED"])
      .default("PENDING").notNull(),
    deliveryStatus: mysqlEnum("delivery_status", ["NOT_SENT", "SENT", "FAILED", "NOT_REQUIRED"])
      .default("NOT_SENT").notNull(),
    proofVerifiedAt: timestamp("proof_verified_at"),
    reviewedAt: timestamp("reviewed_at"),
    reviewedBy: varchar("reviewed_by", { length: 32 }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index("claims_business_idx").on(table.businessId, table.status),
    index("claims_user_idx").on(table.userId, table.createdAt),
    index("claims_token_idx").on(table.tokenHash),
  ],
);

// A singleton lock row per business serializes claim creation without relying
// on generated columns or READ COMMITTED isolation. The row persists so even
// after every claim is cancelled, concurrent INSERTs still contend on one lock.
export const claimBusinessLocks = mysqlTable("claim_business_locks", {
  businessId: varchar("business_id", { length: 32 }).primaryKey(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const googleBusinessConnections = mysqlTable(
  "google_business_connections",
  {
    id: id(),
    businessId: varchar("business_id", { length: 32 }).notNull(),
    connectedBy: varchar("connected_by", { length: 32 }).notNull(),
    status: mysqlEnum("status", ["AUTHORIZED", "CONNECTED", "ERROR", "DISCONNECTED"])
      .default("AUTHORIZED").notNull(),
    accountResource: varchar("account_resource", { length: 80 }),
    accountName: varchar("account_name", { length: 200 }),
    locationResource: varchar("location_resource", { length: 160 }),
    locationTitle: varchar("location_title", { length: 200 }),
    accessTokenEnc: text("access_token_enc").notNull(),
    refreshTokenEnc: text("refresh_token_enc"),
    tokenExpiresAt: timestamp("token_expires_at").notNull(),
    scopes: text("scopes").notNull(),
    lastSyncedAt: timestamp("last_synced_at"),
    syncError: varchar("sync_error", { length: 500 }),
    reviewCount: int("review_count").default(0).notNull(),
    averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
    syncStartedAt: timestamp("sync_started_at"),
    lastAttemptAt: timestamp("last_attempt_at", { fsp: 3 }),
    syncCursorEnc: text("sync_cursor_enc"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [uniqueIndex("google_connections_business_unique").on(table.businessId)],
);

export const googleReviewCache = mysqlTable(
  "google_review_cache",
  {
    id: id(),
    connectionId: varchar("connection_id", { length: 32 }).notNull(),
    reviewResource: varchar("review_resource", { length: 500 }).notNull(),
    reviewId: varchar("review_id", { length: 200 }).notNull(),
    payloadEnc: text("payload_enc").notNull(),
    fetchedAt: timestamp("fetched_at").defaultNow().notNull(),
    expiresAt: timestamp("expires_at").notNull(),
  },
  (table) => [
    uniqueIndex("google_cache_review_unique").on(table.connectionId, table.reviewResource),
    index("google_cache_expiry_idx").on(table.expiresAt),
  ],
);

export const settings = mysqlTable("settings", {
  key: varchar("key", { length: 80 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type Business = typeof businesses.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type City = typeof cities.$inferSelect;
export type Product = typeof products.$inferSelect;
export type AdCampaign = typeof adCampaigns.$inferSelect;
export type VerificationRecord = typeof verificationRecords.$inferSelect;
export type DigitalCard = typeof digitalCards.$inferSelect;
export type ScanTag = typeof scanTags.$inferSelect;
export type Order = typeof orders.$inferSelect;

export type ReviewInvitation = typeof reviewInvitations.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type Competitor = typeof competitors.$inferSelect;
export type PlatformIntegration = typeof platformIntegrations.$inferSelect;
export type Coupon = typeof coupons.$inferSelect;
export type MonthlyReport = typeof monthlyReports.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
