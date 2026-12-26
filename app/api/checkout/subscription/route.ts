import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, businesses, payments } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { getStripe, mockStripe, planPriceId, monthlyCents, subscriptionParams, validMonthlyPrice } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to upgrade your plan.", 401);
    const input = checkoutSchema.parse(await request.json());
    if (input.kind !== "subscription") return apiError("Invalid checkout type.", 400);
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, input.businessId))) return apiError("You do not have access to this business.", 403);
    const [business] = await db.select().from(businesses).where(eq(businesses.id, input.businessId)).limit(1);
    if (!business) return apiError("Business not found.", 404);

    if (mockStripe()) {
      await db.update(businesses).set({ plan: input.plan, subscriptionStatus: "active", stripeSubscriptionId: `mock_sub_${business.id}` }).where(eq(businesses.id, business.id));
      await db.insert(payments).values({
        userId: user.id,
        businessId: business.id,
        kind: "SUBSCRIPTION",
        amountCents: monthlyCents(input.plan),
        currency: "usd",
        status: "paid",
        metadata: { plan: input.plan, mode: "mock" },
      });
      await db.insert(auditLogs).values({ userId: user.id, action: "subscription.mock_upgrade", entity: "business", entityId: business.id, details: { plan: input.plan } });
      return apiOk({ url: `/dashboard/billing?business=${business.id}&upgraded=1`, mock: true });
    }

    const stripe = getStripe();
    const priceId = planPriceId(input.plan);
    if (!stripe || !priceId) return apiError("Stripe subscription pricing is not configured.", 503);
    if (!process.env.STRIPE_WEBHOOK_SECRET) return apiError("Stripe payment verification is not configured.", 503);
    if (business.stripeSubscriptionId && ["active", "trialing"].includes(business.subscriptionStatus ?? "")) {
      return apiError("This business already has an active subscription. Manage it from Billing.", 409);
    }
    const price = await stripe.prices.retrieve(priceId);
    if (!validMonthlyPrice(input.plan, price)) return apiError("Payment paused. The Stripe price must match the monthly plan.", 503);
    let customerId = business.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({ email: user.email, name: business.name, metadata: { businessId: business.id, userId: user.id } });
      customerId = customer.id;
      await db.update(businesses).set({ stripeCustomerId: customerId }).where(eq(businesses.id, business.id));
    }
    const session = await stripe.checkout.sessions.create(subscriptionParams({
      customerId, priceId, userId: user.id, businessId: business.id, plan: input.plan,
    }));
    await db.insert(payments).values({
      userId: user.id,
      businessId: business.id,
      kind: "SUBSCRIPTION",
      stripeSessionId: session.id,
      amountCents: monthlyCents(input.plan),
      currency: "usd",
      status: "pending",
      metadata: { plan: input.plan },
    });
    return apiOk({ url: session.url });
  } catch (error) {
    return handleApiError(error);
  }
}
