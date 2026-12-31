import { getDigitalCardBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

function escapeVCard(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getDigitalCardBySlug(slug);
  if (!data) return new Response("Not found", { status: 404 });
  const { card, business, city } = data;
  const name = card.headline?.split("·")[0]?.trim() || business.name;
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCard(name)}`,
    `ORG:${escapeVCard(business.name)}`,
    `TITLE:${escapeVCard(card.headline ?? "")}`,
    `TEL;TYPE=WORK,VOICE:${escapeVCard(card.phone ?? business.phone ?? "")}`,
    `EMAIL;TYPE=WORK:${escapeVCard(card.email ?? business.email ?? "")}`,
    `URL:${escapeVCard(card.website ?? business.website ?? "")}`,
    `ADR;TYPE=WORK:;;${escapeVCard(business.address)};${escapeVCard(city.name)};${escapeVCard(city.state || city.stateCode)};${escapeVCard(business.postalCode ?? "")};${escapeVCard(city.countryCode)}`,
    `NOTE:${escapeVCard(card.bio ?? business.tagline ?? "")}`,
    "END:VCARD",
  ].filter((line) => !line.includes(":undefined"));
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${business.slug}.vcf"`,
    },
  });
}
