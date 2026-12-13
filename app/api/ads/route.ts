import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { adCampaigns, auditLogs } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { campaignSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to manage ads.", 401) };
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
    if (auth.error) return auth.error;
    const campaigns = await db.select().from(adCampaigns).where(eq(adCampaigns.businessId, businessId)).orderBy(desc(adCampaigns.createdAt));
    return apiOk({ campaigns });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { businessId?: string };
    if (!body.businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(body.businessId);
    if (auth.error) return auth.error;
    const input = campaignSchema.parse(body);
    const [record] = await db
      .insert(adCampaigns)
      .values({
        businessId: body.businessId,
        name: input.name,
        headline: input.headline,
        body: input.body,
        ctaUrl: input.ctaUrl,
        budgetCents: input.budgetCents,
        startsAt: input.startsAt ? new Date(input.startsAt) : null,
        endsAt: input.endsAt ? new Date(input.endsAt) : null,
        status: "DRAFT",
      })
      .$returningId();
    await db.insert(auditLogs).values({ userId: auth.user!.id, action: "ad.created", entity: "ad_campaign", entityId: record.id, details: { businessId: body.businessId, budgetCents: input.budgetCents } });
    const [campaign] = await db.select().from(adCampaigns).where(eq(adCampaigns.id, record.id)).limit(1);
    return apiOk({ campaign, message: "Campaign saved as a draft. Launch it to start delivery." }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
