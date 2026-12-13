import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { adCampaigns, adEvents } from "@/lib/db/schema";
import { apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

const schema = z.object({ campaignId: z.string().min(1), sessionId: z.string().max(64).optional() });
const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

async function record(campaignId: string, sessionId: string | undefined, ip: string) {
  const limit = rateLimit(`ad-impression:${ip}`, 60, 60 * 1000);
  if (!limit.allowed) return;
  const [campaign] = await db.select({ id: adCampaigns.id, status: adCampaigns.status }).from(adCampaigns).where(eq(adCampaigns.id, campaignId)).limit(1);
  if (!campaign || campaign.status !== "ACTIVE") return;
  await db.insert(adEvents).values({ campaignId: campaign.id, type: "IMPRESSION", sessionId });
  await db.update(adCampaigns).set({ impressions: sql`${adCampaigns.impressions} + 1` }).where(eq(adCampaigns.id, campaign.id));
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    try {
      await record(id, undefined, clientIp(request));
    } catch (error) {
      console.error("Ad impression failed:", error);
    }
  }
  return new Response(new Uint8Array(PIXEL), {
    headers: { "Content-Type": "image/gif", "Cache-Control": "no-store, no-cache, must-revalidate", Pragma: "no-cache" },
  });
}

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    await record(input.campaignId, input.sessionId, clientIp(request));
    return apiOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
