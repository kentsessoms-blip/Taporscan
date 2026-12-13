import Link from "next/link";
import { ArrowLeftRight, ArrowRight } from "lucide-react";
import { buttonClasses, Card } from "@/components/ui/primitives";
import type { BusinessCardData } from "@/lib/queries";

export function ComparePicker({ rows }: { rows: BusinessCardData[] }) {
  if (rows.length < 2) return null;

  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand"><ArrowLeftRight className="h-4 w-4" /></span>
        <div>
          <h2 className="text-sm font-bold text-foreground">Compare businesses</h2>
          <p className="text-[10px] text-muted">Put two profiles side by side.</p>
        </div>
      </div>
      <form action="/compare" method="get" className="mt-4 space-y-2">
        <select name="a" aria-label="First business to compare" className="h-10 w-full rounded-lg border border-line bg-card px-2.5 text-xs text-foreground outline-none focus:border-brand/50">
          {rows.map(({ business }) => <option key={business.id} value={business.slug}>{business.name}</option>)}
        </select>
        <select name="b" aria-label="Second business to compare" defaultValue={rows[1]?.business.slug} className="h-10 w-full rounded-lg border border-line bg-card px-2.5 text-xs text-foreground outline-none focus:border-brand/50">
          {rows.map(({ business }) => <option key={business.id} value={business.slug}>{business.name}</option>)}
        </select>
        <button type="submit" className={buttonClasses({ size: "sm", className: "w-full" })}>
          Compare side by side <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>
      <Link href="/pricing" className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-brand hover:underline">
        Need more than two? Compare plans <ArrowRight className="h-3 w-3" />
      </Link>
    </Card>
  );
}
