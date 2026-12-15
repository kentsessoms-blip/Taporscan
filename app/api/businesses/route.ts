import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, businessMembers, businesses, categories, cities } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { businessSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { resolveCityRequest, type CityResolution } from "@/lib/cities";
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
    const [category] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, input.categoryId))
      .limit(1);
    if (!category) return apiError("Choose a valid category.", 422);

    let cityId = input.cityId;
    let cityResolution: CityResolution | null = null;
    if (input.newCity) {
      cityResolution = await resolveCityRequest({
        ...input.newCity,
        postalCode: input.newCity.postalCode ?? input.postalCode,
        lat: input.newCity.lat ?? input.lat,
        lng: input.newCity.lng ?? input.lng,
      });
      cityId = cityResolution.city.id;
      if (cityResolution.created || cityResolution.reopened) {
        await db.insert(auditLogs).values({
          userId: user.id,
          action: cityResolution.created ? "city.requested" : "city.reopened",
          entity: "city",
          entityId: cityId,
          details: {
            name: cityResolution.city.name,
            stateCode: cityResolution.city.stateCode,
            countryCode: cityResolution.city.countryCode,
            postalCode: cityResolution.city.postalCode,
            businessName: input.name,
          },
        });
      }
    } else if (cityId) {
      const [city] = await db
        .select({ id: cities.id, status: cities.status })
        .from(cities)
        .where(eq(cities.id, cityId))
        .limit(1);
      if (!city || city.status !== "ACTIVE") {
        return apiError("Choose an approved city, or request your city for review.", 422);
      }
    }
    if (!cityId) return apiError("Choose a city or request a new one.", 422);

    const [record] = await db
      .insert(businesses)
      .values({
        slug: await uniqueSlug(input.name),
        name: input.name,
        tagline: input.tagline,
        description: input.description,
        categoryId: input.categoryId,
        cityId,
        address: input.address,
        postalCode: input.postalCode,
        lat: input.lat !== undefined ? input.lat.toFixed(6) : null,
        lng: input.lng !== undefined ? input.lng.toFixed(6) : null,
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
    const cityPending = cityResolution?.pending ?? false;
    return apiOk({
      business,
      city: cityResolution
        ? {
            id: cityResolution.city.id,
            name: cityResolution.city.name,
            slug: cityResolution.city.slug,
            status: cityResolution.city.status,
          }
        : undefined,
      cityPending,
      message: cityPending
        ? `${input.newCity?.name ?? cityResolution?.city.name ?? "Your city"} was submitted for city approval. It will publish automatically when an admin approves it.`
        : "Business created. Add photos and verification to publish.",
    }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
