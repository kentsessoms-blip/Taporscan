import { MarketLookup } from "@/components/dashboard/market-lookup";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Eye, Target } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { competitors } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { CompetitorsManager, type CompetitorRow } from "@/components/dashboard/competitors-manager";
import { buttonClasses } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Competitor monitoring" };
export const dynamic = "force-dynamic";

export default async function CompetitorsPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/competitors");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) {
    return <PageHeader eyebrow="Competitor monitoring" title="Create a business listing first" description="Competitor intelligence is scoped to your business and local market." actions={<Link href="/dashboard/new" className={buttonClasses()}>Add a business <ArrowRight className="h-4 w-4" /></Link>} />;
  }
  const rows = await db.select().from(competitors).where(eq(competitors.businessId, business.id)).orderBy(desc(competitors.createdAt));
  const data: CompetitorRow[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    website: row.website,
    city: row.city,
    state: row.state,
    notes: row.notes,
    ratings: row.ratings ?? null,
    visibilityScore: row.visibilityScore,
    lastCheckedAt: row.lastCheckedAt?.toISOString() ?? null,
  }));
  const checked = rows.filter((row) => row.visibilityScore != null);
  const average = checked.length ? Math.round(checked.reduce((sum, row) => sum + (row.visibilityScore ?? 0), 0) / checked.length) : 0;
  const ahead = checked.filter((row) => business.tapScore > (row.visibilityScore ?? 0)).length;

  return (
    <div>
      <PageHeader
        eyebrow="Competitor monitoring"
        title="Competitors and public mentions"
        description="Add the businesses customers compare you with, capture their public visibility signals, and turn the gaps into your next move."
        actions={<Link href={`/dashboard/visibility?business=${business.id}`} className={buttonClasses({ variant: "outline", size: "sm" })}>Run your own scan</Link>}
      />
      <MarketLookup key={business.id} businessId={business.id} name={business.name} />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Competitors tracked" value={rows.length} hint={`${checked.length} have snapshots`} icon={<Target className="h-3.5 w-3.5" />} tone="brand" />
        <StatCard label="Their average score" value={average || "—"} hint="Out of 100 visibility points" icon={<Eye className="h-3.5 w-3.5" />} />
        <StatCard label="You are ahead" value={`${ahead}/${checked.length || 0}`} hint={`Your TapScore: ${business.tapScore}`} icon={<Target className="h-3.5 w-3.5" />} tone={ahead > checked.length / 2 ? "success" : "warning"} />
      </div>
      <CompetitorsManager businessId={business.id} competitors={data} />
    </div>
  );
}
