import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { adCampaigns, auditLogs, payments } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { appUrl, getStripe, mockStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to launch an ad.", 401);
    const input = checkoutSchema.parse(await request.json());
    if (input.kind !== "ad") return apiError("Invalid checkout type.", 400);
    const [campaign] = await db.select().from(adCampaigns).where(eq(adCampaigns.id, input.campaignId)).limit(1);
    if (!campaign) return apiError("Campaign not found.", 404);
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, campaign.businessId))) return apiError("You do not have access to this campaign.", 403);
    if (campaign.status !== "DRAFT") return apiError("This campaign has already been launched.", 409);
    const startsAt = new Date();
    const endsAt = new Date(startsAt.getTime() + 30 * 86_400_000);

    if (mockStripe()) {
      await db.update(adCampaigns).set({ status: "ACTIVE", startsAt, endsAt }).where(eq(adCampaigns.id, campaign.id));
      await db.insert(payments).values({
        userId: user.id,
        businessId: campaign.businessId,
        kind: "AD",
        amountCents: campaign.budgetCents,
        currency: "usd",
        status: "paid",
        metadata: { campaignId: campaign.id, mode: "mock" },
      });
      await db.insert(auditLogs).values({ userId: user.id, action: "ad.launched", entity: "ad_campaign", entityId: campaign.id, details: { mode: "mock", budgetCents: campaign.budgetCents } });
      return apiOk({ url: `/dashboard/ads?business=${campaign.businessId}&launched=1`, mock: true });
    }

    const stripe = getStripe();
    if (!stripe) return apiError("Stripe is not configured.", 503);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: campaign.budgetCents,
            product_data: { name: `Ad campaign: ${campaign.name}`, description: campaign.headline },
          },
        },
      ],
      success_url: `${appUrl()}/dashboard/ads?business=${campaign.businessId}&launched=1`,
      cancel_url: `${appUrl()}/dashboard/ads?business=${campaign.businessId}&canceled=1`,
      metadata: { kind: "ad", campaignId: campaign.id, businessId: campaign.businessId, startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString() },
    });
    await db.insert(payments).values({
      userId: user.id,
      businessId: campaign.businessId,
      kind: "AD",
      stripeSessionId: session.id,
      amountCents: campaign.budgetCents,
      currency: "usd",
      status: "pending",
      metadata: { campaignId: campaign.id },
    });
    return apiOk({ url: session.url });
  } catch (error) {
    return handleApiError(error);
  }
}
