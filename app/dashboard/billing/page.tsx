import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { CreditCard, ReceiptText } from "lucide-react";
import { db } from "@/lib/db";
import { payments } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader } from "@/components/dashboard/page-header";
import { BillingActions } from "@/components/dashboard/billing-actions";
import { Badge, Card } from "@/components/ui/primitives";
import { mockStripe } from "@/lib/stripe";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Billing" };
export const dynamic = "force-dynamic";

export default async function DashboardBillingPage({ searchParams }: { searchParams: Promise<{ business?: string; upgraded?: string; canceled?: string }> }) {
  const user = await requireUser("/dashboard/billing");
  const params = await searchParams;
  const { selected: business } = await getDashboardContext(user, params.business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to manage billing.</p>;
  const history = await db.select().from(payments).where(eq(payments.businessId, business.id)).orderBy(desc(payments.createdAt)).limit(20);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader eyebrow="Plan and payments" title="Billing" description="Subscriptions renew monthly through Stripe. Advertising is billed separately. The free plan never expires." />
      {params.upgraded ? <div className="mb-5 rounded-2xl border border-success/20 bg-success/5 p-4 text-xs font-semibold text-success">{business.plan !== "FREE" ? "Plan upgraded. Your new features are active now." : "Checkout received. Waiting for Stripe to confirm payment."}</div> : null}
      {params.canceled ? <div className="mb-5 rounded-2xl border border-warning/20 bg-warning/5 p-4 text-xs font-semibold text-foreground">Checkout canceled. Nothing was charged.</div> : null}
      {mockStripe() ? <div className="mb-5 rounded-2xl border border-brand/15 bg-brand-50/60 p-4 text-xs leading-5 text-brand-700 dark:bg-brand/10 dark:text-brand"><strong className="font-bold">Stripe test mode.</strong> Payments are simulated locally. Set <code>STRIPE_SECRET_KEY</code>, price IDs, and <code>STRIPE_MOCK=false</code> to use real checkout.</div> : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Current plan</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-foreground">{business.plan}</p>
              <p className="mt-1 text-xs text-muted">Status: {business.subscriptionStatus ?? "free"}</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand"><CreditCard className="h-5 w-5" /></span>
          </div>
          <div className="mt-5 space-y-2 border-t border-line pt-4 text-xs text-muted">
            <div className="flex justify-between"><span>Billing</span><span className="font-semibold text-foreground">{business.plan === "FREE" ? "No charge" : "Monthly"}</span></div>
            <div className="flex justify-between"><span>Stripe customer</span><span className="max-w-[180px] truncate font-mono text-[10px]">{business.stripeCustomerId ?? "Not created"}</span></div>
            <div className="flex justify-between"><span>Subscription</span><span className="max-w-[180px] truncate font-mono text-[10px]">{business.stripeSubscriptionId ?? "None"}</span></div>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-base font-extrabold text-foreground">Change plan</h2>
          <p className="mt-1 text-xs text-muted">Upgrades take effect immediately. Downgrades and cancellations keep access through the current period.</p>
          <div className="mt-4"><BillingActions businessId={business.id} plan={business.plan} status={business.subscriptionStatus} /></div>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line p-5">
          <div><h2 className="font-display text-base font-extrabold text-foreground">Payment history</h2><p className="text-[11px] text-muted">Receipts and invoices are available in your Stripe customer portal when live billing is configured.</p></div>
          <ReceiptText className="h-4 w-4 text-muted" />
        </div>
        {history.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">No payments yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-surface text-[10px] uppercase tracking-wide text-muted">
                <tr><th className="px-5 py-2.5">Date</th><th className="px-3 py-2.5">Type</th><th className="px-3 py-2.5">Amount</th><th className="px-3 py-2.5">Status</th><th className="px-5 py-2.5">Reference</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {history.map((payment) => (
                  <tr key={payment.id}>
                    <td className="px-5 py-3 text-muted">{formatDate(payment.createdAt)}</td>
                    <td className="px-3 py-3 font-semibold text-foreground">{payment.kind}</td>
                    <td className="px-3 py-3 font-semibold text-foreground">{formatCurrency(payment.amountCents)}</td>
                    <td className="px-3 py-3"><Badge tone={payment.status === "paid" ? "success" : payment.status === "pending" ? "warning" : "neutral"}>{payment.status}</Badge></td>
                    <td className="px-5 py-3 font-mono text-[10px] text-muted">{payment.stripeSessionId?.slice(0, 18) ?? payment.id.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
