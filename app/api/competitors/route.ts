import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { competitors } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";
import { runVisibilityScan } from "@/lib/visibility";

export const runtime = "nodejs";
export const maxDuration = 60;

const createSchema = z.object({
  businessId: z.string().min(1),
  name: z.string().trim().min(2).max(160),
  website: z.string().trim().url("Enter a full https:// website URL.").max(255).optional().or(z.literal("")),
  city: z.string().trim().max(120).optional(),
  state: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(2000).optional(),
});

const updateSchema = z.object({
  id: z.string().min(1),
  businessId: z.string().min(1),
  action: z.literal("check"),
});

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to monitor competitors.", 401) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
    return { error: apiError("You do not have access to this business.", 403) };
  }
  return { user };
}

export async function GET(request: Request) {
  try {
    const businessId = new URL(request.url).searchParams.get("businessId");
    if (!businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(businessId);
    if ("error" in auth) return auth.error;
    const rows = await db.select().from(competitors).where(eq(competitors.businessId, businessId)).orderBy(desc(competitors.createdAt));
    return apiOk({ competitors: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = createSchema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    const [record] = await db
      .insert(competitors)
      .values({
        businessId: input.businessId,
        name: input.name,
        website: input.website || null,
        city: input.city || null,
        state: input.state || null,
        notes: input.notes || null,
      })
      .$returningId();
    return apiOk({ id: record.id, message: "Competitor added. Run a check to capture its current visibility." }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const input = updateSchema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    const limit = rateLimit(`competitor-check:${clientIp(request)}`, 8, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("Competitor checks are temporarily rate-limited. Try again later.", 429);
    const [competitor] = await db
      .select()
      .from(competitors)
      .where(and(eq(competitors.id, input.id), eq(competitors.businessId, input.businessId)))
      .limit(1);
    if (!competitor) return apiError("Competitor not found.", 404);
    const report = await runVisibilityScan({
      businessName: competitor.name,
      website: competitor.website ?? undefined,
      city: competitor.city ?? undefined,
      state: competitor.state ?? undefined,
    });
    const ratings: Record<string, { rating?: number; reviewCount?: number; url?: string }> = {};
    for (const platform of report.platforms) {
      if (platform.rating || platform.reviewCount || platform.url) {
        ratings[platform.platform] = {
          rating: platform.rating,
          reviewCount: platform.reviewCount,
          url: platform.url,
        };
      }
    }
    await db
      .update(competitors)
      .set({ ratings, visibilityScore: report.score, lastCheckedAt: new Date() })
      .where(eq(competitors.id, competitor.id));
    return apiOk({
      message: `${competitor.name} checked. Visibility score ${report.score}/100.${report.integrations.googlePlaces || report.integrations.yelp ? "" : " Google Places and Yelp keys are not configured, so some platforms need a manual link."}`,
      score: report.score,
      ratings,
    });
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
    await db.delete(competitors).where(and(eq(competitors.id, id), eq(competitors.businessId, businessId)));
    return apiOk({ message: "Competitor removed." });
  } catch (error) {
    return handleApiError(error);
  }
}
