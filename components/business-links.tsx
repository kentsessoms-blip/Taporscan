import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck,
  ExternalLink,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Music2,
  Phone,
  QrCode,
  ShoppingBag,
  Star,
  UtensilsCrossed,
  Youtube,
} from "lucide-react";
import type { Business, City, DigitalCard, DirectoryEntry, LinkEntry } from "@/lib/db/schema";
import { getPlatformBrand } from "@/lib/platform-brands";
import { PlatformMark } from "@/components/platform-mark";
import { cn } from "@/lib/utils";
import { cityAddressLabel, cityLocationLabel } from "@/lib/location";

type IconComponent = typeof Link2;

export type BusinessLinkItem = {
  label: string;
  href: string;
  description: string;
  icon: IconComponent;
  platform?: string;
  external?: boolean;
  badge?: string;
  group: "primary" | "reviews" | "social";
};

function safeUrl(value: string | null | undefined) {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function socialIcon(label: string): IconComponent {
  const normalized = label.toLowerCase();
  if (normalized.includes("menu")) return UtensilsCrossed;
  if (normalized.includes("order") || normalized.includes("shop") || normalized.includes("store")) return ShoppingBag;
  if (normalized.includes("book") || normalized.includes("reserv") || normalized.includes("appointment")) return CalendarCheck;
  if (normalized.includes("review")) return Star;
  if (normalized.includes("instagram")) return Instagram;
  if (normalized.includes("linkedin")) return Linkedin;
  if (normalized.includes("youtube")) return Youtube;
  if (normalized.includes("tiktok")) return Music2;
  if (normalized.includes("whatsapp") || normalized.includes("text") || normalized.includes("sms")) return MessageCircle;
  return Link2;
}

export function buildBusinessLinks({
  business,
  card,
  city,
}: {
  business: Pick<
    Business,
    | "name"
    | "slug"
    | "phone"
    | "email"
    | "website"
    | "bookingUrl"
    | "address"
    | "postalCode"
    | "serviceArea"
    | "socialLinks"
    | "directoryLinks"
  >;
  card?: Pick<DigitalCard, "slug" | "phone" | "email" | "website" | "socialLinks"> | null;
  city?: Pick<City, "name" | "state" | "stateCode" | "country" | "countryCode"> | null;
}) {
  const items: BusinessLinkItem[] = [];
  const seen = new Set<string>();
  const add = (item: BusinessLinkItem | null) => {
    if (!item || seen.has(item.href)) return;
    seen.add(item.href);
    items.push(item);
  };

  const phone = card?.phone ?? business.phone;
  const email = card?.email ?? business.email;
  const website = safeUrl(card?.website ?? business.website);
  const mapQuery = [business.address, city ? cityAddressLabel(city, business.postalCode) : business.postalCode].filter(Boolean).join(", ");

  add(
    phone
      ? {
          label: "Call",
          href: `tel:${phone.replace(/[^\d+]/g, "")}`,
          description: phone,
          icon: Phone,
          group: "primary",
        }
      : null,
  );
  add(
    email
      ? {
          label: "Message",
          href: `mailto:${email}`,
          description: email,
          icon: Mail,
          group: "primary",
        }
      : null,
  );
  add(
    mapQuery
      ? {
          label: "Directions",
          href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`,
          description: city ? cityAddressLabel(city, business.postalCode) : "Open in Google Maps",
          icon: MapPin,
          external: true,
          group: "primary",
        }
      : null,
  );
  add(
    website
      ? {
          label: "Website",
          href: website,
          description: "Visit the official site",
          icon: Globe,
          external: true,
          group: "primary",
        }
      : null,
  );
  add(
    business.bookingUrl
      ? {
          label: "Book online",
          href: safeUrl(business.bookingUrl) ?? business.bookingUrl,
          description: "Check availability and reserve",
          icon: CalendarCheck,
          external: true,
          group: "primary",
        }
      : null,
  );

  const socials: LinkEntry[] = [...(business.socialLinks ?? []), ...(card?.socialLinks ?? [])];
  const socialSeen = new Set<string>();
  const socialLabels = new Set<string>();
  for (const link of socials) {
    const href = safeUrl(link.url);
    const label = link.label.trim() || "Link";
    const labelKey = label.toLowerCase();
    if (!href || socialSeen.has(href) || socialLabels.has(labelKey)) continue;
    socialSeen.add(href);
    socialLabels.add(labelKey);
    const isAction = /menu|order online|shop now|online store|book now|book appointment|reserve|reservation|appointment|write a review|leave a review/i.test(label);
    add({
      label,
      href,
      description: link.handle?.trim() || (isAction ? "Open link" : "Follow along"),
      icon: socialIcon(label),
      external: true,
      group: isAction ? "primary" : "social",
    });
  }

  add({
    label: "Leave a review",
    href: `/business/${business.slug}#write-review`,
    description: "Share your experience",
    icon: MessageSquareText,
    group: "reviews",
  });

  const directorySeen = new Set<string>();
  for (const link of (business.directoryLinks ?? []) as DirectoryEntry[]) {
    const platformKey = link.platform.trim().toLowerCase();
    if (directorySeen.has(platformKey)) continue;
    const href = safeUrl(link.reviewUrl ?? link.url);
    if (!href) continue;
    directorySeen.add(platformKey);
    add({
      label: link.platform,
      href,
      description: link.rating
        ? `${link.rating.toFixed(1)} stars${link.reviewCount ? ` · ${link.reviewCount} reviews` : ""}`
        : "See reviews",
      icon: Star,
      platform: link.platform,
      external: true,
      badge: link.rating ? link.rating.toFixed(1) : undefined,
      group: "reviews",
    });
  }

  if (card?.slug) {
    add({
      label: "Digital card",
      href: `/card/${card.slug}`,
      description: "Share every link in one tap",
      icon: QrCode,
      group: "social",
    });
  }

  return items;
}

export function BusinessLinks({
  business,
  card,
  city,
  className,
  compact = false,
}: {
  business: Parameters<typeof buildBusinessLinks>[0]["business"];
  card?: Parameters<typeof buildBusinessLinks>[0]["card"];
  city?: Parameters<typeof buildBusinessLinks>[0]["city"];
  className?: string;
  compact?: boolean;
}) {
  const links = buildBusinessLinks({ business, card, city });
  const primary = links.filter((link) => link.group === "primary");
  const reviews = links.filter((link) => link.group === "reviews");
  const social = links.filter((link) => link.group === "social");
  const groups = [
    { title: "Contact, book & visit", items: primary },
    { title: "Reviews across the web", items: reviews },
    { title: "Follow & share", items: social },
  ].filter((group) => group.items.length > 0);

  return (
    <section className={cn("overflow-hidden rounded-2xl border border-line bg-card", className)}>
      <div className="border-b border-line bg-surface/60 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand">
            <Link2 className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-foreground">All your business links</h2>
            <p className="text-[11px] text-muted">One page for everything {business.name} does.</p>
          </div>
        </div>
      </div>

      <div className={cn("divide-y divide-line", compact ? "p-0" : "p-0")}>
        {groups.map((group) => (
          <div key={group.title} className="px-3 py-3">
            <p className="px-2 pb-2 text-[9px] font-bold uppercase tracking-[0.16em] text-muted">{group.title}</p>
            <div className={cn("grid gap-1.5", compact ? "grid-cols-1" : "sm:grid-cols-2")}>
              {group.items.map((link) => {
                const Icon = link.icon;
                const external = link.external ?? link.href.startsWith("http");
                const platformBrand = link.platform ? getPlatformBrand(link.platform) : null;
                const content = (
                  <>
                    {link.platform ? (
                      <PlatformMark platform={link.platform} size="md" />
                    ) : (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-muted transition group-hover:bg-brand-50 group-hover:text-brand">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <span style={platformBrand ? { color: platformBrand.color } : undefined}>{link.label}</span>
                        {link.badge ? (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-warning/10 px-1.5 py-0.5 text-[9px] font-bold text-warning">
                            <Star className="h-2.5 w-2.5 fill-warning" /> {link.badge}
                          </span>
                        ) : null}
                      </span>
                      <span className="block truncate text-[10px] text-muted">{link.description}</span>
                    </span>
                    {external ? <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:text-brand" /> : <ArrowUpRight className="h-3.5 w-3.5 shrink-0 rotate-45 text-muted transition group-hover:text-brand" />}
                  </>
                );
                const classes =
                  "group flex items-center gap-2.5 rounded-xl border border-transparent px-2 py-2 transition hover:border-line hover:bg-surface";
                return external ? (
                  <a key={`${group.title}-${link.label}-${link.href}`} href={link.href} target="_blank" rel="noreferrer" className={classes}>
                    {content}
                  </a>
                ) : (
                  <Link key={`${group.title}-${link.label}-${link.href}`} href={link.href} className={classes}>
                    {content}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {!compact ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 text-[10px] text-muted">
          <span className="inline-flex items-center gap-1"><ExternalLink className="h-3 w-3" /> Links open the owner&apos;s official pages.</span>
          <Link href="/pricing" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">
            Add your links <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      ) : null}
    </section>
  );
}
