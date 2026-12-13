import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Package, Truck } from "lucide-react";
import { buttonClasses, Card } from "@/components/ui/primitives";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Order confirmed",
  description: "Your Tap or Scan store order has been received.",
  path: "/store/success",
  noIndex: true,
});

export default async function StoreSuccessPage({ searchParams }: { searchParams: Promise<{ order?: string; session_id?: string }> }) {
  const params = await searchParams;
  const reference = params.order?.slice(0, 12).toUpperCase();

  return (
    <div className="container py-14 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success/10 text-success">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Your order is confirmed.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Thanks for supporting the store. We sent a receipt to the email you provided. Items are made to order and usually ship within 5–8 business days.
        </p>
        {reference ? (
          <p className="mt-3 inline-flex rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-muted">Order reference: {reference}</p>
        ) : null}
      </div>

      <Card className="mx-auto mt-8 max-w-2xl p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex gap-3">
            <Package className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <div>
              <p className="text-sm font-bold text-foreground">What happens next</p>
              <p className="mt-1 text-xs leading-5 text-muted">We review the order, prepare your items, and send tracking when it leaves the Bay Area studio.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <div>
              <p className="text-sm font-bold text-foreground">Shipping</p>
              <p className="mt-1 text-xs leading-5 text-muted">Flat $7, free over $75. Digital card activation instructions arrive with the NFC card.</p>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/store" className={buttonClasses()}>Back to the store</Link>
          <Link href="/dashboard" className={buttonClasses({ variant: "outline" })}>Open dashboard</Link>
        </div>
      </Card>
    </div>
  );
}
