import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { businessMembers, businesses, cities } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { slugify } from "@/lib/utils";

const locationSchema = z.object({
  parentBusinessId: z.string().min(1),
  name: z.string().trim().min(2, "Enter the location name.").max(160),
  locationLabel: z.string().trim().min(2, "Name this location, for example Downtown.").max(100),
  address: z.string().trim().min(3).max(255),
  cityId: z.string().min(1),
  postalCode: z.string().trim().max(20).optional(),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().email("Enter a valid email.").max(190).optional().or(z.literal("")),
});

async function uniqueSlug(name: string) {
  const base = slugify(name) || "location";
  let candidate = base;
  for (let i = 0; i < 30; i += 1) {
    const [existing] = await db.select({ id: businesses.id }).from(businesses).where(eq(businesses.slug, candidate)).limit(1);
    if (!existing) return candidate;
    candidate = `${base}-${i + 2}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to add a location.", 401);
    const input = locationSchema.parse(await request.json());
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, input.parentBusinessId))) {
      return apiError("You do not have access to this business.", 403);
    }
    const [parent] = await db.select().from(businesses).where(eq(businesses.id, input.parentBusinessId)).limit(1);
    if (!parent) return apiError("Parent business not found.", 404);
    if (parent.parentBusinessId) return apiError("Create additional locations from the main business profile.", 422);
    if (parent.plan === "FREE") return apiError("Multiple locations are included with Business Pro. Upgrade to add another location.", 403);
    const [city] = await db.select({ id: cities.id, status: cities.status }).from(cities).where(eq(cities.id, input.cityId)).limit(1);
    if (!city || city.status !== "ACTIVE") return apiError("Choose an approved city.", 422);

    const displayName = input.name.toLowerCase().includes(parent.name.toLowerCase()) ? input.name : `${parent.name} — ${input.locationLabel}`;
    const [record] = await db
      .insert(businesses)
      .values({
        slug: await uniqueSlug(displayName),
        name: displayName,
        tagline: parent.tagline,
        description: parent.description,
        categoryId: parent.categoryId,
        cityId: input.cityId,
        parentBusinessId: parent.id,
        locationLabel: input.locationLabel,
        address: input.address,
        postalCode: input.postalCode || null,
        phone: input.phone || parent.phone,
        email: input.email || parent.email,
        website: parent.website,
        bookingUrl: parent.bookingUrl,
        logoUrl: parent.logoUrl,
        coverUrl: parent.coverUrl,
        gallery: parent.gallery ?? [],
        hours: parent.hours ?? [],
        services: parent.services ?? [],
        socialLinks: parent.socialLinks ?? [],
        directoryLinks: parent.directoryLinks ?? [],
        serviceArea: input.locationLabel,
        verified: parent.verified,
        verificationLevel: parent.verificationLevel,
        status: "ACTIVE",
        plan: parent.plan,
        subscriptionStatus: "included",
        claimedAt: new Date(),
        isDemo: parent.isDemo,
      })
      .$returningId();
    await db.insert(businessMembers).values({ businessId: record.id, userId: user.id, role: "OWNER" });
    const [business] = await db.select().from(businesses).where(eq(businesses.id, record.id)).limit(1);
    return apiOk({ business, message: `${input.locationLabel} location published with its own profile, reviews, QR destination, and SEO page.` }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
