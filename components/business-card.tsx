import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { CategoryIcon } from "@/components/logo";
import { StarRating, TapScoreRing } from "@/components/ratings";
import { Badge } from "@/components/ui/primitives";
import type { BusinessCardData } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function BusinessCard({
  data,
  priority = false,
  compact = false,
  className,
}: {
  data: BusinessCardData;
  priority?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const { business, category, city } = data;
  const rating = Number(business.ratingAvg);
  const cover = business.coverUrl || "/images/hero-home.webp";

  return (
    <Link
      href={`/business/${business.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand/20 hover:shadow-lift",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden bg-surface", compact ? "aspect-[16/9]" : "aspect-[4/3]")}>
        {cover ? (
          <Image
            src={cover}
            alt={`${business.name} in ${city.name}`}
            fill
            priority={priority}
            sizes={compact ? "(min-width: 1024px) 25vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-50 to-surface">
            <CategoryIcon name={category.icon} className="h-12 w-12 text-brand/60" />
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-wrap gap-1.5">
            {business.verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-card/95 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-success shadow-sm backdrop-blur">
                <ShieldCheck className="h-3 w-3" /> Verified
              </span>
            ) : null}
            {business.isDemo ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-warning/95 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm backdrop-blur">Demo listing</span>
            ) : null}
            {business.featured ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-warning/95 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-950 shadow-sm">
                <Sparkles className="h-3 w-3" /> Featured
              </span>
            ) : null}
          </div>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm backdrop-blur transition group-hover:bg-brand group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      <div className={cn("flex flex-1 flex-col", compact ? "p-4" : "p-5")}>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand">
          <CategoryIcon name={category.icon} className="h-3.5 w-3.5" />
          {category.name}
          <span className="text-muted/60">·</span>
          <span className="inline-flex items-center gap-0.5 text-muted">
            <MapPin className="h-3 w-3" /> {[city.name, city.stateCode, city.countryCode].filter(Boolean).join(", ")}
          </span>
        </div>
        <h3 className={cn("mt-1.5 font-display font-bold text-foreground", compact ? "text-base" : "text-lg")}>
          {business.name}
        </h3>
        {business.tagline ? (
          <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted">{business.tagline}</p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <div className="flex items-center gap-2">
              <StarRating rating={rating} showValue />
              <span className="text-xs text-muted">({business.reviewCount})</span>
            </div>
            {business.serviceArea ? (
              <p className="mt-1 line-clamp-1 text-[11px] text-muted">{business.serviceArea}</p>
            ) : null}
          </div>
          <TapScoreRing score={business.tapScore} size={compact ? 48 : 54} label="Tap" />
        </div>
      </div>
    </Link>
  );
}

export function BusinessListCard({ data }: { data: BusinessCardData }) {
  const { business, category, city } = data;
  const rating = Number(business.ratingAvg);
  return (
    <Link
      href={`/business/${business.slug}`}
      className="group grid gap-4 rounded-2xl border border-line bg-card p-3 shadow-card transition hover:border-brand/20 hover:shadow-lift sm:grid-cols-[180px_1fr] sm:p-4"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-surface sm:aspect-auto">
        {business.coverUrl ? (
          <Image
            src={business.coverUrl}
            alt={business.name}
            fill
            sizes="(min-width: 640px) 180px, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <CategoryIcon name={category.icon} className="h-10 w-10 text-brand/50" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col justify-center py-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-brand">{category.name}</span>
          {business.verified ? (
            <Badge tone="success">
              <ShieldCheck className="h-3 w-3" /> Verified
            </Badge>
          ) : null}
          {business.plan !== "FREE" ? <Badge tone="brand">{business.plan}</Badge> : null}
          {business.isDemo ? <Badge tone="warning">Demo listing</Badge> : null}
        </div>
        <h3 className="mt-1 font-display text-lg font-bold text-foreground">{business.name}</h3>
        <p className="mt-0.5 line-clamp-1 text-sm text-muted">{business.tagline}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {[business.address, city.name, city.stateCode, city.countryCode].filter(Boolean).join(", ")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <StarRating rating={rating} size="xs" showValue />
            <span>({business.reviewCount} reviews)</span>
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(business.services ?? []).slice(0, 3).map((service) => (
            <span key={service.name} className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-muted">
              {service.name}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
