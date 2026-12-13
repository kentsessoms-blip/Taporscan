import type { Metadata } from "next";
import Link from "next/link";
import { ScanLine } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getDashboardData } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { TagManager } from "@/components/dashboard/tag-manager";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = { title: "QR & NFC tags" };
export const dynamic = "force-dynamic";

export default async function DashboardTagsPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/tags");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to create tags.</p>;
  const data = await getDashboardData(business.id);
  const base = absoluteUrl("/")?.replace(/\/$/, "") ?? "http://localhost:3000";
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Tap or scan"
        title="QR & NFC tags"
        description="Create a tag for the counter, the van, a receipt, or a conference badge. Every scan is counted and every destination can change without reprinting."
        actions={<Link href="/store" className="inline-flex items-center gap-1 text-xs font-bold text-brand"><ScanLine className="h-3.5 w-3.5" /> Order printed tags</Link>}
      />
      <TagManager businessId={business.id} tags={data.tags} baseUrl={base} />
    </div>
  );
}
