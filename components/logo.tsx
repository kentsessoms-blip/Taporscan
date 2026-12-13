import Link from "next/link";
import {
  Activity,
  Bike,
  Building2,
  Car,
  Coffee,
  Flower2,
  Home,
  Scissors,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Sun,
  Utensils,
  Wind,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[11px] bg-brand text-white shadow-sm",
        className,
      )}
      aria-hidden
    >
      <span className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/10" />
      <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none">
        <path
          d="M6.2 12a5.8 5.8 0 0 1 11.6 0"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M9.1 12a2.9 2.9 0 0 1 5.8 0"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity=".9"
        />
        <circle cx="12" cy="16.4" r="1.35" fill="currentColor" />
        <path
          d="M4.1 7.2a8.8 8.8 0 0 1 15.8 0"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity=".55"
        />
      </svg>
    </span>
  );
}

export function Logo({
  href = "/",
  compact = false,
  className,
}: {
  href?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="Tap or Scan home">
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105" />
      {!compact ? (
        <span className="font-display text-[19px] font-extrabold tracking-[-0.035em] text-foreground">
          Tap or Scan
        </span>
      ) : null}
    </Link>
  );
}

const iconMap: Record<string, LucideIcon> = {
  Activity,
  Bike,
  Building2,
  Car,
  Coffee,
  Flower2,
  Home,
  Scissors,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Sun,
  Utensils,
  Wind,
  Wrench,
};

export function CategoryIcon({
  name,
  className,
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = iconMap[name ?? "Building2"] ?? Building2;
  return <Icon className={cn("h-5 w-5", className)} />;
}
