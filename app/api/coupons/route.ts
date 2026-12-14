import { and, desc, eq, gte, isNull, lte, or } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { businesses, coupons } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, handleApiError, isDuplicateKeyError } from "@/lib/api";

const couponSchema = z.object({
  businessId: z.string().min(1),
  code: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/, "Use letters, numbers, hyphens, or underscores."),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(500).optional(),
  discountType: z.enum(["PERCENT", "FIXED"]),
  discountValue: z.coerce.number().positive("Enter a discount greater than zero."),
  terms: z.string().trim().max(500).optional(),
  startsAt: z.string().trim().optional(),
  endsAt: z.string().trim().optional(),
  maxRedemptions: z.coerce.number().int().positive().optional(),
});

const updateSchema = z.object({
  id: z.string().min(1),
  businessId: z.string().min(1),
  active: z.boolean().optional(),
  redemptions: z.coerce.number().int().min(0).optional(),
});

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to manage coupons.", 401) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
    return { error: apiError("You do not have access to this business.", 403) };
  }
  return { user };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const businessId = url.searchParams.get("businessId");
    if (!businessId) return apiError("businessId is required.", 400);
    const manage = url.searchParams.get("manage") === "1";
    if (manage) {
      const auth = await authorize(businessId);
      if ("error" in auth) return auth.error;
      const rows = await db.select().from(coupons).where(eq(coupons.businessId, businessId)).orderBy(desc(coupons.createdAt));
      return apiOk({ coupons: rows });
    }
    const now = new Date();
    const rows = await db
      .select()
      .from(coupons)
      .where(
        and(
          eq(coupons.businessId, businessId),
          eq(coupons.active, true),
          or(isNull(coupons.startsAt), lte(coupons.startsAt, now)),
          or(isNull(coupons.endsAt), gte(coupons.endsAt, now)),
        ),
      )
      .orderBy(desc(coupons.createdAt))
      .limit(12);
    return apiOk({ coupons: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = couponSchema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    if (input.discountType === "PERCENT" && input.discountValue > 100) return apiError("Percentage discounts cannot exceed 100%.", 422);
    const [business] = await db.select({ id: businesses.id }).from(businesses).where(eq(businesses.id, input.businessId)).limit(1);
    if (!business) return apiError("Business not found.", 404);
    const [record] = await db
      .insert(coupons)
      .values({
        businessId: input.businessId,
        code: input.code.toUpperCase(),
        title: input.title,
        description: input.description || null,
        discountType: input.discountType,
        discountValue: String(input.discountValue),
        terms: input.terms || null,
        startsAt: input.startsAt ? new Date(input.startsAt) : null,
        endsAt: input.endsAt ? new Date(input.endsAt) : null,
        maxRedemptions: input.maxRedemptions ?? null,
      })
      .$returningId();
    return apiOk({ id: record.id, message: "Coupon published on your profile." }, 201);
  } catch (error) {
    if (isDuplicateKeyError(error)) return apiError("That coupon code already exists for this business.", 409);
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const input = updateSchema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    await db
      .update(coupons)
      .set({
        ...(input.active !== undefined ? { active: input.active } : {}),
        ...(input.redemptions !== undefined ? { redemptions: input.redemptions } : {}),
      })
      .where(and(eq(coupons.id, input.id), eq(coupons.businessId, input.businessId)));
    return apiOk({ message: "Coupon updated." });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    const businessId = url.searchParams.get("businessId");
    if (!id || !businessId) return apiError("id and businessId are required.", 400);
    const auth = await authorize(businessId);
    if ("error" in auth) return auth.error;
    await db.delete(coupons).where(and(eq(coupons.id, id), eq(coupons.businessId, businessId)));
    return apiOk({ message: "Coupon removed." });
  } catch (error) {
    return handleApiError(error);
  }
}
