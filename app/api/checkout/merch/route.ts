import { eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { orderItems, orders, payments, products } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { appUrl, getStripe, mockStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const input = checkoutSchema.parse(await request.json());
    if (input.kind !== "merch") return apiError("Invalid checkout type.", 400);
    const ids = [...new Set(input.items.map((item) => item.productId))];
    const rows = await db.select().from(products).where(inArray(products.id, ids));
    if (rows.length !== ids.length) return apiError("One or more products are no longer available.", 422);
    const productMap = new Map(rows.map((product) => [product.id, product]));
    let subtotal = 0;
    const lines = input.items.map((item) => {
      const product = productMap.get(item.productId)!;
      if (!product.active) throw new Error(`${product.name} is not available.`);
      if (product.inventory < item.quantity) throw new Error(`Only ${product.inventory} of ${product.name} left.`);
      subtotal += product.priceCents * item.quantity;
      return { product, quantity: item.quantity, variant: item.variant };
    });
    const shipping = subtotal >= 7500 ? 0 : 700;
    const total = subtotal + shipping;

    const [order] = await db
      .insert(orders)
      .values({
        userId: user?.id,
        email: input.email,
        name: input.name,
        status: "PENDING",
        totalCents: total,
        shippingAddress: input.shippingAddress,
      })
      .$returningId();
    await db.insert(orderItems).values(
      lines.map((line) => ({
        orderId: order.id,
        productId: line.product.id,
        productName: line.product.name,
        quantity: line.quantity,
        unitPriceCents: line.product.priceCents,
        variant: line.variant,
      })),
    );

    if (mockStripe()) {
      await db.update(orders).set({ status: "PAID", stripeSessionId: `mock_${order.id}` }).where(eq(orders.id, order.id));
      await db.insert(payments).values({
        userId: user?.id,
        kind: "MERCH",
        stripeSessionId: `mock_${order.id}`,
        amountCents: total,
        currency: "usd",
        status: "paid",
        metadata: { orderId: order.id, mode: "mock" },
      });
      return apiOk({ url: `/store/success?order=${order.id}&mock=1`, orderId: order.id, mock: true });
    }

    const stripe = getStripe();
    if (!stripe) return apiError("Stripe is not configured.", 503);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: input.email,
      line_items: [
        ...lines.map((line) => ({
          quantity: line.quantity,
          price_data: {
            currency: "usd",
            unit_amount: line.product.priceCents,
            product_data: {
              name: line.product.name,
              images: line.product.imageUrl?.startsWith("http") ? [line.product.imageUrl] : undefined,
            },
          },
        })),
        ...(shipping > 0
          ? [{ quantity: 1, price_data: { currency: "usd", unit_amount: shipping, product_data: { name: "Shipping" } } }]
          : []),
      ],
      shipping_address_collection: { allowed_countries: ["US", "CA"] },
      success_url: `${appUrl()}/store/success?session_id={CHECKOUT_SESSION_ID}&order=${order.id}`,
      cancel_url: `${appUrl()}/store/cart`,
      metadata: { kind: "merch", orderId: order.id },
    });
    await db.update(orders).set({ stripeSessionId: session.id }).where(eq(orders.id, order.id));
    await db.insert(payments).values({
      userId: user?.id,
      kind: "MERCH",
      stripeSessionId: session.id,
      amountCents: total,
      currency: "usd",
      status: "pending",
      metadata: { orderId: order.id },
    });
    return apiOk({ url: session.url, orderId: order.id });
  } catch (error) {
    if (error instanceof Error && /not available|left\./.test(error.message)) return apiError(error.message, 422);
    return handleApiError(error);
  }
}
