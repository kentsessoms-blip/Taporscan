import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, businesses, cities } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { businessSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { recalculateBusiness } from "@/lib/business";
import { resolveCityRequest, type CityResolution } from "@/lib/cities";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to edit this profile.", 401);
    const { id } = await params;
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, id))) {
      return apiError("You do not have access to this business.", 403);
    }
    const input = businessSchema.parse(await request.json());
    const [existing] = await db
      .select({ status: businesses.status, cityId: businesses.cityId })
      .from(businesses)
      .where(eq(businesses.id, id))
      .limit(1);
    if (!existing) return apiError("Business not found.", 404);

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
      if (!city) return apiError("Choose a valid city.", 422);
      if (city.status !== "ACTIVE" && city.id !== existing.cityId) {
        return apiError("That city is awaiting approval. Choose an approved city or request a new one.", 422);
      }
    }
    if (!cityId) return apiError("Choose a city or request a new one.", 422);

    const nextStatus =
      existing.status === "ACTIVE" || existing.status === "SUSPENDED" ? existing.status : "PENDING";
    await db
      .update(businesses)
      .set({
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
        gallery: input.gallery,
        hours: input.hours,
        services: input.services,
        socialLinks: input.socialLinks,
        directoryLinks: input.directoryLinks,
        licenseNumber: input.licenseNumber,
        licenseType: input.licenseType,
        licenseState: input.licenseState,
        insuranceCarrier: input.insuranceCarrier,
        insuranceExpiry: input.insuranceExpiry || null,
        yearsInBusiness: input.yearsInBusiness,
        employees: input.employees,
        serviceArea: input.serviceArea,
        status: nextStatus,
      })
      .where(eq(businesses.id, id));
    await recalculateBusiness(id);
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id)).limit(1);
    const [city] = await db.select().from(cities).where(eq(cities.id, cityId)).limit(1);
    return apiOk({
      business,
      city: city ? { id: city.id, name: city.name, slug: city.slug, status: city.status } : undefined,
      cityPending: city?.status === "PENDING",
      message: city?.status === "PENDING"
        ? `${city.name} is awaiting city approval. The city page will publish automatically when it is approved.`
        : nextStatus === "ACTIVE"
          ? "Profile saved and published."
          : nextStatus === "SUSPENDED"
            ? "Profile saved. Contact support to restore this listing."
            : "Profile saved. Changes are queued for review.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
