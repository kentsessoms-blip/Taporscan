import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { businessSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { recalculateBusiness } from "@/lib/business";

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
      .select({ status: businesses.status })
      .from(businesses)
      .where(eq(businesses.id, id))
      .limit(1);
    if (!existing) return apiError("Business not found.", 404);
    const nextStatus =
      existing.status === "ACTIVE" || existing.status === "SUSPENDED" ? existing.status : "PENDING";
    await db
      .update(businesses)
      .set({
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
    return apiOk({
      business,
      message:
        nextStatus === "ACTIVE"
          ? "Profile saved and published."
          : nextStatus === "SUSPENDED"
            ? "Profile saved. Contact support to restore this listing."
            : "Profile saved. Changes are queued for review.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
