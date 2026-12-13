import Image from "next/image";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { getActiveAd } from "@/lib/queries";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export async function AdSlot({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const ad = await getActiveAd();
  if (!ad) return null;
  const { campaign, business, category } = ad;
  return (
    <aside className={`relative overflow-hidden rounded-2xl border border-line bg-card shadow-card ${className}`}>
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Sponsored</span>
        <Badge tone="brand">{category.name}</Badge>
      </div>
      <div className={cn("grid gap-0", compact ? "grid-cols-1" : "sm:grid-cols-[180px_1fr]")}>
        <div className={cn("relative aspect-[16/9] bg-surface", !compact && "sm:aspect-auto")}>
          {campaign.imageUrl ? (
            <Image src={campaign.imageUrl} alt={campaign.headline} fill sizes={compact ? "(min-width: 1024px) 260px, 100vw" : "180px"} className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-50 to-surface">
              <BadgeCheck className="h-10 w-10 text-brand/50" />
            </div>
          )}
        </div>
        <div className="p-4">
          <p className="text-sm font-bold text-foreground">{campaign.headline}</p>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{campaign.body}</p>
          <a
            href={`/api/ads/click?id=${campaign.id}`}
            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
          >
            Visit {business.name} <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/api/ads/impression?id=${campaign.id}`}
        alt=""
        width={1}
        height={1}
        className="absolute h-px w-px opacity-0"
      />
    </aside>
  );
}
