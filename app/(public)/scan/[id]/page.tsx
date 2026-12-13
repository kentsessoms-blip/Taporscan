import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ScanLine } from "lucide-react";
import { db } from "@/lib/db";
import { visibilityScans } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { VisibilityReport } from "@/components/visibility-report";
import { buttonClasses } from "@/components/ui/primitives";
import type { VisibilityScanReport } from "@/lib/visibility";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Business visibility report",
  description: "A saved Tap or Scan business visibility report covering website health, listing signals, and next actions.",
  robots: { index: false, follow: false },
};

export default async function SavedScanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [scan] = await db.select().from(visibilityScans).where(eq(visibilityScans.id, id)).limit(1);
  if (!scan || !scan.report) notFound();
  const report = scan.report as unknown as VisibilityScanReport;

  return (
    <section className="container py-8 lg:py-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/scan" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Run another scan
        </Link>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand">
          <ScanLine className="h-4 w-4" /> Saved visibility report
        </span>
      </div>
      <VisibilityReport report={report} />
      <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-brand/15 bg-brand-50 p-6 text-center sm:flex-row sm:text-left">
        <div>
          <h2 className="text-lg font-bold text-foreground">Ready to fix what this report found?</h2>
          <p className="mt-1 text-sm text-muted">Create a free profile, centralize your links, and turn reviews into your next customer.</p>
        </div>
        <Link href="/register" className={buttonClasses({ className: "shrink-0" })}>
          Create free profile <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
