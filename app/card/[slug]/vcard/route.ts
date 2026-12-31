import { getDigitalCardBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getDigitalCardBySlug(slug);
  if (!data) return new Response("Not found", { status: 404 });
  const { card, business, city } = data;
  const name = card.headline?.split("·")[0]?.trim() || business.name;
  const region = city.stateCode || (city.state !== city.country ? city.state : "");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${name}`,
    `ORG:${business.name}`,
    `TITLE:${card.headline ?? ""}`,
    `TEL;TYPE=WORK,VOICE:${card.phone ?? business.phone ?? ""}`,
    `EMAIL;TYPE=WORK:${card.email ?? business.email ?? ""}`,
    `URL:${card.website ?? business.website ?? ""}`,
    `ADR;TYPE=WORK:;;${business.address};${city.name};${region};${business.postalCode ?? ""};${city.countryCode}`,
    `NOTE:${(card.bio ?? business.tagline ?? "").replace(/\n/g, " ")}`,
    "END:VCARD",
  ];
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${business.slug}.vcf"`,
    },
  });
}
