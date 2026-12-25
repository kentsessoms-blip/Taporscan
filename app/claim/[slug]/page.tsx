import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getBusinessBySlug } from "@/lib/queries";
import { ClaimFlow } from "@/components/claim/claim-flow";
import { Card, buttonClasses } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Claim your business", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ClaimBusinessPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await requireUser(`/claim/${slug}`);
  const data = await getBusinessBySlug(slug);
  if (!data || data.business.status !== "ACTIVE" || data.city.status !== "ACTIVE") notFound();
  return (
    <div className="container max-w-3xl py-8 sm:py-12">
      <Link href={`/business/${slug}`} className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand"><ArrowRight className="h-3.5 w-3.5 rotate-180" /> Back to business profile</Link>
      {data.business.isDemo ? (
        <Card className="p-7"><ShieldCheck className="h-7 w-7 text-brand" /><h1 className="mt-3 font-display text-2xl font-extrabold text-foreground">Demonstration listings are not claimable</h1><p className="mt-2 text-sm leading-6 text-muted">This profile exists to demonstrate TapOrScan and cannot be assigned to an owner. Create a free profile for your own business, or connect a verified real listing through support.</p><Link href="/dashboard/new" className={buttonClasses({ className: "mt-5" })}>Create your free business <ArrowRight className="h-4 w-4" /></Link></Card>
      ) : <ClaimFlow businessId={data.business.id} businessName={data.business.name} />}
    </div>
  );
}
