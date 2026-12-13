import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businessMembers, businesses, categories, cities } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { businessSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { slugify } from "@/lib/utils";

async function uniqueSlug(name: string) {
  const base = slugify(name) || "business";
  let candidate = base;
  for (let i = 0; i < 30; i += 1) {
    const [existing] = await db
      .select({ id: businesses.id })
      .from(businesses)
      .where(eq(businesses.slug, candidate))
      .limit(1);
    if (!existing) return candidate;
    candidate = `${base}-${i + 2}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to add a business.", 401);
    const input = businessSchema.parse(await request.json());
    const [[category], [city]] = await Promise.all([
      db.select({ id: categories.id }).from(categories).where(eq(categories.id, input.categoryId)).limit(1),
      db.select({ id: cities.id }).from(cities).where(eq(cities.id, input.cityId)).limit(1),
    ]);
    if (!category) return apiError("Choose a valid category.", 422);
    if (!city) return apiError("Choose a valid city.", 422);

    const [record] = await db
      .insert(businesses)
      .values({
        slug: await uniqueSlug(input.name),
        name: input.name,
        tagline: input.tagline,
        description: input.description,
        categoryId: input.categoryId,
        cityId: input.cityId,
        address: input.address,
        postalCode: input.postalCode,
        phone: input.phone,
        email: input.email,
        website: input.website,
        bookingUrl: input.bookingUrl,
        logoUrl: input.logoUrl,
        coverUrl: input.coverUrl,
        gallery: input.gallery ?? [],
        hours: input.hours ?? [],
        services: input.services ?? [],
        socialLinks: input.socialLinks ?? [],
        directoryLinks: input.directoryLinks ?? [],
        licenseNumber: input.licenseNumber,
        licenseType: input.licenseType,
        licenseState: input.licenseState,
        insuranceCarrier: input.insuranceCarrier,
        insuranceExpiry: input.insuranceExpiry || null,
        yearsInBusiness: input.yearsInBusiness,
        employees: input.employees,
        serviceArea: input.serviceArea,
        status: "DRAFT",
        plan: "FREE",
        claimedAt: new Date(),
      })
      .$returningId();

    await db.insert(businessMembers).values({
      businessId: record.id,
      userId: user.id,
      role: "OWNER",
    });
    const [business] = await db.select().from(businesses).where(eq(businesses.id, record.id)).limit(1);
    return apiOk({ business, message: "Business created. Add photos and verification to publish." }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
