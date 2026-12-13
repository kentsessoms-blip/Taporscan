import type { Metadata } from "next";
import { Lightbulb, ShieldCheck, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader } from "@/components/dashboard/page-header";
import { AiPromoForm } from "@/components/dashboard/ai-promo-form";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "AI tools" };
export const dynamic = "force-dynamic";

export default async function DashboardAiToolsPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/ai-tools");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to use AI promotion tools.</p>;
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow="Growth" title="AI promotion tools" description={`Draft posts, replies, and SEO snippets for ${business.name}. Every output is a draft you edit before publishing.`} actions={<span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-[10px] font-bold text-brand"><Sparkles className="h-3 w-3" /> Included on every plan</span>} />
      <AiPromoForm businessId={business.id} />
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Card className="p-5"><Lightbulb className="h-4 w-4 text-warning" /><p className="mt-2 text-xs font-bold text-foreground">Specific beats clever</p><p className="mt-1 text-[11px] leading-5 text-muted">Mention the neighborhood, the job, and the outcome. Generic “quality service” copy gets ignored.</p></Card>
        <Card className="p-5"><ShieldCheck className="h-4 w-4 text-success" /><p className="mt-2 text-xs font-bold text-foreground">No invented claims</p><p className="mt-1 text-[11px] leading-5 text-muted">The generator is instructed not to invent licenses, awards, prices, or guarantees. You are responsible for what you publish.</p></Card>
        <Card className="p-5"><Sparkles className="h-4 w-4 text-brand" /><p className="mt-2 text-xs font-bold text-foreground">Keep a rhythm</p><p className="mt-1 text-[11px] leading-5 text-muted">One useful post a week and a reply to every review outperforms a burst of ten posts and silence.</p></Card>
      </div>
    </div>
  );
}
