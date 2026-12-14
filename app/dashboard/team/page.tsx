import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Users } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businessMembers, users } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader, StatCard } from "@/components/dashboard/page-header";
import { TeamManager, type TeamMemberRow } from "@/components/dashboard/team-manager";
import { buttonClasses } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Team and permissions" };
export const dynamic = "force-dynamic";

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/team");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) {
    return <PageHeader eyebrow="Team" title="Create a business listing first" description="Team permissions are scoped to a business." actions={<Link href="/dashboard/new" className={buttonClasses()}>Add a business <ArrowRight className="h-4 w-4" /></Link>} />;
  }
  const rows = await db
    .select({
      id: businessMembers.id,
      userId: businessMembers.userId,
      name: users.name,
      email: users.email,
      role: businessMembers.role,
      isDemo: users.isDemo,
      createdAt: businessMembers.createdAt,
    })
    .from(businessMembers)
    .innerJoin(users, eq(users.id, businessMembers.userId))
    .where(eq(businessMembers.businessId, business.id))
    .orderBy(desc(businessMembers.role), users.name);
  const data: TeamMemberRow[] = rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
  const owners = rows.filter((row) => row.role === "OWNER").length;

  return (
    <div>
      <PageHeader
        eyebrow="Team and permissions"
        title="Give the right people the right access."
        description="Business access is explicit: owners manage the business and team, staff handle daily reviews and leads. Nobody sees another business's private data."
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Team members" value={rows.length} hint="With access to this business" icon={<Users className="h-3.5 w-3.5" />} />
        <StatCard label="Owners" value={owners} hint="Can manage billing and access" icon={<ShieldCheck className="h-3.5 w-3.5" />} tone="brand" />
        <StatCard label="Your role" value={rows.find((row) => row.userId === user.id)?.role ?? (user.role === "ADMIN" ? "Admin" : "—")} hint="On this business" icon={<ShieldCheck className="h-3.5 w-3.5" />} tone="success" />
      </div>
      <TeamManager businessId={business.id} members={data} currentUserId={user.id} />
    </div>
  );
}
