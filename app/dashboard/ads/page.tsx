import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getDashboardData } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { AdManager } from "@/components/dashboard/ad-manager";

export const metadata: Metadata = { title: "Advertising" };
export const dynamic = "force-dynamic";

export default async function DashboardAdsPage({ searchParams }: { searchParams: Promise<{ business?: string; launched?: string }> }) {
  const user = await requireUser("/dashboard/ads");
  const params = await searchParams;
  const { selected: business } = await getDashboardContext(user, params.business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to run ads.</p>;
  const data = await getDashboardData(business.id);
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow="Sponsored placement" title="Advertising" description="Reach people already searching your category and city. Every impression and click is logged, and every placement is labeled." />
      {params.launched ? <div className="mb-5 rounded-2xl border border-success/20 bg-success/5 p-4 text-xs font-semibold text-success">Campaign launched. Delivery starts immediately and runs for 30 days.</div> : null}
      <AdManager businessId={business.id} campaigns={data.campaigns} />
    </div>
  );
}
