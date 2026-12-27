import { catalog, catalogEntry, normalizeCategory } from "./category-catalog";

export type CategoryHint = { slug: string; name: string };

/** Prefer the most specific complete phrase. Match "bar" only as a whole word. */
export function inferCategorySlug(query: string, categories: CategoryHint[]): string | null {
  const text = " " + normalizeCategory(query) + " ";
  let best = 0;
  let slug: string | null = null;
  for (const category of categories) {
    const entry = catalogEntry(category);
    const phrases = [category.name, category.slug, ...(entry?.aliases ?? [])];
    if (text.trim() && [category.name,category.slug].some(raw => normalizeCategory(raw) === text.trim())) return category.slug;
    let score = 0;
    for (const [index, raw] of phrases.entries()) {
      const phrase = normalizeCategory(raw);
      if (!phrase || !text.includes(" " + phrase + " ")) continue;
      const points = phrase.split(" ").length * 100 + Math.min(phrase.length, 75) + (index < 2 ? 8 : 0);
      score = Math.max(score, points);
    }
    if (score > best || (score === best && score > 0 && slug && category.slug < slug)) {
      best = score;
      slug = category.slug;
    }
  }
  return slug;
}

// Treat common search modifiers as optional when looking for a service.
// Keep the original text for business-name matches. Do not broaden a query
// like "Acme Auto Repair" into every mechanic in the directory.
export function servicePhrase(input: string) {
  return normalizeCategory(input)
    .replace(/^(?:(?:please|find|show|me|i|need|want|a|an|the|great|good|best|local|nearby|top|rated|recommended|reliable|affordable) )+/, "")
    .replace(/ (?:near me|nearby|open now)$/, "");
}

const keywordIndex = new Map<string, Set<string>>();
for (const item of catalog) {
  for (const term of [item.name, item.slug, ...item.aliases]) {
    const key = normalizeCategory(term);
    const matches = keywordIndex.get(key) ?? new Set<string>();
    matches.add(item.slug);
    keywordIndex.set(key, matches);
  }
}

export function keywordCategorySlugs(query: string) {
  const exact = keywordIndex.get(normalizeCategory(query));
  return Array.from(exact ?? keywordIndex.get(servicePhrase(query)) ?? []);
}
