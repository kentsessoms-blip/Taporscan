import { z } from "zod";
import { isCountryCode } from "@/lib/countries";

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((value) => (value ? value : undefined))
  .refine((value) => !value || /^https?:\/\/.+/i.test(value), "Enter a full URL starting with http");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters").max(128),
  businessName: z.string().trim().max(160).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

const hoursSchema = z
  .array(
    z.object({
      day: z.string(),
      open: z.string(),
      close: z.string(),
      closed: z.boolean(),
    }),
  )
  .max(7)
  .optional();

const servicesSchema = z
  .array(
    z.object({
      name: z.string().trim().min(1).max(120),
      description: z.string().trim().max(400).optional().default(""),
      price: z.string().trim().max(80).optional(),
    }),
  )
  .max(20)
  .optional();

const linksSchema = z
  .array(
    z.object({
      label: z.string().trim().min(1).max(80),
      url: z.string().trim().url(),
      handle: z.string().trim().max(80).optional(),
    }),
  )
  .max(12)
  .optional();

const directorySchema = z
  .array(
    z.object({
      platform: z.string().trim().min(1).max(40),
      url: z.string().trim().url(),
      reviewUrl: z.string().trim().url().optional(),
      rating: z.coerce.number().min(0).max(5).optional(),
      reviewCount: z.coerce.number().int().min(0).optional(),
    }),
  )
  .max(12)
  .optional();

const optionalCoordinate = (axis: "lat" | "lng") =>
  z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.coerce
      .number()
      .min(axis === "lat" ? -90 : -180, `Enter a valid ${axis === "lat" ? "latitude" : "longitude"}`)
      .max(axis === "lat" ? 90 : 180, `Enter a valid ${axis === "lat" ? "latitude" : "longitude"}`)
      .optional(),
  );

export const cityRequestSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the city name").max(120),
    state: z.string().trim().max(80).optional().transform((value) => value || undefined),
    stateCode: z.string().trim().max(4).toUpperCase().optional().transform((value) => value || undefined),
    country: z.string().trim().min(2).max(100).optional(),
    countryCode: z.string().trim().length(2).toUpperCase().default("US").refine(isCountryCode, "Choose a valid country."),
    postalCode: z.string().trim().max(20).optional(),
    lat: optionalCoordinate("lat"),
    lng: optionalCoordinate("lng"),
  })
  .superRefine((value, context) => {
    if ((value.lat === undefined) !== (value.lng === undefined)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lat"],
        message: "Enter both latitude and longitude, or leave both blank.",
      });
    }
  });

export const businessSchema = z.object({
  name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().max(220).optional(),
  description: z.string().trim().min(20, "Tell customers about your business").max(8000),
  categoryId: z.string().min(1, "Choose a category"),
  cityId: z.string().trim().optional().transform((value) => value || undefined),
  newCity: cityRequestSchema.optional(),
  address: z.string().trim().min(3).max(255),
  postalCode: z.string().trim().max(20).optional(),
  lat: optionalCoordinate("lat"),
  lng: optionalCoordinate("lng"),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().email().max(190).optional(),
  website: optionalUrl,
  bookingUrl: optionalUrl,
  logoUrl: z.string().max(500).optional(),
  coverUrl: z.string().max(500).optional(),
  gallery: z.array(z.string().max(500)).max(8).optional(),
  hours: hoursSchema,
  services: servicesSchema,
  socialLinks: linksSchema,
  directoryLinks: directorySchema,
  licenseNumber: z.string().trim().max(80).optional(),
  licenseType: z.string().trim().max(80).optional(),
  licenseState: z.string().trim().max(40).optional(),
  insuranceCarrier: z.string().trim().max(120).optional(),
  insuranceExpiry: z.string().trim().optional(),
  yearsInBusiness: z.coerce.number().int().min(0).max(200).optional(),
  employees: z.string().trim().max(40).optional(),
  serviceArea: z.string().trim().max(255).optional(),
}).superRefine((value, context) => {
  if (!value.cityId && !value.newCity) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["cityId"],
      message: "Choose a city or request a new one.",
    });
  }
  if (value.cityId && value.newCity) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["cityId"],
      message: "Choose an existing city or request a new one, not both.",
    });
  }
  if ((value.lat === undefined) !== (value.lng === undefined)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["lat"],
      message: "Enter both latitude and longitude, or leave both blank.",
    });
  }
});

export const reviewSchema = z.object({
  businessId: z.string().min(1),
  rating: z.coerce.number().int().min(1, "Choose a star rating").max(5),
  title: z.string().trim().max(180).optional(),
  body: z.string().trim().min(10, "Write at least 10 characters").max(4000),
  jobType: z.string().trim().max(80).optional(),
  photos: z.array(z.string().max(500)).max(4).optional(),
  visitedAt: z.string().trim().optional(),
  verifiedVisit: z.boolean().optional(),
  authorName: z.string().trim().min(2, "Enter your name").max(120).optional(),
  authorEmail: z.string().trim().email("Enter a valid email").max(190).optional(),
  invitationToken: z.string().trim().max(48).optional(),
});

export const responseSchema = z.object({
  body: z.string().trim().min(2, "Write a response").max(3000),
});

export const reportSchema = z.object({
  reason: z.string().trim().min(2).max(80),
  details: z.string().trim().max(1000).optional(),
});

export const verificationSchema = z.object({
  type: z.enum(["IDENTITY", "LICENSE", "INSURANCE", "ADDRESS", "EMAIL", "PHONE"]),
  referenceNumber: z.string().trim().max(120).optional(),
  issuer: z.string().trim().max(160).optional(),
  issuedAt: z.string().trim().optional(),
  expiresAt: z.string().trim().optional(),
  evidenceUrl: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const cardSchema = z.object({
  headline: z.string().trim().max(180).optional(),
  bio: z.string().trim().max(2000).optional(),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().email().max(190).optional(),
  website: optionalUrl,
  socialLinks: linksSchema,
  theme: z.enum(["blue", "green", "dark"]).default("blue"),
});

export const tagSchema = z.object({
  label: z.string().trim().min(1).max(120),
  type: z.enum(["QR", "NFC"]).default("QR"),
  destination: z.enum(["PROFILE", "REVIEW", "CARD"]).default("PROFILE"),
});

export const campaignSchema = z.object({
  name: z.string().trim().min(2).max(160),
  headline: z.string().trim().min(2).max(180),
  body: z.string().trim().min(2).max(400),
  ctaUrl: z.string().trim().url(),
  budgetCents: z.coerce.number().int().min(500).max(500000),
  startsAt: z.string().trim().optional(),
  endsAt: z.string().trim().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "PAUSED", "ENDED"]).default("DRAFT"),
});

export const checkoutSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("subscription"),
    plan: z.enum(["PRO", "BUSINESS"]),
    businessId: z.string().min(1),
  }),
  z.object({
    kind: z.literal("ad"),
    campaignId: z.string().min(1),
  }),
]);

export const aiSearchSchema = z.object({
  query: z.string().trim().min(2, "Ask a question").max(500),
  city: z.string().trim().max(120).optional(),
  countryCode: z.string().trim().max(2).toUpperCase().optional().transform((value) => value || undefined).refine((value) => !value || isCountryCode(value), "Choose a valid country."),
  category: z.string().trim().max(120).optional(),
});

export const aiPromoteSchema = z.object({
  businessId: z.string().min(1),
  kind: z.enum(["post", "reply", "seo", "caption"]),
  tone: z.enum(["friendly", "professional", "bold"]).default("friendly"),
  platform: z.string().trim().max(40).default("Instagram"),
  context: z.string().trim().max(2000).optional(),
});

export const visibilityScanSchema = z.object({
  businessName: z.string().trim().min(2, "Enter your business name").max(160),
  website: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) => (value ? value : undefined))
    .refine((value) => !value || /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(value), "Enter a valid website such as example.com"),
  city: z.string().trim().max(120).optional(),
  state: z.string().trim().max(40).optional(),
});
