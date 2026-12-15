import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminOrders, getAdminPayments } from "@/lib/queries";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge, Card } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders & payments" };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  await requireAdmin();
  const [orders, payments] = await Promise.all([getAdminOrders(), getAdminPayments()]);
  const paid = payments.filter((payment) => payment.status === "paid").reduce((sum, payment) => sum + payment.amountCents, 0);
  return (
    <div>
      <PageHeader eyebrow="Commerce" title="Orders & payments" description="Legacy hardware orders retained for recordkeeping, plus subscription charges and ad budgets. Mark a paid legacy order as shipped when tracking is issued." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Orders" value={orders.length} />
        <StatCard label="Paid revenue" value={formatCurrency(paid)} tone="success" />
        <StatCard label="Awaiting shipment" value={orders.filter((order) => order.status === "PAID").length} tone="warning" />
        <StatCard label="Payments" value={payments.length} tone="muted" />
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Orders</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[10px] uppercase tracking-wide text-muted"><tr><th className="px-4 py-2.5">Order</th><th className="px-3 py-2.5">Customer</th><th className="px-3 py-2.5">Total</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5">Placed</th><th className="px-4 py-2.5">Action</th></tr></thead>
            <tbody className="divide-y divide-line">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-surface/50">
                  <td className="px-4 py-3 font-mono text-[10px] text-muted">{order.id.slice(0, 10).toUpperCase()}</td>
                  <td className="px-3 py-3"><p className="font-bold text-foreground">{order.name}</p><p className="text-[10px] text-muted">{order.email}</p></td>
                  <td className="px-3 py-3 font-semibold text-foreground">{formatCurrency(order.totalCents)}</td>
                  <td className="px-3 py-3"><Badge tone={order.status === "PAID" ? "success" : order.status === "SHIPPED" ? "brand" : order.status === "CANCELLED" ? "danger" : "warning"}>{order.status}</Badge></td>
                  <td className="px-3 py-3 text-[10px] text-muted">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3">{order.status === "PAID" ? <AdminActionButton endpoint={`/api/admin/orders/${order.id}`} body={{ status: "SHIPPED" }} label="Mark shipped" tone="success" /> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {orders.length === 0 ? <p className="p-8 text-center text-xs text-muted">No orders yet.</p> : null}
      </Card>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Payments</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[10px] uppercase tracking-wide text-muted"><tr><th className="px-4 py-2.5">Date</th><th className="px-3 py-2.5">Kind</th><th className="px-3 py-2.5">Amount</th><th className="px-3 py-2.5">Status</th><th className="px-4 py-2.5">Reference</th></tr></thead>
            <tbody className="divide-y divide-line">
              {payments.map((payment) => (
                <tr key={payment.id}><td className="px-4 py-3 text-muted">{formatDate(payment.createdAt)}</td><td className="px-3 py-3 font-semibold text-foreground">{payment.kind}</td><td className="px-3 py-3 text-foreground">{formatCurrency(payment.amountCents)}</td><td className="px-3 py-3"><Badge tone={payment.status === "paid" ? "success" : payment.status === "pending" ? "warning" : "neutral"}>{payment.status}</Badge></td><td className="px-4 py-3 font-mono text-[10px] text-muted">{payment.stripeSessionId ?? payment.id.slice(0, 12)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        {payments.length === 0 ? <p className="p-8 text-center text-xs text-muted">No payments yet.</p> : null}
      </Card>
    </div>
  );
}
