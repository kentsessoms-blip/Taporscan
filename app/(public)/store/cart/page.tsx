"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Loader2, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { Button, Card, EmptyState, Input, Label, buttonClasses } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const { items, ready, subtotalCents, updateQuantity, removeItem, clear } = useCart();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("CA");
  const [postalCode, setPostalCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const shipping = subtotalCents >= 7500 || subtotalCents === 0 ? 0 : 700;
  const total = subtotalCents + shipping;

  async function checkout(event: React.FormEvent) {
    event.preventDefault();
    if (!items.length) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/checkout/merch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "merch",
          email,
          name,
          shippingAddress: { line1, line2: line2 || undefined, city, state, postalCode, country: "US" },
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity, variant: item.variant })),
        }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error ?? "Checkout could not start");
      clear();
      if (data.url.startsWith("http")) window.location.href = data.url;
      else router.push(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout could not start");
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return <div className="container flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-brand" /></div>;
  }

  if (!items.length) {
    return (
      <div className="container py-12 lg:py-20">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your cart is empty"
          description="Browse the store for tees, NFC cards, QR standees, and other ways to make your profile tangible."
          action={<Link href="/store" className={buttonClasses()}>Browse the store</Link>}
        />
      </div>
    );
  }

  return (
    <div className="container py-8 lg:py-12">
      <Link href="/store" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" /> Continue shopping</Link>
      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Your cart</h1>
      <p className="mt-1 text-sm text-muted">{items.reduce((sum, item) => sum + item.quantity, 0)} items · flat $7 shipping, free over $75.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={`${item.productId}-${item.variant ?? ""}`} className="flex gap-4 p-4">
              <Link href={`/store/${item.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface">
                {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill sizes="96px" className="object-cover" /> : <ShoppingBag className="m-auto h-8 w-8 text-brand/30" />}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link href={`/store/${item.slug}`} className="text-sm font-bold text-foreground hover:text-brand">{item.name}</Link>
                    {item.variant ? <p className="mt-0.5 text-[11px] text-muted">Option: {item.variant}</p> : null}
                  </div>
                  <button type="button" onClick={() => removeItem(item.productId, item.variant)} className="text-muted transition hover:text-danger" aria-label={`Remove ${item.name}`}><Trash2 className="h-4 w-4" /></button>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex h-9 items-center rounded-lg border border-line bg-card">
                    <button type="button" onClick={() => updateQuantity(item.productId, item.variant, item.quantity - 1)} className="h-full w-8 text-muted hover:text-foreground" aria-label="Decrease quantity"><Minus className="mx-auto h-3.5 w-3.5" /></button>
                    <span className="w-7 text-center text-xs font-bold text-foreground">{item.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(item.productId, item.variant, item.quantity + 1)} className="h-full w-8 text-muted hover:text-foreground" aria-label="Increase quantity"><Plus className="mx-auto h-3.5 w-3.5" /></button>
                  </div>
                  <p className="text-sm font-bold text-foreground">{formatCurrency(item.priceCents * item.quantity)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div>
          <Card className="p-5">
            <h2 className="font-display text-lg font-bold text-foreground">Checkout</h2>
            <form onSubmit={checkout} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label htmlFor="cart-name">Name</Label><Input id="cart-name" value={name} onChange={(event) => setName(event.target.value)} required /></div>
                <div><Label htmlFor="cart-email">Email</Label><Input id="cart-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
              </div>
              <div><Label htmlFor="cart-line1">Street address</Label><Input id="cart-line1" value={line1} onChange={(event) => setLine1(event.target.value)} required /></div>
              <div><Label htmlFor="cart-line2">Apartment, suite, etc. (optional)</Label><Input id="cart-line2" value={line2} onChange={(event) => setLine2(event.target.value)} /></div>
              <div className="grid gap-3 sm:grid-cols-[1fr_80px_100px]">
                <div><Label htmlFor="cart-city">City</Label><Input id="cart-city" value={city} onChange={(event) => setCity(event.target.value)} required /></div>
                <div><Label htmlFor="cart-state">State</Label><Input id="cart-state" value={state} onChange={(event) => setState(event.target.value)} maxLength={2} required /></div>
                <div><Label htmlFor="cart-zip">ZIP</Label><Input id="cart-zip" value={postalCode} onChange={(event) => setPostalCode(event.target.value)} required /></div>
              </div>

              <div className="space-y-1.5 border-t border-line pt-4 text-sm">
                <div className="flex justify-between text-muted"><span>Subtotal</span><span>{formatCurrency(subtotalCents)}</span></div>
                <div className="flex justify-between text-muted"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatCurrency(shipping)}</span></div>
                <div className="flex justify-between pt-1 text-base font-extrabold text-foreground"><span>Total</span><span>{formatCurrency(total)}</span></div>
              </div>
              {error ? <p className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-xs text-danger">{error}</p> : null}
              <Button type="submit" size="lg" disabled={loading} className="w-full">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Truck className="h-4 w-4" />}
                {loading ? "Starting checkout..." : "Continue to payment"}
              </Button>
              <p className="text-center text-[10px] leading-4 text-muted">Secure checkout through Stripe when configured. In demo mode, the order is marked paid immediately.</p>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
