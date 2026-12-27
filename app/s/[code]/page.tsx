import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowRight, ScanLine } from "lucide-react";
import { db } from "@/lib/db";
import { scanEvents, scanTags } from "@/lib/db/schema";
import { getDigitalCardBySlug, getScanTagByCode } from "@/lib/queries";
import { buttonClasses } from "@/components/ui/primitives";
import { buildMetadata } from "@/lib/seo";
import { eq, sql } from "drizzle-orm";
import { resolveDeviceState } from "@/lib/tap-credentials";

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
  if (!data) {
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
  const { tag, business, activationState } = data;
  const deviceState = resolveDeviceState(tag.active, activationState);
  if (deviceState === "pending" || deviceState === "lost") {
    return (
      <div className="container flex min-h-[70vh] items-center justify-center py-16">
        <div className="max-w-md text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/10 text-warning"><ScanLine className="h-7 w-7" /></span>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">{deviceState === "pending" ? "Tag awaiting activation" : "Tag retired"}</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{deviceState === "pending" ? "If this is your tag, sign in to your business dashboard and activate it using the separate private activation code. Do not share that code." : "This tag is no longer valid."}</p>
          {deviceState === "pending" ? <Link href="/dashboard/tags" className={buttonClasses({ className: "mt-5" })}>Manage my tags <ArrowRight className="h-4 w-4" /></Link> : null}
        </div>
      </div>
    );
  }
  if (deviceState === "paused") {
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
    const card = await getDigitalCardBySlug(business.slug);
    redirect(card ? `/card/${card.card.slug}` : `/business/${business.slug}?source=qr`);
  }
  if (tag.destination === "REVIEW") {
    redirect(`/business/${business.slug}?source=qr#write-review`);
  }
  redirect(`/business/${business.slug}?source=qr`);
}
