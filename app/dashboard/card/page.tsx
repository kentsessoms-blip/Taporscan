import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { ExternalLink, QrCode } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { getDashboardData } from "@/lib/queries";
import { PageHeader } from "@/components/dashboard/page-header";
import { CardEditor } from "@/components/dashboard/card-editor";
import { Card } from "@/components/ui/primitives";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = { title: "Digital card" };
export const dynamic = "force-dynamic";

export default async function DashboardCardPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const user = await requireUser("/dashboard/card");
  const { selected: business } = await getDashboardContext(user, (await searchParams).business);
  if (!business) return <p className="py-10 text-center text-sm text-muted">Add a business to create a digital card.</p>;
  const data = await getDashboardData(business.id);
  const cardUrl = data.card ? absoluteUrl(`/card/${data.card.slug}`) : null;
  const qr = cardUrl ? await QRCode.toDataURL(cardUrl, { width: 240, margin: 1, color: { dark: "#0B1220", light: "#FFFFFF" } }) : null;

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
            <p className="mt-1 text-xs leading-5 text-muted">This code opens your card directly. Download it from the QR &amp; NFC page to print on a stand, a window decal, or a receipt.</p>
            <p className="mt-2 break-all rounded-lg bg-surface px-2 py-1 text-[10px] text-muted">{cardUrl}</p>
          </div>
          <Link href={`/dashboard/tags?business=${business.id}`} className="rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-600">Create a tag</Link>
        </Card>
      ) : null}
    </div>
  );
}
