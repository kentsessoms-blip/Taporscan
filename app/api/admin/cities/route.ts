import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, cities } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { slugify } from "@/lib/utils";

const createSchema = z.object({
  name: z.string().trim().min(2).max(120),
  state: z.string().trim().min(2).max(60),
  stateCode: z.string().trim().min(2).max(4).toUpperCase(),
  country: z.string().trim().min(2).max(80).default("United States"),
  countryCode: z.string().trim().length(2).toUpperCase().default("US"),
  description: z.string().trim().max(1000).optional(),
});
const updateSchema = z.object({ id: z.string().min(1), description: z.string().trim().max(1000).optional(), featured: z.boolean().optional() });

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const input = createSchema.parse(await request.json());
    let slug = slugify(`${input.name}-${input.countryCode === "US" ? input.stateCode : input.countryCode}`);
    const [conflict] = await db.select({ id: cities.id }).from(cities).where(eq(cities.slug, slug)).limit(1);
    if (conflict) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const [record] = await db.insert(cities).values({ ...input, slug }).$returningId();
    await db.insert(auditLogs).values({ userId: user.id, action: "city.created", entity: "city", entityId: record.id, details: { name: input.name } });
    return apiOk({ id: record.id, message: "City created." }, 201);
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
    await db.update(cities).set(updates).where(eq(cities.id, id));
    await db.insert(auditLogs).values({ userId: user.id, action: "city.updated", entity: "city", entityId: id, details: updates });
    return apiOk({ message: "City updated." });
  } catch (error) {
    return handleApiError(error);
  }
}
