import type Stripe from "stripe";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { adCampaigns, businesses, orderItems, orders, payments, products, stripeEvents } from "@/lib/db/schema";
import { getStripe, planFromPriceId } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return Response.json({ error: "Stripe webhook is not configured." }, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing stripe-signature header." }, { status: 400 });
  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch (error) {
    return Response.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  const [existing] = await db.select({ id: stripeEvents.id }).from(stripeEvents).where(eq(stripeEvents.id, event.id)).limit(1);
  if (existing) return Response.json({ received: true, duplicate: true });
  await db.insert(stripeEvents).values({ id: event.id, type: event.type });

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") return Response.json({ received: true, pending: true });
      const meta = session.metadata ?? {};
      if (meta.kind === "merch" && meta.orderId) {
        await db.update(orders).set({ status: "PAID" }).where(eq(orders.id, meta.orderId));
        await db
          .update(payments)
          .set({ status: "paid", stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id })
          .where(eq(payments.stripeSessionId, session.id));
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, meta.orderId));
        for (const item of items) {
          if (item.productId) {
            await db.update(products).set({ inventory: sql`greatest(${products.inventory} - ${item.quantity}, 0)` }).where(eq(products.id, item.productId));
          }
        }
      }
      if (meta.kind === "subscription" && meta.businessId) {
        const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
        if (!subscriptionId || session.mode !== "subscription" || (meta.plan !== "PRO" && meta.plan !== "BUSINESS")) {
          return Response.json({ received: true, ignored: true });
        }
        const [payment] = await db.select().from(payments).where(and(
          eq(payments.stripeSessionId, session.id), eq(payments.businessId, meta.businessId),
          eq(payments.kind, "SUBSCRIPTION"),
        )).limit(1);
        if (!payment) throw new Error("The subscription checkout record is missing.");
        if (payment.metadata?.plan !== meta.plan || payment.status === "paid") return Response.json({ received: true, ignored: true });
        await db
          .update(businesses)
          .set({
            plan: meta.plan,
            subscriptionStatus: "active",
            stripeSubscriptionId: subscriptionId,
            stripeCustomerId: typeof session.customer === "string" ? session.customer : session.customer?.id,
          })
          .where(eq(businesses.id, meta.businessId));
        await db.update(payments).set({ status: "paid", stripeSubscriptionId: subscriptionId }).where(eq(payments.stripeSessionId, session.id));
      }
      if (meta.kind === "ad" && meta.campaignId) {
        await db
          .update(adCampaigns)
          .set({
            status: "ACTIVE",
            startsAt: meta.startsAt ? new Date(meta.startsAt) : new Date(),
            endsAt: meta.endsAt ? new Date(meta.endsAt) : new Date(Date.now() + 30 * 86_400_000),
          })
          .where(eq(adCampaigns.id, meta.campaignId));
        await db.update(payments).set({ status: "paid", stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id }).where(eq(payments.stripeSessionId, session.id));
      }
    }

    if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      const businessId = subscription.metadata.businessId;
      if (businessId) {
        const priceId = subscription.items.data[0]?.price.id;
        const plan = planFromPriceId(priceId);
        if (!plan && event.type !== "customer.subscription.deleted") return Response.json({ received: true, ignored: true });
        const active = subscription.status === "active" || subscription.status === "trialing";
        await db
          .update(businesses)
          .set({
            subscriptionStatus: subscription.status,
            plan: event.type === "customer.subscription.deleted" || !active ? "FREE" : plan ?? "FREE",
            stripeSubscriptionId: subscription.id,
            stripeCustomerId: typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id,
          })
          .where(and(eq(businesses.id, businessId), eq(businesses.stripeSubscriptionId, subscription.id)));
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing failed:", error);
    await db.delete(stripeEvents).where(eq(stripeEvents.id, event.id));
    return Response.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
