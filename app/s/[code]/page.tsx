import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowRight, ScanLine } from "lucide-react";
import { db } from "@/lib/db";
import { digitalCards, scanEvents, scanTags } from "@/lib/db/schema";
import { getScanTagByCode } from "@/lib/queries";
import { buttonClasses } from "@/components/ui/primitives";
import { buildMetadata } from "@/lib/seo";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Scan tag",
  description: "Open a TapOrScan business profile.",
  path: "/s",
  noIndex: true,
});

export default async function ScanTagPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const data = await getScanTagByCode(code);
  if (!data || data.business.status !== "ACTIVE") {
    return (
      <div className="container flex min-h-[70vh] items-center justify-center py-16">
        <div className="max-w-md text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/10 text-warning"><AlertTriangle className="h-7 w-7" /></span>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">This tag is not active</h1>
          <p className="mt-2 text-sm leading-6 text-muted">The code may have been retired, or the tag was never activated. Search the directory instead.</p>
          <Link href="/search" className={buttonClasses({ className: "mt-5" })}>Search businesses <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    );
  }
  const { tag, business } = data;
  if (!tag.active) {
    return (
      <div className="container flex min-h-[70vh] items-center justify-center py-16">
        <div className="max-w-md text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/10 text-warning"><ScanLine className="h-7 w-7" /></span>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">Tag paused</h1>
          <p className="mt-2 text-sm leading-6 text-muted">This tag is temporarily paused by the business. You can still open the profile directly.</p>
          <Link href={`/business/${business.slug}`} className={buttonClasses({ className: "mt-5" })}>Open {business.name} <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    );
  }

  await db.insert(scanEvents).values({ tagId: tag.id, businessId: business.id });
  await db.update(scanTags).set({ scans: sql`${scanTags.scans} + 1` }).where(eq(scanTags.id, tag.id));

  if (tag.destination === "CARD") {
    // Card slugs can differ from business slugs; use the exact tag owner to resolve the card.
    const [card] = await db.select({ slug: digitalCards.slug }).from(digitalCards).where(eq(digitalCards.businessId, business.id)).limit(1);
    redirect(card ? `/card/${card.slug}` : `/business/${business.slug}?source=qr`);
  }
  if (tag.destination === "REVIEW") {
    redirect(`/business/${business.slug}?source=qr#write-review`);
  }
  redirect(`/business/${business.slug}?source=qr`);
}
