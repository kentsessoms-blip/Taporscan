import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  rating,
  size = "sm",
  showValue = false,
  className,
}: {
  rating: number;
  size?: "xs" | "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
}) {
  const dimensions = { xs: "h-3 w-3", sm: "h-4 w-4", md: "h-5 w-5", lg: "h-6 w-6" }[size];
  const rounded = Math.round(rating);
  return (
    <span className={cn("inline-flex items-center gap-1", className)} aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <span className="inline-flex items-center gap-0.5 text-warning">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(dimensions, index < rounded ? "fill-current" : "fill-none opacity-35")}
            strokeWidth={1.8}
          />
        ))}
      </span>
      {showValue ? <span className="text-sm font-bold text-foreground">{rating.toFixed(1)}</span> : null}
    </span>
  );
}

export function TapScoreRing({
  score,
  size = 108,
  label = "TapScore",
  className,
}: {
  score: number;
  size?: number;
  label?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const stroke = Math.max(7, size * 0.075);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const color =
    clamped >= 85
      ? "rgb(var(--success))"
      : clamped >= 70
        ? "rgb(var(--brand))"
        : clamped >= 50
          ? "rgb(var(--warning))"
          : "rgb(var(--danger))";

  return (
    <div className={cn("relative inline-flex shrink-0 items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgb(var(--border))" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-extrabold tracking-tight text-foreground" style={{ fontSize: size * 0.25 }}>
          {clamped}
        </span>
        <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">{label}</span>
      </div>
    </div>
  );
}

export function RatingBar({
  label,
  count,
  total,
}: {
  label: string;
  count: number;
  total: number;
}) {
  const width = total ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-xs text-muted">
      <span className="w-8 shrink-0 tabular-nums">{label}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface">
        <div className="h-full rounded-full bg-warning" style={{ width: `${width}%` }} />
      </div>
      <span className="w-7 text-right tabular-nums">{count}</span>
    </div>
  );
}
