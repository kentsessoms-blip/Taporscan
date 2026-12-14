import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Megaphone, Tag } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { coupons } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { CouponsManager, type CouponRow } from "@/components/dashboard/coupons-manager";
import { buttonClasses } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Promotions" };
export const dynamic = "force-dynamic";

export default async function PromotionsPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/promotions");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) {
    return <PageHeader eyebrow="Promotions" title="Create a business listing first" description="Coupons and promotions belong to a business profile." actions={<Link href="/dashboard/new" className={buttonClasses()}>Add a business <ArrowRight className="h-4 w-4" /></Link>} />;
  }
  const rows = await db.select().from(coupons).where(eq(coupons.businessId, business.id)).orderBy(desc(coupons.createdAt));
  const data: CouponRow[] = rows.map((row) => ({
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description,
    discountType: row.discountType,
    discountValue: row.discountValue,
    terms: row.terms,
    active: row.active,
    redemptions: row.redemptions,
    maxRedemptions: row.maxRedemptions,
    endsAt: row.endsAt?.toISOString() ?? null,
  }));
  const active = rows.filter((row) => row.active).length;
  const redemptions = rows.reduce((sum, row) => sum + row.redemptions, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Promotions"
        title="Give neighbors a reason to choose you today."
        description="Publish a tracked offer, put the code on your profile and digital card, and see which promotions customers actually use."
        actions={<Link href={`/dashboard/ads?business=${business.id}`} className={buttonClasses({ variant: "outline", size: "sm" })}><Megaphone className="h-3.5 w-3.5" /> Paid campaigns</Link>}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Active offers" value={active} hint={`${rows.length} total`} icon={<Tag className="h-3.5 w-3.5" />} tone="brand" />
        <StatCard label="Redemptions" value={redemptions} hint="Manually reconciled" icon={<Tag className="h-3.5 w-3.5" />} />
        <StatCard label="Public visibility" value={active ? "Live" : "No offers"} hint="Shown on profile and card" icon={<Megaphone className="h-3.5 w-3.5" />} tone={active ? "success" : "muted"} />
      </div>
      <CouponsManager businessId={business.id} coupons={data} />
    </div>
  );
}
