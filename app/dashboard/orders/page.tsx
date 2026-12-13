import type { Metadata } from "next";
import Link from "next/link";
import { Package, ShoppingBag } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge, buttonClasses, Card } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

export default async function DashboardOrdersPage() {
  const user = await requireUser("/dashboard/orders");
  const rows = await getOrdersForUser(user.id);
  const grouped = new Map<string, { order: (typeof rows)[number]["order"]; items: NonNullable<(typeof rows)[number]["items"]>[] }>();
  for (const row of rows) {
    const entry = grouped.get(row.order.id) ?? { order: row.order, items: [] };
    if (row.items) entry.items.push(row.items);
    grouped.set(row.order.id, entry);
  }
  const orders = [...grouped.values()];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader eyebrow="Store" title="Orders" description="Merchandise, NFC cards, and printed tags ship from the Bay Area. Digital orders are activated in your dashboard." actions={<Link href="/store" className={buttonClasses({ variant: "outline", size: "sm" })}><ShoppingBag className="h-3.5 w-3.5" /> Visit store</Link>} />
      {orders.length === 0 ? (
        <Card className="p-10 text-center">
          <Package className="mx-auto h-7 w-7 text-muted/50" />
          <p className="mt-2 text-sm font-bold text-foreground">No orders yet.</p>
          <p className="mt-1 text-xs text-muted">Order a digital card, an NFC card, a QR stand, or branded apparel for the team.</p>
          <Link href="/store" className={buttonClasses({ size: "sm", className: "mt-4" })}>Browse the store</Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map(({ order, items }) => (
            <Card key={order.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-foreground">Order {order.id.slice(0, 10).toUpperCase()}</p>
                  <p className="text-[11px] text-muted">Placed {formatDate(order.createdAt)} · {items.length} line{items.length === 1 ? "" : "s"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-lg font-extrabold text-foreground">{formatCurrency(order.totalCents)}</span>
                  <Badge tone={order.status === "PAID" ? "success" : order.status === "SHIPPED" ? "brand" : order.status === "CANCELLED" ? "danger" : "warning"}>{order.status}</Badge>
                </div>
              </div>
              <div className="mt-4 divide-y divide-line border-t border-line">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2 text-xs">
                    <span className="text-foreground">{item.productName} {item.variant ? <span className="text-muted">· {item.variant}</span> : null}</span>
                    <span className="text-muted">{item.quantity} × {formatCurrency(item.unitPriceCents)}</span>
                  </div>
                ))}
              </div>
              {order.shippingAddress ? <p className="mt-2 text-[10px] text-muted">Ship to: {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p> : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
