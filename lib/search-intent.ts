import { catalogEntry, normalizeCategory } from "./category-catalog";

export type CategoryHint = { slug: string; name: string };

/** Prefer the most specific complete phrase. A truck tire shop beats a tire
 * shop, and "bar" must never select a pub for a barbershop request. */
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
    // Prefer a dedicated service when a broader parent shares its alias.
    if (score && entry && entry.sortOrder > 210) score += 1;
    if (score > best || (score === best && score > 0 && slug && category.slug < slug)) {
      best = score;
      slug = category.slug;
    }
  }
  return slug;
}
