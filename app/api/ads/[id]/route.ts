import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { adCampaigns, auditLogs } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

const schema = z.object({ status: z.enum(["ACTIVE", "PAUSED", "ENDED"]) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to manage ads.", 401);
    const { id } = await params;
    const [campaign] = await db.select().from(adCampaigns).where(eq(adCampaigns.id, id)).limit(1);
    if (!campaign) return apiError("Campaign not found.", 404);
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, campaign.businessId))) return apiError("You do not have access to this campaign.", 403);
    const input = schema.parse(await request.json());
    if (input.status === "ACTIVE" && campaign.status === "DRAFT") return apiError("Launch the campaign through checkout first.", 409);
    await db.update(adCampaigns).set({ status: input.status }).where(eq(adCampaigns.id, id));
    await db.insert(auditLogs).values({ userId: user.id, action: `ad.${input.status.toLowerCase()}`, entity: "ad_campaign", entityId: id });
    return apiOk({ message: input.status === "PAUSED" ? "Campaign paused." : input.status === "ACTIVE" ? "Campaign resumed." : "Campaign ended." });
  } catch (error) {
    return handleApiError(error);
  }
}
