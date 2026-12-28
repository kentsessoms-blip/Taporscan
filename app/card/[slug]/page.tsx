import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Download,
  Globe,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  QrCode,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { CardViewTracker } from "@/components/card-view-tracker";
import { BusinessLinks } from "@/components/business-links";
import { ReviewHub } from "@/components/review-hub";
import { CardExchangeForm } from "@/components/card-exchange-form";
import { ShareButton } from "@/components/trackers";
import { publicCardUrl } from "@/lib/card-contacts";
import { buttonClasses, Card } from "@/components/ui/primitives";
import { getDigitalCardBySlug } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { cn, getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getDigitalCardBySlug(slug);
  if (!data || data.business.status !== "ACTIVE") return { title: "Card not found", robots: { index: false, follow: false } };
  return buildMetadata({
    title: `${data.business.name} digital business card`,
    description: data.card.bio ?? `Connect with ${data.business.name} on TapOrScan.`,
    path: `/card/${slug}`,
    image: data.business.coverUrl,
  });
}

export default async function DigitalCardPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getDigitalCardBySlug(slug);
  if (!data || data.business.status !== "ACTIVE") notFound();
  const { card, business, category, city } = data;
  const cardUrl = publicCardUrl(getSiteUrl(), `/card/${card.slug}`);
  const qr = cardUrl ? await QRCode.toDataURL(cardUrl, {
    width: 800,
    margin: 4,
    errorCorrectionLevel: "M",
    color: { dark: "#0B1220", light: "#FFFFFF" },
  }) : null;
  const theme =
    card.theme === "green"
      ? "from-[#063e32] via-[#0a5c4a] to-[#0E9F6E]"
      : card.theme === "dark"
        ? "from-[#050912] via-[#0b1220] to-[#1e293b]"
        : "from-[#07152f] via-[#0b3b8f] to-[#0B5CFF]";

  return (
    <div className="min-h-screen bg-background">
      <CardViewTracker cardId={card.id} />
      <header className="border-b border-line bg-card/80 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <Link href={`/business/${business.slug}`} className={buttonClasses({ variant: "ghost", size: "sm" })}>
            <ArrowLeft className="h-3.5 w-3.5" /> Back to profile
          </Link>
        </div>
      </header>

      <main className="container py-8 lg:py-14">
        <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[1fr_300px]">
          <div>
            <div className={cn("relative overflow-hidden rounded-[28px] bg-gradient-to-br p-7 text-white shadow-lift sm:p-9", theme)}>
              <div className="absolute inset-0 opacity-15 grid-lines" />
              <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
              <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-xl font-extrabold backdrop-blur">
                    {business.name.split(" ").slice(0, 2).map((word) => word[0]).join("")}
                  </span>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/60 sm:text-[10px] sm:tracking-[0.18em]">Digital business card</p>
                    <p className="font-display text-base font-extrabold sm:text-xl">{business.name}</p>
                  </div>
                </div>
                {business.verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-1 text-[10px] font-bold backdrop-blur sm:px-2.5"><ShieldCheck className="h-3 w-3" /> <span className="hidden sm:inline">Verified</span></span>
                ) : null}
              </div>

              <div className="relative mt-10">
                <p className="text-sm text-white/65">{card.headline ?? category.name}</p>
                <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{business.name}</h1>
                <p className="mt-3 max-w-md text-sm leading-6 text-white/75">{card.bio ?? business.tagline}</p>
              </div>

              <div className="relative mt-8 flex flex-wrap gap-2">
                {card.phone || business.phone ? (
                  <a href={`tel:${(card.phone ?? business.phone ?? "").replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#07152f] transition hover:bg-white/90">
                    <Phone className="h-4 w-4" /> Call
                  </a>
                ) : null}
                <a href={`mailto:${card.email ?? business.email}`} className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/20">
                  <Mail className="h-4 w-4" /> Email
                </a>
                <Link href={`/business/${business.slug}#write-review`} className="inline-flex items-center gap-2 rounded-xl bg-warning px-4 py-2.5 text-xs font-bold text-[#07152f] transition hover:bg-warning/90">
                  <Star className="h-4 w-4 fill-current" /> Leave a review
                </Link>
                <Link href={`/business/${business.slug}`} className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/20">
                  <Building2 className="h-4 w-4" /> Profile
                </Link>
              </div>

              <div className="relative mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-4 text-[11px] text-white/60">
                <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {city.name}, {city.stateCode}</span>
                {card.website || business.website ? (
                  <a href={card.website ?? business.website ?? "#"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white"><Globe className="h-3 w-3" /> Website</a>
                ) : null}
                <Link href={`/business/${business.slug}#write-review`} className="inline-flex items-center gap-1 hover:text-white"><MessageSquareText className="h-3 w-3" /> Leave a review</Link>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Card className="p-4">
                <p className="text-xs font-bold text-foreground">Why this card works</p>
                <p className="mt-1 text-[11px] leading-5 text-muted">One link carries your contact details, social profiles, reviews, and directions. Update it once; the NFC card keeps working.</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-bold text-foreground">Save the contact</p>
                <p className="mt-1 text-[11px] leading-5 text-muted">Download a vCard for the address book, or share this page with a tap.</p>
                <a href={`/card/${card.slug}/vcard`} className={buttonClasses({ variant: "outline", size: "sm", className: "mt-2 w-full" })}><Download className="h-3.5 w-3.5" /> Download vCard</a>
              </Card>
            </div>

            <Card className="mt-4 p-5">
              <h2 className="text-base font-extrabold text-foreground">Exchange contact details</h2>
              <p className="mt-1 mb-4 text-xs leading-5 text-muted">You can keep this business's vCard without sharing anything in return. If you choose to connect, these details go only to its private contact inbox. Leaving a review is always separate.</p>
              <CardExchangeForm slug={card.slug} businessName={business.name} />
            </Card>
            <BusinessLinks business={business} card={card} city={city} className="mt-4" />
            <ReviewHub
              businessId={business.id}
              businessName={business.name}
              businessSlug={business.slug}
              platforms={business.directoryLinks ?? []}
              rating={Number(business.ratingAvg)}
              reviewCount={business.reviewCount}
              compact
              source="CARD"
            />
          </div>

          <aside className="space-y-4">
            <Card className="p-5 text-center">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand"><QrCode className="h-4 w-4" /></div>
              <p className="mt-2 text-sm font-bold text-foreground">Scan to share</p>
              <p className="mt-1 text-[11px] leading-4 text-muted">Point a phone camera at the code to open this card.</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {qr && cardUrl ? <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt="QR code for this digital business card" width={200} height={200} className="mx-auto mt-4 rounded-xl border border-line" />
                <p className="mt-3 break-all text-[10px] text-muted">{cardUrl.replace(/^https?:\/\//, "")}</p>
                <div className="mt-3 grid gap-2">
                  <a href={qr} download="taporscan-digital-card.png" className={buttonClasses({ variant: "outline", size: "sm" })}><Download className="h-3.5 w-3.5" /> Download QR</a>
                  <ShareButton title={business.name + " digital business card"} url={cardUrl} />
                </div>
              </> : <p className="mt-3 text-xs text-muted">Printable QR is unavailable until the public TapOrScan domain is configured.</p>}
            </Card>
            <Card className="p-5">
              <p className="text-xs font-bold text-foreground">Powered by TapOrScan</p>
              <p className="mt-1 text-[11px] leading-5 text-muted">Verified profiles, real reviews, and a digital card that stays current.</p>
              <Link href="/" className={buttonClasses({ variant: "outline", size: "sm", className: "mt-3 w-full" })}>Explore the directory <ArrowRight className="h-3.5 w-3.5" /></Link>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
