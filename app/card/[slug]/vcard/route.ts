import { getDigitalCardBySlug } from "@/lib/queries";
import { createVcard } from "@/lib/card-contacts";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getDigitalCardBySlug(slug);
  if (!data || data.business.status !== "ACTIVE") return new Response("Not found", { status: 404 });
  const { card, business, city } = data;
  const vcard = createVcard({
    name: card.headline?.split("·")[0]?.trim() || business.name,
    organization: business.name,
    title: card.headline, phone: card.phone ?? business.phone, email: card.email ?? business.email,
    website: card.website ?? business.website, note: card.bio ?? business.tagline,
    address: [business.address, city.name, city.stateCode, business.postalCode ?? "", city.country],
  });
  return new Response(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="taporscan-contact.vcf"',
    },
  });
}
