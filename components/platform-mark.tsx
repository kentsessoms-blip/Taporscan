import { cn } from "@/lib/utils";
import { getPlatformBrand } from "@/lib/platform-brands";

const sizes = {
  xs: "h-6 w-6 rounded-md text-[8px]",
  sm: "h-7 w-7 rounded-lg text-[9px]",
  md: "h-8 w-8 rounded-lg text-[10px]",
  lg: "h-10 w-10 rounded-xl text-xs",
};

export function PlatformMark({
  platform,
  size = "md",
  surface = "tint",
  className,
}: {
  platform: string;
  size?: keyof typeof sizes;
  surface?: "tint" | "white";
  className?: string;
}) {
  const brand = getPlatformBrand(platform);
  const gradientBackground = Boolean(brand.gradient && !brand.gradientText);
  const whiteSurface = surface === "white";
  const yellowPagesTile = whiteSurface && brand.key === "yellowpages";
  const gradientText = Boolean(brand.gradientText && !whiteSurface);
  return (
    <span
      title={platform}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden border font-display font-extrabold leading-none shadow-[0_1px_1px_rgba(15,23,42,0.04)]",
        sizes[size],
        className,
      )}
      style={{
        backgroundColor: gradientBackground ? undefined : whiteSurface ? (yellowPagesTile ? brand.color : "#FFFFFF") : brand.tint,
        backgroundImage: gradientBackground ? brand.gradient : undefined,
        borderColor: brand.border,
        color: yellowPagesTile ? "#111111" : brand.color,
      }}
      aria-hidden
    >
      <span
        style={
          gradientText
            ? {
                backgroundImage: brand.gradient,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }
            : undefined
        }
      >
        {brand.mark}
      </span>
    </span>
  );
}

export function PlatformDot({ platform, className }: { platform: string; className?: string }) {
  const brand = getPlatformBrand(platform);
  return (
    <span
      className={cn("inline-block h-1.5 w-1.5 shrink-0 rounded-full", className)}
      style={{ backgroundColor: brand.color }}
      aria-hidden
    />
  );
}
