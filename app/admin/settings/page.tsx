import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, users } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getSettingsMap } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { SettingsForm } from "@/components/admin/settings-form";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const [settings, logs] = await Promise.all([
    getSettingsMap(),
    db.select({ log: auditLogs, user: users }).from(auditLogs).leftJoin(users, eq(auditLogs.userId, users.id)).orderBy(desc(auditLogs.createdAt)).limit(40),
  ]);
  return (
    <div>
      <PageHeader eyebrow="Configuration" title="Settings" description="Platform defaults stored in the database. Environment secrets such as Stripe and OpenAI keys stay in the deployment environment, never in this table." />
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <SettingsForm values={settings} />
        <Card className="overflow-hidden">
          <div className="border-b border-line p-5"><h2 className="font-display text-base font-extrabold text-foreground">Recent audit log</h2><p className="text-[11px] text-muted">Every moderation and billing action is recorded.</p></div>
          <div className="max-h-[640px] divide-y divide-line overflow-y-auto">
            {logs.map((row) => (
              <div key={row.log.id} className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={row.log.action.includes("reject") || row.log.action.includes("suspend") ? "danger" : row.log.action.includes("approve") || row.log.action.includes("publish") ? "success" : "neutral"}>{row.log.action}</Badge>
                  <span className="text-[9px] text-muted">{formatDate(row.log.createdAt, "MMM d, HH:mm")}</span>
                </div>
                <p className="mt-1 text-[10px] text-muted">{row.user?.email ?? "System"} · {row.log.entity}{row.log.entityId ? ` · ${row.log.entityId.slice(0, 8)}` : ""}</p>
              </div>
            ))}
            {logs.length === 0 ? <p className="p-6 text-center text-xs text-muted">No audit entries yet.</p> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
