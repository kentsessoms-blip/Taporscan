import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, QrCode, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { buttonClasses, Badge, Card, EmptyState, SectionHeading } from "@/components/ui/primitives";
import { getProducts } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Tap or Scan store",
  description:
    "Shop Tap or Scan tees, hoodies, caps, totes, enamel mugs, NFC digital business cards, and QR review standees for your local business.",
  path: "/store",
});

const categories = [
  { key: "", label: "All products" },
  { key: "APPAREL", label: "Apparel" },
  { key: "ACCESSORIES", label: "Accessories" },
  { key: "CARDS", label: "Digital cards" },
  { key: "SIGNAGE", label: "Signage" },
];

export default async function StorePage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const params = await searchParams;
  const active = params.category?.toUpperCase() ?? "";
  const all = await getProducts();
  const products = active ? all.filter((product) => product.category === active) : all;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 radial-brand" />
        <div className="container relative py-12 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.75fr]">
            <div>
              <Badge tone="brand" className="normal-case tracking-normal"><ShoppingBag className="h-3.5 w-3.5" /> The Tap or Scan store</Badge>
              <h1 className="mt-4 text-balance font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                Make trust something people can hold.
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted">
                Branded apparel for the team, NFC cards for the pocket, and QR standees for the counter. Every product is designed to point back to your Tap or Scan profile.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/store/cart" className={buttonClasses()}><ShoppingBag className="h-4 w-4" /> View cart</Link>
                <Link href="/dashboard/card" className={buttonClasses({ variant: "outline" })}>Create a digital card</Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: QrCode, title: "Scan-ready", body: "QR and NFC products link to your profile." },
                { icon: Truck, title: "Made to order", body: "Ships from the Bay Area in 5–8 business days." },
                { icon: Sparkles, title: "Built-in branding", body: "Your mark plus the Tap or Scan signal." },
                { icon: ShoppingBag, title: "Team ready", body: "Sizes and quantities for small crews." },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-line bg-card p-4 shadow-card">
                  <item.icon className="h-5 w-5 text-brand" />
                  <p className="mt-3 text-xs font-bold text-foreground">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-4 text-muted">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container py-10 lg:py-14">
        <SectionHeading
          eyebrow="Shop"
          title="Useful things with your profile built in."
          description="Merch is fulfilled by the app's order system. Connect Stripe for live payments, or use the mock checkout for a local demo."
          action={
            <div className="flex flex-wrap gap-1.5">
              {categories.map((category) => (
                <Link
                  key={category.key || "all"}
                  href={category.key ? `/store?category=${category.key}` : "/store"}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                    active === category.key ? "bg-brand text-white" : "border border-line bg-card text-muted hover:text-foreground",
                  )}
                >
                  {category.label}
                </Link>
              ))}
            </div>
          }
        />
        {products.length ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title="No products in this category"
              description="Try another category or browse the full store."
              action={<Link href="/store" className={buttonClasses()}>All products</Link>}
            />
          </div>
        )}

        <Card className="mt-8 grid gap-6 p-6 sm:grid-cols-[1.2fr_0.8fr] sm:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">For teams</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground">Need a kit for the whole crew?</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">Combine NFC cards, counter standees, and branded apparel. The Business plan includes a custom QR and NFC kit and priority verification review.</p>
            <Link href="/pricing" className={buttonClasses({ variant: "outline", className: "mt-4" })}>See the Business plan <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="rounded-2xl bg-surface p-5">
            <p className="text-xs font-bold text-foreground">Shipping note</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">Flat $7 shipping, free over $75. Digital card activation is included with every NFC card. QR standees include one printed insert; replacement inserts are available on request.</p>
          </div>
        </Card>
      </section>
    </div>
  );
}
