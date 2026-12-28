/** Privacy-safe, no-provider helpers for TapOrScan's contact workspace. */
export type ExchangeInput = { slug: string; name: string; email: string | null; phone: string | null; message: string | null; consent: true };

export function normalizeExchange(value: unknown): ExchangeInput {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Check the form.");
  const input = value as Record<string, unknown>;
  function field(key: string, max: number, required = false) {
    const item = input[key];
    if (item === undefined && !required) return "";
    if (typeof item !== "string" || item.length > max) throw new Error("Check the " + key + " field.");
    const text = item.trim();
    if ((required && !text) || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text)) throw new Error("Check the " + key + " field.");
    return text;
  }
  const slug = field("slug", 190, true);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Card address is invalid.");
  const name = field("name", 120, true);
  if (name.length < 2 || /[\r\n\t]/.test(name)) throw new Error("Enter your name.");
  const email = field("email", 190);
  if (email && !/^[A-Za-z0-9.!#$%&\x27*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(email)) throw new Error("Enter a valid email.");
  const rawPhone = field("phone", 40);
  const phone = rawPhone.replace(/[\s().-]/g, "");
  if (rawPhone && (!/^[+0-9\s().-]+$/.test(rawPhone) || !/^\+?\d{7,15}$/.test(phone))) throw new Error("Enter a valid phone number.");
  if (!email && !phone) throw new Error("Enter an email address or phone number.");
  const message = field("message", 2000);
  if (input.consent !== true) throw new Error("Share your contact details only if you agree to be contacted about this exchange.");
  return { slug, name, email: email || null, phone: phone || null, message: message || null, consent: true };
}

export type ContactRow = {
  id: string; name: string; email: string | null; phone: string | null; message: string | null;
  consent: boolean; status: string; source: string; notes: string | null; createdAt: string;
};

/** Hashtags in existing private notes become tags without a schema migration. */
export function noteTags(notes: string | null) {
  const tags = Array.from((notes ?? "").matchAll(/(?:^|\s)#([\p{L}\p{N}_-]{1,32})(?![\p{L}\p{N}_-])/gu), match => match[1].toLowerCase());
  return [...new Set(tags)].slice(0, 20);
}

export function filterContacts(rows: ContactRow[], query: string, status = "ALL", tag = "ALL") {
  const needle = query.toLowerCase().trim();
  return rows.filter(row => {
    if (status !== "ALL" && row.status !== status) return false;
    if (tag !== "ALL" && !noteTags(row.notes).includes(tag)) return false;
    return [row.name, row.phone, row.email, row.message, row.notes, row.source].some(value => (value ?? "").toLowerCase().includes(needle));
  });
}

/** Excel and Sheets should treat all untrusted values as text, not formulas. */
export function csvText(value: unknown): string {
  let text = String(value ?? "").replace(/\u0000/g, "");
  if (/^[\s\uFEFF]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export function contactCsv(rows: ContactRow[]) {
  const eligible = rows.filter(row => row.consent === true);
  const header = ["Name", "Email", "Phone", "Status", "Source", "Shared (UTC)", "Consent for this exchange", "Private tags", "Private notes"];
  return [header.map(csvText).join(","), ...eligible.map(row => [
    row.name, row.email, row.phone, row.status, row.source, row.createdAt, "Yes", noteTags(row.notes).join("; "), row.notes,
  ].map(csvText).join(","))].join("\r\n") + "\r\n";
}

/** An editable draft only. Never auto-send, and no unrelated marketing consent. */
export function followUpDraft(contact: ContactRow, businessName: string): string | null {
  if (!contact.consent || (!contact.email && !contact.phone)) return null;
  const firstName = contact.name.trim().split(/\s+/)[0] || "there";
  return "Hi " + firstName + ",\n\nThanks for " +
    (contact.source === "CARD" ? "sharing your contact details with " : "reaching out to ") +
    businessName + ". I'm following up about our connection. How can we help?\n\n" +
    "Best,\n" + businessName;
}

function vcardText(value: string | null | undefined) {
  return (value ?? "").replace(/\u0000/g, "").replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
}
function vcardWebsite(value: string | null | undefined) {
  try { const url = new URL(value ?? ""); return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : null; }
  catch { return null; }
}
function vcardLine(key: string, value: string | null | undefined) {
  return value ? key + ":" + vcardText(value) : "";
}

type Vcard = { name: string; organization?: string; title?: string | null; phone?: string | null; email?: string | null; website?: string | null; address?: [string, string, string, string, string]; note?: string | null };

export function createVcard(input: Vcard) {
  const lines = ["BEGIN:VCARD", "VERSION:3.0", "N:;" + vcardText(input.name) + ";;;", vcardLine("FN", input.name),
    vcardLine("ORG", input.organization), vcardLine("TITLE", input.title),
    vcardLine("TEL;TYPE=WORK,VOICE", input.phone), vcardLine("EMAIL;TYPE=WORK", input.email), vcardLine("URL", vcardWebsite(input.website)),
    input.address ? "ADR;TYPE=WORK:;;" + input.address.map(vcardText).join(";") : "",
    vcardLine("NOTE", input.note), "END:VCARD"];
  return lines.filter(Boolean).join("\r\n") + "\r\n";
}

export function contactVcard(contact: ContactRow) {
  if (!contact.consent) return null;
  return createVcard({ name: contact.name, email: contact.email, phone: contact.phone });
}

/** Printable QR is valid only on the confirmed production TapOrScan domain. */
export function publicCardUrl(siteUrl: string | undefined, path: string): string | null {
  if (!siteUrl || !/^\/(?:card|s|business)\/[a-z0-9-]+(?:#write-review)?$/i.test(path)) return null;
  try {
    const base = new URL(siteUrl);
    if (base.protocol !== "https:" || !["taporscan.app", "www.taporscan.app"].includes(base.hostname) ||
      base.port || base.username || base.password || base.pathname !== "/" || base.search || base.hash) return null;
    return base.origin + path;
  } catch { return null; }
}

export function signatureText(name: string, headline: string | null, phone: string | null, email: string | null, cardUrl: string) {
  return [name, headline, phone, email, "Contact card: " + cardUrl].filter(Boolean).join("\n");
}

export type CardLead = {
  businessId: string; name: string; email: string | null; phone: string | null; message: string | null;
  source: "CARD"; status: "NEW"; consent: true;
};

/** Resolve the destination from the saved card, never a client-supplied business ID. */
export async function saveCardExchange(input: ExchangeInput, deps: {
  activeCardBusiness: (slug: string) => Promise<string | null>;
  insert: (record: CardLead) => Promise<string>;
}) {
  // The route validates the unknown body, and a second check keeps this helper safe independently.
  if (input.consent !== true) throw new Error("Explicit consent is required.");
  const businessId = await deps.activeCardBusiness(input.slug);
  if (!businessId) return null;
  return deps.insert({ businessId, name: input.name, email: input.email, phone: input.phone, message: input.message, source: "CARD", status: "NEW", consent: true });
}
