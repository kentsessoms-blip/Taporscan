import type { Metadata } from "next";
import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getAdminUsers } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge, Card, Input } from "@/components/ui/primitives";
import { formatDate, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Users" };
export const dynamic = "force-dynamic";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const users = await getAdminUsers(params.q);
  return (
    <div>
      <PageHeader eyebrow="Access" title="Users" description="Owners, customers, and administrators. You cannot change your own role or suspend yourself." />
      <Card className="overflow-hidden">
        <form action="/admin/users" className="relative border-b border-line p-4">
          <Search className="pointer-events-none absolute left-7 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input name="q" defaultValue={params.q ?? ""} placeholder="Search by name or email" className="pl-9" />
        </form>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface text-[10px] uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-2.5">User</th><th className="px-3 py-2.5">Role</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5">Joined</th><th className="px-4 py-2.5">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-surface/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-[10px] font-bold text-muted">{initials(user.name)}</span>
                      <div><p className="font-bold text-foreground">{user.name} {user.id === admin.id ? <span className="text-[9px] font-semibold text-muted">(you)</span> : null}</p><p className="text-[10px] text-muted">{user.email}</p></div>
                    </div>
                  </td>
                  <td className="px-3 py-3"><Badge tone={user.role === "ADMIN" ? "brand" : "neutral"}>{user.role}</Badge></td>
                  <td className="px-3 py-3"><Badge tone={user.status === "ACTIVE" ? "success" : "danger"}>{user.status}</Badge></td>
                  <td className="px-3 py-3 text-[10px] text-muted">{formatDate(user.createdAt)}</td>
                  <td className="px-4 py-3">
                    {user.id === admin.id ? <span className="text-[10px] text-muted">Current account</span> : (
                      <div className="flex flex-wrap gap-1">
                        <AdminActionButton endpoint={`/api/admin/users/${user.id}`} body={{ role: user.role === "ADMIN" ? "USER" : "ADMIN" }} label={user.role === "ADMIN" ? "Make user" : "Make admin"} tone="outline" confirm={`Change role for ${user.email}?`} />
                        <AdminActionButton endpoint={`/api/admin/users/${user.id}`} body={{ status: user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" }} label={user.status === "ACTIVE" ? "Suspend" : "Activate"} tone={user.status === "ACTIVE" ? "danger" : "success"} />
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 ? <p className="p-8 text-center text-xs text-muted">No users match this search.</p> : null}
      </Card>
      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted"><ShieldCheck className="h-3 w-3" /> Role changes take effect on the user&apos;s next request. <Link href="/admin/settings" className="font-semibold text-brand">Audit settings</Link></p>
    </div>
  );
}
