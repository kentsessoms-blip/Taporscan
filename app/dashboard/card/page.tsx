import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { Download, ExternalLink, QrCode } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getDashboardData } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { CardEditor } from "@/components/dashboard/card-editor";
import { Card, buttonClasses } from "@/components/ui/primitives";
import { CopyButton } from "@/components/trackers";
import { publicCardUrl, signatureText } from "@/lib/card-contacts";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = { title: "Digital card" };
export const dynamic = "force-dynamic";

export default async function DashboardCardPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/card");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to create a digital card.</p>;
  const data = await getDashboardData(business.id);
  const cardUrl = data.card && business.status === "ACTIVE" ? publicCardUrl(getSiteUrl(), `/card/${data.card.slug}`) : null;
  const qr = cardUrl ? await QRCode.toDataURL(cardUrl, { width: 800, margin: 4, errorCorrectionLevel: "M", color: { dark: "#0B1220", light: "#FFFFFF" } }) : null;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow="Share" title="Digital card" description="A mobile-first card with your contact details, social profiles, and a link back to your reviews. Update it once; every shared link and NFC tag stays current." actions={data.card ? <Link href={`/card/${data.card.slug}`} target="_blank" className="inline-flex items-center gap-1 text-xs font-bold text-brand"><ExternalLink className="h-3.5 w-3.5" /> View live</Link> : undefined} />
      <CardEditor
        businessId={business.id}
        businessName={business.name}
        card={data.card}
        defaults={{ phone: business.phone ?? "", email: business.email ?? "", website: business.website ?? "", socialLinks: business.socialLinks ?? [] }}
      />
      {data.card && qr ? (
        <Card className="mt-5 flex flex-col items-center gap-5 p-5 sm:flex-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Digital card QR code" width={120} height={120} className="rounded-xl border border-line" />
          <div className="flex-1 text-center sm:text-left">
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground"><QrCode className="h-4 w-4 text-brand" /> Print or share the QR</p>
            <p className="mt-1 text-xs leading-5 text-muted">Download this direct card QR for print or sharing. NFC tags are separate devices with their own activation and tracking.</p>
            <p className="mt-2 break-all rounded-lg bg-surface px-2 py-1 text-[10px] text-muted">{cardUrl}</p>
          </div>
          <div className="flex flex-col gap-2">
            <a href={qr} download="taporscan-digital-card.png" className={buttonClasses({ size: "sm" })}><Download className="h-3.5 w-3.5" /> Download QR</a>
            {cardUrl ? <CopyButton value={cardUrl} label="Copy card link" /> : null}
            <Link href={`/dashboard/tags?business=${business.id}`} className={buttonClasses({ variant: "outline", size: "sm" })}>Create an NFC tag</Link>
          </div>
        </Card>
      ) : data.card ? <Card className="mt-5 p-4 text-xs text-muted">Printable QR is unavailable until this business is active and the public TapOrScan domain is configured.</Card> : null}
      {data.card && cardUrl ? (
        <Card className="mt-5 p-5">
          <h2 className="text-sm font-bold">Email signature</h2>
          <p className="mt-1 text-xs text-muted">Copy a plain-text signature with your public contact card. Paste it into your own email settings.</p>
          <pre className="mt-3 break-words whitespace-pre-wrap rounded-lg bg-surface p-3 text-xs">{signatureText(business.name, data.card.headline, data.card.phone ?? business.phone, data.card.email ?? business.email, cardUrl)}</pre>
          <div className="mt-2"><CopyButton value={signatureText(business.name, data.card.headline, data.card.phone ?? business.phone, data.card.email ?? business.email, cardUrl)} label="Copy signature" /></div>
        </Card>
      ) : null}
      <Card className="mt-5 p-4">
        <p className="text-xs font-bold">Contacts collected from your card</p>
        <p className="mt-1 text-xs text-muted">When a visitor explicitly shares their details, find them in Contacts &amp; leads. This is separate from reviews.</p>
        <Link href={`/dashboard/leads?business=${business.id}`} className={buttonClasses({ variant: "outline", size: "sm", className: "mt-3" })}>Open contacts</Link>
      </Card>
    </div>
  );
}
