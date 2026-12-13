"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { Badge, buttonClasses, Button } from "@/components/ui/primitives";
import { useCart } from "@/components/cart-provider";
import { useToast } from "@/components/ui/toast";
import type { Product } from "@/lib/db/schema";
import { formatCurrency, cn } from "@/lib/utils";

const categoryLabel: Record<string, string> = {
  APPAREL: "Apparel",
  ACCESSORIES: "Accessories",
  SIGNAGE: "Signage",
  CARDS: "Digital cards",
};

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { toast } = useToast();
  const [added, setAdded] = useState(false);

  function add() {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
        variant: product.variants?.[0],
      },
      1,
    );
    setAdded(true);
    toast({ title: "Added to cart", description: product.name, tone: "success" });
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="group overflow-hidden rounded-2xl border border-line bg-card shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link href={`/store/${product.slug}`} className="relative block aspect-square overflow-hidden bg-surface">
        {product.imageUrl ? (
          <Image src={product.imageUrl} alt={product.name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center"><ShoppingBag className="h-12 w-12 text-brand/30" /></div>
        )}
        <Badge tone="neutral" className="absolute left-3 top-3 bg-card/90 backdrop-blur">{categoryLabel[product.category]}</Badge>
      </Link>
      <div className="p-4">
        <Link href={`/store/${product.slug}`} className="font-display text-sm font-bold text-foreground hover:text-brand">{product.name}</Link>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{product.description}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-extrabold text-foreground">{formatCurrency(product.priceCents)}</p>
            {product.variants?.length ? <p className="text-[10px] text-muted">{product.variants.length} {product.variants.length === 1 ? "option" : "options"}</p> : null}
          </div>
          <Button type="button" size="sm" variant={added ? "success" : "primary"} onClick={add} className={cn("min-w-[86px]")}>
            {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {added ? "Added" : "Add"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function AddToCartPanel({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { toast } = useToast();
  const [variant, setVariant] = useState(product.variants?.[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function add() {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
        variant: variant || undefined,
      },
      quantity,
    );
    setAdded(true);
    toast({ title: "Added to cart", description: `${quantity} × ${product.name}`, tone: "success" });
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="space-y-4">
      {product.variants?.length ? (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Choose an option</p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setVariant(option)}
                className={cn(
                  "rounded-xl border px-4 py-2.5 text-sm font-semibold transition",
                  variant === option ? "border-brand bg-brand text-white" : "border-line bg-card text-muted hover:border-brand/30 hover:text-foreground",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex h-11 items-center rounded-xl border border-line bg-card">
          <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="h-full w-10 text-lg text-muted hover:text-foreground" aria-label="Decrease quantity">−</button>
          <span className="w-8 text-center text-sm font-bold text-foreground">{quantity}</span>
          <button type="button" onClick={() => setQuantity((value) => Math.min(20, value + 1))} className="h-full w-10 text-lg text-muted hover:text-foreground" aria-label="Increase quantity">+</button>
        </div>
        <Button type="button" size="lg" onClick={add} className="flex-1 sm:flex-none">
          {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
          {added ? "Added to cart" : "Add to cart"}
        </Button>
        <Link href="/store/cart" className={buttonClasses({ variant: "outline", size: "lg" })}>View cart</Link>
      </div>
      <p className="text-[11px] leading-5 text-muted">Ships from the Bay Area. Flat $7 shipping, free over $75. Digital cards and QR standees are made to order.</p>
    </div>
  );
}
