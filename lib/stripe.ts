import Stripe from "stripe";
import { getSiteUrl } from "@/lib/utils";

let client: Stripe | null = null;

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!client) client = new Stripe(key);
  return client;
}

export function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function mockStripe() {
  return process.env.NODE_ENV !== "production" && process.env.STRIPE_MOCK === "true";
}

export function appUrl() {
  return getSiteUrl();
}

export function planPriceId(plan: "PRO" | "BUSINESS") {
  return plan === "PRO" ? process.env.STRIPE_PRICE_PRO : process.env.STRIPE_PRICE_BUSINESS;
}

export function planFromPriceId(priceId: string | null | undefined) {
  if (!priceId) return null;
  if (priceId === process.env.STRIPE_PRICE_PRO) return "PRO" as const;
  if (priceId === process.env.STRIPE_PRICE_BUSINESS) return "BUSINESS" as const;
  return null;
}

export type PaidPlan = "PRO" | "BUSINESS";

export function monthlyCents(plan: PaidPlan) {
  return plan === "PRO" ? 3999 : 9999;
}

export function validMonthlyPrice(plan: PaidPlan, price: Pick<Stripe.Price, "active" | "currency" | "unit_amount" | "recurring" | "billing_scheme">) {
  return price.active && price.currency === "usd" && price.billing_scheme === "per_unit" &&
    price.unit_amount === monthlyCents(plan) && price.recurring?.interval === "month" &&
    price.recurring.interval_count === 1 && price.recurring.usage_type === "licensed";
}

export function subscriptionParams(input: {
  plan: PaidPlan; businessId: string; userId: string; customerId: string; priceId: string;
}): Stripe.Checkout.SessionCreateParams {
  const { plan, businessId, userId, customerId, priceId } = input;
  const billing = `${appUrl()}/dashboard/billing?business=${encodeURIComponent(businessId)}`;
  return {
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    success_url: `${billing}&upgraded=1`,
    cancel_url: `${billing}&canceled=1`,
    metadata: { kind: "subscription", businessId, plan, userId },
    subscription_data: { metadata: { businessId, plan } },
  };
}
