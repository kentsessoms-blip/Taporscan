import Stripe from "stripe";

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
  return process.env.STRIPE_MOCK === "true" || !stripeConfigured();
}

export function appUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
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
