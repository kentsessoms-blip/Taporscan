import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { Megaphone } from "lucide-react";
import { db } from "@/lib/db";
import { adCampaigns, businesses } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge, Card } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Advertising" };
export const dynamic = "force-dynamic";

export default async function AdminAdsPage() {
  await requireAdmin();
  const rows = await db.select({ campaign: adCampaigns, business: businesses }).from(adCampaigns).innerJoin(businesses, eq(adCampaigns.businessId, businesses.id)).orderBy(desc(adCampaigns.createdAt)).limit(100);
  const active = rows.filter((row) => row.campaign.status === "ACTIVE");
  const revenue = rows.filter((row) => row.campaign.status !== "DRAFT").reduce((sum, row) => sum + row.campaign.budgetCents, 0);
  return (
    <div>
      <PageHeader eyebrow="Revenue" title="Advertising" description="Sponsored campaigns across the directory. Pause a campaign for a policy issue; end it to stop delivery permanently." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Campaigns" value={rows.length} icon={<Megaphone className="h-3.5 w-3.5" />} />
        <StatCard label="Active" value={active.length} tone="success" />
        <StatCard label="Booked" value={formatCurrency(revenue)} tone="warning" />
        <StatCard label="Impressions" value={rows.reduce((sum, row) => sum + row.campaign.impressions, 0).toLocaleString()} tone="muted" />
      </div>
      <Card className="mt-5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[10px] uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-2.5">Campaign</th><th className="px-3 py-2.5">Business</th><th className="px-3 py-2.5">Budget</th><th className="px-3 py-2.5">Impr. / clicks</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5">Created</th><th className="px-4 py-2.5">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row.campaign.id} className="hover:bg-surface/50">
                  <td className="px-4 py-3"><p className="max-w-[220px] truncate font-bold text-foreground">{row.campaign.name}</p><p className="max-w-[220px] truncate text-[10px] text-muted">{row.campaign.headline}</p></td>
                  <td className="px-3 py-3 text-muted">{row.business.name}</td>
                  <td className="px-3 py-3 font-semibold text-foreground">{formatCurrency(row.campaign.budgetCents)}</td>
                  <td className="px-3 py-3 text-muted">{row.campaign.impressions} / {row.campaign.clicks}</td>
                  <td className="px-3 py-3"><Badge tone={row.campaign.status === "ACTIVE" ? "success" : row.campaign.status === "PAUSED" ? "warning" : row.campaign.status === "ENDED" ? "neutral" : "brand"}>{row.campaign.status}</Badge></td>
                  <td className="px-3 py-3 text-[10px] text-muted">{formatDate(row.campaign.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {row.campaign.status === "ACTIVE" ? <AdminActionButton endpoint={`/api/ads/${row.campaign.id}`} body={{ status: "PAUSED" }} label="Pause" tone="outline" /> : null}
                      {row.campaign.status === "PAUSED" ? <AdminActionButton endpoint={`/api/ads/${row.campaign.id}`} body={{ status: "ACTIVE" }} label="Resume" tone="success" /> : null}
                      {row.campaign.status !== "ENDED" && row.campaign.status !== "DRAFT" ? <AdminActionButton endpoint={`/api/ads/${row.campaign.id}`} body={{ status: "ENDED" }} label="End" tone="danger" confirm="End this campaign permanently?" /> : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 ? <p className="p-8 text-center text-xs text-muted">No campaigns yet.</p> : null}
      </Card>
    </div>
  );
}
