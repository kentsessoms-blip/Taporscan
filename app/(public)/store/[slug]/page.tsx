import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, ChevronRight, Package, ShieldCheck, Truck } from "lucide-react";
import { ProductCard, AddToCartPanel } from "@/components/product-card";
import { Badge, buttonClasses, Card } from "@/components/ui/primitives";
import { getProductBySlug, getProducts } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

const categoryLabel: Record<string, string> = {
  APPAREL: "Apparel",
  ACCESSORIES: "Accessories",
  SIGNAGE: "Signage",
  CARDS: "Digital cards",
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found", robots: { index: false, follow: false } };
  return buildMetadata({
    title: product.name,
    description: product.description ?? `Shop ${product.name} from the Tap or Scan store.`,
    path: `/store/${product.slug}`,
    image: product.imageUrl,
  });
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const all = await getProducts();
  const related = all.filter((item) => item.id !== product.id).slice(0, 4);

  return (
    <div className="container py-8 lg:py-12">
      <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/store" className="hover:text-foreground">Store</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
          <div className="relative aspect-square">
            {product.imageUrl ? (
              <Image src={product.imageUrl} alt={product.name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center"><Package className="h-20 w-20 text-brand/30" /></div>
            )}
          </div>
        </div>

        <div>
          <Badge tone="brand">{categoryLabel[product.category]}</Badge>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{product.name}</h1>
          <p className="mt-2 text-2xl font-extrabold text-foreground">{formatCurrency(product.priceCents)}</p>
          <p className="mt-4 text-sm leading-7 text-muted">{product.description}</p>

          <div className="mt-6">
            <AddToCartPanel product={product} />
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {[
              { icon: Truck, title: "Ships in 5–8 days", body: "Flat $7 shipping, free over $75." },
              { icon: ShieldCheck, title: "Quality guarantee", body: "Defective items replaced within 30 days." },
              { icon: Package, title: "Made to order", body: "Small-batch fulfillment from the Bay Area." },
              { icon: Check, title: "Profile-ready", body: "QR and NFC products include setup help." },
            ].map((item) => (
              <div key={item.title} className="flex gap-2.5 rounded-xl border border-line bg-card p-3">
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <div>
                  <p className="text-xs font-bold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-[10px] leading-4 text-muted">{item.body}</p>
                </div>
              </div>
            ))}
          </div>

          <Card className="mt-5 p-4">
            <p className="text-xs font-bold text-foreground">How NFC cards work</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">Tap the card on a compatible phone to open your Tap or Scan digital card. You can change the destination later from the dashboard without reprinting the card.</p>
            <Link href="/dashboard/card" className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">Create your digital card <ArrowRight className="h-3 w-3" /></Link>
          </Card>
        </div>
      </div>

      {related.length ? (
        <section className="mt-14">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">You may also like</p>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground">Complete the kit</h2>
            </div>
            <Link href="/store" className={buttonClasses({ variant: "outline", size: "sm" })}>All products <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
