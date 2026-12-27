import type { WebSource } from "./web-search";

export type Mode = "competitors" | "mentions";
export type Source = { title: string; text: string; url: string; label: string; date?: string };
export type MarketReport = {
  mode: Mode; place: string; checkedAt: string; local: Source[]; sources: Source[];
  highlighted: number[]; web: "unconfigured" | "unavailable" | "searched";
};

function words(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase()
    .replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function hasPhrase(text: string, name: string) {
  return words(name).length > 0 && (" " + words(text) + " ").includes(" " + words(name) + " ");
}

export function safeMarketUrl(value?: string | null) {
  if (!value) return;
  try {
    const link = new URL(value);
    if (!["https:", "http:"].includes(link.protocol) || link.username || link.password) return;
    link.hash = "";
    return link;
  } catch { return; }
}

export function marketLinks(mode: Mode, business: { name: string; city: string; website: string | null }, results: WebSource[]) {
  const own = safeMarketUrl(business.website)?.hostname.replace(/^www\./, "");
  const seen = new Set<string>();
  const rows: Source[] = [];
  for (const result of results) {
    const link = safeMarketUrl(result.url);
    if (!link || seen.has(link.href)) continue;
    const host = link.hostname.replace(/^www\./,"");
    if (own && (host === own || host.endsWith("." + own))) continue;
    const text = result.title + " " + result.snippet;
    if (!hasPhrase(text,business.city)) continue;
    const matchesName = hasPhrase(text,business.name);
    if (mode === "mentions" ? !matchesName : matchesName) continue;
    seen.add(link.href);
    rows.push({ title: result.title, text: result.snippet, url: link.href, label: host });
  }
  return rows;
}

export function validateHighlights(value: unknown, length: number): number[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < length))].slice(0,3);
}
