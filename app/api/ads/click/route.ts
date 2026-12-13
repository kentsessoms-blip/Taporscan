import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { adCampaigns, adEvents } from "@/lib/db/schema";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

const schema = z.object({ campaignId: z.string().min(1), sessionId: z.string().max(64).optional() });

async function recordClick(campaignId: string, sessionId: string | undefined, ip: string) {
  const limit = rateLimit(`ad-click:${ip}`, 30, 60 * 1000);
  if (!limit.allowed) return null;
  const [campaign] = await db.select().from(adCampaigns).where(eq(adCampaigns.id, campaignId)).limit(1);
  if (!campaign || campaign.status !== "ACTIVE") return null;
  await db.insert(adEvents).values({ campaignId: campaign.id, type: "CLICK", sessionId });
  await db.update(adCampaigns).set({ clicks: sql`${adCampaigns.clicks} + 1` }).where(eq(adCampaigns.id, campaign.id));
  return campaign.ctaUrl;
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.redirect(new URL("/", request.url), 302);
  try {
    const destination = await recordClick(id, undefined, clientIp(request));
    return Response.redirect(destination ?? new URL("/search", request.url).toString(), 302);
  } catch (error) {
    console.error("Ad click failed:", error);
    return Response.redirect(new URL("/search", request.url), 302);
  }
}

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const url = await recordClick(input.campaignId, input.sessionId, clientIp(request));
    if (!url) return apiError("Campaign is not active.", 404);
    return apiOk({ url });
  } catch (error) {
    return handleApiError(error);
  }
}
