export type CategoryHint = {
  slug: string;
  name: string;
};

/**
 * Common ways people describe a job. The keys are category slugs used by the
 * seeded directory; custom categories still match by their name or slug.
 */
const categoryKeywords: Record<string, string[]> = {
  roofing: ["roof", "roofing", "shingle", "shingles", "gutter", "storm damage"],
  plumbing: ["plumber", "plumbing", "pipe", "pipes", "drain", "faucet", "water heater", "clog", "sewer"],
  "hvac-heating": ["hvac", "heating", "furnace", "air conditioning", "heat pump", "duct", "ac repair"],
  "solar-energy": ["solar", "panel", "panels", "battery", "inverter", "ev charger", "energy audit"],
  dental: ["dentist", "dental", "tooth", "teeth", "cavity", "hygienist", "orthodont"],
  "coffee-cafes": ["coffee", "cafe", "espresso", "latte", "bakery", "roaster"],
  "auto-repair": ["mechanic", "auto repair", "car repair", "brake", "tire", "oil change", "transmission"],
  "garden-landscaping": ["landscap", "garden", "lawn", "tree service", "irrigation", "yard work"],
  "bike-shops": ["bike", "bicycle", "tune-up", "cycling", "e-bike"],
  "flowers-gifts": ["florist", "flower", "bouquet", "gift"],
  "fitness-wellness": ["gym", "fitness", "physical therapy", "massage", "yoga", "wellness"],
  restaurants: ["restaurant", "dinner", "lunch", "food", "eat", "dining"],
};

export function inferCategorySlug(
  query: string,
  categories: CategoryHint[],
): string | null {
  const text = query.toLowerCase();
  const bySlug = new Map(categories.map((category) => [category.slug, category]));

  for (const category of categories) {
    const name = category.name.toLowerCase();
    const slugWords = category.slug.replaceAll("-", " ");
    if (text.includes(name) || text.includes(slugWords)) return category.slug;
  }

  let best: { slug: string; score: number } | null = null;
  for (const [slug, keywords] of Object.entries(categoryKeywords)) {
    if (!bySlug.has(slug)) continue;
    const score = keywords.reduce((total, keyword) => (text.includes(keyword) ? total + 1 : total), 0);
    if (score > 0 && (!best || score > best.score)) best = { slug, score };
  }
  return best?.slug ?? null;
}
