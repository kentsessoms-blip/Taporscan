import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, categories } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { slugify } from "@/lib/utils";

const createSchema = z.object({ name: z.string().trim().min(2).max(120), description: z.string().trim().max(500).optional(), icon: z.string().trim().max(60).optional() });
const updateSchema = z.object({ id: z.string().min(1), name: z.string().trim().min(2).max(120).optional(), description: z.string().trim().max(500).optional(), featured: z.boolean().optional() });

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const input = createSchema.parse(await request.json());
    let slug = slugify(input.name);
    const [conflict] = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug)).limit(1);
    if (conflict) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const [record] = await db.insert(categories).values({ slug, name: input.name, description: input.description, icon: input.icon ?? "Building2" }).$returningId();
    await db.insert(auditLogs).values({ userId: user.id, action: "category.created", entity: "category", entityId: record.id, details: { name: input.name } });
    return apiOk({ id: record.id, message: "Category created." }, 201);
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
    await db.update(categories).set(updates).where(eq(categories.id, id));
    await db.insert(auditLogs).values({ userId: user.id, action: "category.updated", entity: "category", entityId: id, details: updates });
    return apiOk({ message: "Category updated." });
  } catch (error) {
    return handleApiError(error);
  }
}
