import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getAdminBusinesses } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge, buttonClasses, Card, Input } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Businesses" };
export const dynamic = "force-dynamic";

export default async function AdminBusinessesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const rows = await getAdminBusinesses(params.q);
  const filtered = params.status ? rows.filter((row) => row.business.status === params.status) : rows;
  return (
    <div>
      <PageHeader eyebrow="Directory" title="Businesses" description="Approve new listings, suspend policy violations, and feature strong profiles. Every action is written to the audit log." />
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <form className="relative flex-1" action="/admin/businesses">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input name="q" defaultValue={params.q ?? ""} placeholder="Search by name or slug" className="pl-9" />
          </form>
          <div className="flex gap-1.5">
            {["", "ACTIVE", "PENDING", "DRAFT", "SUSPENDED"].map((status) => (
              <Link key={status || "all"} href={`/admin/businesses?${new URLSearchParams({ ...(params.q ? { q: params.q } : {}), ...(status ? { status } : {}) }).toString()}`} className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${params.status === status || (!params.status && !status) ? "border-foreground bg-foreground text-background" : "border-line text-muted hover:text-foreground"}`}>{status || "All"}</Link>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[10px] uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-2.5">Business</th><th className="px-3 py-2.5">Category</th><th className="px-3 py-2.5">City</th><th className="px-3 py-2.5">Score</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5">Created</th><th className="px-4 py-2.5">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((row) => (
                <tr key={row.business.id} className="align-top hover:bg-surface/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="min-w-0"><p className="max-w-[220px] truncate font-bold text-foreground">{row.business.name}</p><p className="text-[10px] text-muted">/{row.business.slug}</p></div>
                      <Link href={`/business/${row.business.slug}`} target="_blank" className="text-muted hover:text-brand" aria-label="View profile"><ExternalLink className="h-3 w-3" /></Link>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-muted">{row.category.name}</td>
                  <td className="px-3 py-3 text-muted">{row.city.name}</td>
                  <td className="px-3 py-3 font-bold text-foreground">{row.business.tapScore}</td>
                  <td className="px-3 py-3"><Badge tone={row.business.status === "ACTIVE" ? "success" : row.business.status === "SUSPENDED" ? "danger" : "warning"}>{row.business.status}</Badge></td>
                  <td className="px-3 py-3 text-[10px] text-muted">{formatDate(row.business.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {row.business.status !== "ACTIVE" ? <AdminActionButton endpoint={`/api/admin/businesses/${row.business.id}`} body={{ status: "ACTIVE" }} label="Approve" tone="success" /> : <AdminActionButton endpoint={`/api/admin/businesses/${row.business.id}`} body={{ status: "SUSPENDED" }} label="Suspend" tone="danger" confirm={`Suspend ${row.business.name}? The public profile will be hidden.`} />}
                      <AdminActionButton endpoint={`/api/admin/businesses/${row.business.id}`} body={{ featured: !row.business.featured }} label={row.business.featured ? "Unfeature" : "Feature"} tone="outline" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 ? <p className="p-8 text-center text-xs text-muted">No businesses match this filter.</p> : null}
      </Card>
    </div>
  );
}
