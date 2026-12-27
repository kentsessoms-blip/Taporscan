import { sql } from "drizzle-orm";
import { missingCategories } from "../lib/category-catalog";
import { getDb } from "../lib/db";
import { categories } from "../lib/db/schema";
import { newId } from "../lib/ids";

/** Install the 12 baseline and 15 launch categories only. The demo data reset is never part of migration. */
export async function installCategories(db: ReturnType<typeof getDb>) {
  const list = () => db.select({ id: categories.id, slug: categories.slug, name: categories.name }).from(categories);
  const initial = await list();
  const additions = missingCategories(initial);
  if (additions.length === 0) return initial;
  const rows = additions.map(({ slug, name, description, icon, sortOrder }) => ({
    id: newId(), slug, name, description, icon, sortOrder, featured: sortOrder <= 12,
  }));
  // Handle concurrent deploys using the existing unique key. Keep the original ID.
  await db.insert(categories).values(rows).onDuplicateKeyUpdate({ set: { id: sql`id` } });
  const installed = await list();
  if (missingCategories(installed).length) throw new Error("Incomplete category installation.");
  return installed;
}
