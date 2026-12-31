import { and, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, cities } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { citySlugBase, defaultCityDescription, normalizeCityRequest } from "@/lib/cities";
import { isCountryCode } from "@/lib/countries";
import { slugify } from "@/lib/utils";

const optionalCoordinate = (axis: "lat" | "lng") =>
  z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.coerce.number().min(axis === "lat" ? -90 : -180).max(axis === "lat" ? 90 : 180).optional(),
  );

const locationFields = {
  name: z.string().trim().min(2).max(120),
  state: z.string().trim().max(80).optional().transform((value) => value || undefined),
  stateCode: z.string().trim().max(4).toUpperCase().optional().transform((value) => value || undefined),
  country: z.string().trim().min(2).max(100).optional(),
  countryCode: z.string().trim().length(2).toUpperCase().default("US").refine(isCountryCode, "Choose a valid country."),
  postalCode: z.string().trim().max(20).optional(),
  lat: optionalCoordinate("lat"),
  lng: optionalCoordinate("lng"),
};

function requireCoordinatePair(value: { lat?: number; lng?: number }, context: z.RefinementCtx) {
  if ((value.lat === undefined) !== (value.lng === undefined)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["lat"],
      message: "Enter both latitude and longitude, or leave both blank.",
    });
  }
}

const createSchema = z
  .object({
    ...locationFields,
    description: z.string().trim().max(1000).optional(),
  })
  .superRefine(requireCoordinatePair);

const updateSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().trim().min(2).max(120).optional(),
    state: z.string().trim().max(80).optional().transform((value) => value || undefined),
    stateCode: z.string().trim().max(4).toUpperCase().optional().transform((value) => value || undefined),
    country: z.string().trim().min(2).max(100).optional(),
    countryCode: z.string().trim().length(2).toUpperCase().optional().refine((value) => !value || isCountryCode(value), "Choose a valid country."),
    postalCode: z.string().trim().max(20).optional(),
    lat: optionalCoordinate("lat"),
    lng: optionalCoordinate("lng"),
    description: z.string().trim().max(1000).optional(),
    featured: z.boolean().optional(),
    status: z.enum(["PENDING", "ACTIVE", "REJECTED"]).optional(),
  })
  .superRefine(requireCoordinatePair);

async function uniqueSlug(base: string) {
  let candidate = base;
  for (let i = 0; i < 30; i += 1) {
    const [conflict] = await db.select({ id: cities.id }).from(cities).where(eq(cities.slug, candidate)).limit(1);
    if (!conflict) return candidate;
    candidate = `${base}-${i + 2}`;
  }
  return `${slugify(base)}-${Date.now().toString(36)}`;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const input = createSchema.parse(await request.json());
    const location = normalizeCityRequest(input);
    const [duplicate] = await db
      .select({ id: cities.id })
      .from(cities)
      .where(
        and(
          sql`lower(${cities.name}) = ${location.name.toLowerCase()}`,
          sql`lower(${cities.state}) = ${location.state.toLowerCase()}`,
          eq(cities.stateCode, location.stateCode),
          eq(cities.countryCode, location.countryCode),
        ),
      )
      .limit(1);
    if (duplicate) return apiError("That city already exists. Edit the existing city instead.", 409);
    const slug = await uniqueSlug(citySlugBase(location));
    const [record] = await db
      .insert(cities)
      .values({
        ...location,
        slug,
        description: input.description || defaultCityDescription(location),
        status: "ACTIVE",
      })
      .$returningId();
    await db.insert(auditLogs).values({
      userId: user.id,
      action: "city.created",
      entity: "city",
      entityId: record.id,
      details: { name: location.name, status: "ACTIVE" },
    });
    return apiOk({ id: record.id, message: "City created and published." }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const input = updateSchema.parse(await request.json());
    const { id, ...updates } = input;
    const [existing] = await db.select().from(cities).where(eq(cities.id, id)).limit(1);
    if (!existing) return apiError("City not found.", 404);

    const locationChanged =
      updates.name !== undefined ||
      updates.state !== undefined ||
      updates.stateCode !== undefined ||
      updates.country !== undefined ||
      updates.countryCode !== undefined;
    const location = normalizeCityRequest({
      name: updates.name ?? existing.name,
      state: updates.state ?? existing.state,
      stateCode: updates.stateCode ?? existing.stateCode,
      country: updates.country ?? existing.country,
      countryCode: updates.countryCode ?? existing.countryCode,
      postalCode: updates.postalCode ?? existing.postalCode ?? undefined,
      lat: updates.lat ?? existing.lat,
      lng: updates.lng ?? existing.lng,
    });

    if (locationChanged) {
      const [duplicate] = await db
        .select({ id: cities.id })
        .from(cities)
        .where(
          and(
            sql`lower(${cities.name}) = ${location.name.toLowerCase()}`,
            sql`lower(${cities.state}) = ${location.state.toLowerCase()}`,
            eq(cities.stateCode, location.stateCode),
            eq(cities.countryCode, location.countryCode),
            ne(cities.id, id),
          ),
        )
        .limit(1);
      if (duplicate) return apiError("Another city already uses that name, region, and country.", 409);
    }

    const patch: Partial<typeof cities.$inferInsert> = {};
    if (locationChanged) {
      patch.name = location.name;
      patch.state = location.state;
      patch.stateCode = location.stateCode;
      patch.country = location.country;
      patch.countryCode = location.countryCode;
      if (existing.status !== "ACTIVE") {
        patch.slug = await uniqueSlug(citySlugBase(location));
      }
    }
    if (updates.postalCode !== undefined) patch.postalCode = location.postalCode;
    if (updates.lat !== undefined || updates.lng !== undefined) {
      patch.lat = location.lat;
      patch.lng = location.lng;
    }
    if (updates.description !== undefined) patch.description = updates.description || null;
    if (updates.featured !== undefined) patch.featured = updates.featured;
    if (updates.status !== undefined) patch.status = updates.status;
    if ((updates.status === "ACTIVE" || existing.status === "ACTIVE") && !patch.description && !existing.description) {
      patch.description = defaultCityDescription(location);
    }
    if (Object.keys(patch).length) {
      await db.update(cities).set(patch).where(eq(cities.id, id));
    }
    await db.insert(auditLogs).values({
      userId: user.id,
      action: updates.status === "ACTIVE" ? "city.approved" : updates.status === "REJECTED" ? "city.rejected" : "city.updated",
      entity: "city",
      entityId: id,
      details: { ...updates, slug: patch.slug ?? existing.slug },
    });
    return apiOk({
      message:
        updates.status === "ACTIVE"
          ? "City approved and published. Its public page and sitemap entry are live now."
          : updates.status === "REJECTED"
            ? "City request rejected. It stays hidden from the public directory."
            : updates.status === "PENDING"
              ? "City moved back to pending review."
              : "City updated.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
