import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, businesses } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { getStripe, mockStripe } from "@/lib/stripe";

const schema = z.object({ businessId: z.string().min(1) });

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to manage billing.", 401);
    const { businessId } = schema.parse(await request.json());
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) return apiError("You do not have access to this business.", 403);
    const [business] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
    if (!business) return apiError("Business not found.", 404);
    if (business.plan === "FREE") return apiError("This business is already on the free plan.", 409);
    if (business.subscriptionStatus === "included") {
      return apiError("This location is included with your primary location's subscription. Manage billing from the primary location.", 409);
    }
    if (!mockStripe()) {
      const stripe = getStripe();
      if (!stripe || !business.stripeSubscriptionId) {
        return apiError("No active Stripe subscription is attached to this location. Contact support before changing the plan.", 409);
      }
      await stripe.subscriptions.update(business.stripeSubscriptionId, { cancel_at_period_end: true });
      await db.update(businesses).set({ subscriptionStatus: "cancel_at_period_end" }).where(eq(businesses.id, business.id));
      await db.insert(auditLogs).values({ userId: user.id, action: "subscription.cancel_scheduled", entity: "business", entityId: business.id });
      return apiOk({ message: "Your plan will stay active until the end of the current billing period." });
    }
    await db.update(businesses).set({ plan: "FREE", subscriptionStatus: "canceled", stripeSubscriptionId: null }).where(eq(businesses.id, business.id));
    await db.insert(auditLogs).values({ userId: user.id, action: "subscription.canceled", entity: "business", entityId: business.id });
    return apiOk({ message: "Subscription canceled. The business is now on the free plan." });
  } catch (error) {
    return handleApiError(error);
  }
}
