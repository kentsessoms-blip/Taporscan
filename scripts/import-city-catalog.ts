import "dotenv/config";
import { and, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { loadCityCatalog, type CatalogCity } from "../lib/city-catalog";
import { closeDb, getPool } from "../lib/db";
import * as schema from "../lib/db/schema";
import { cities } from "../lib/db/schema";
import { newId } from "../lib/ids";

const apply = process.argv.includes("--apply");
const lockName = "taporscan_city_catalog_import";
const identity = (city: Pick<CatalogCity, "name" | "stateCode" | "countryCode">) =>
  `${city.name.trim().toLocaleLowerCase("en-US")}|${city.stateCode}|${city.countryCode}`;

function insertable(city: CatalogCity, slug: string): typeof cities.$inferInsert {
  return {
    id: newId(),
    slug,
    name: city.name,
    state: city.state,
    stateCode: city.stateCode,
    country: city.country,
    countryCode: city.countryCode,
    postalCode: city.postalCode,
    description: city.description,
    imageUrl: null,
    lat: city.lat,
    lng: city.lng,
    status: "ACTIVE",
    featured: city.featured,
  };
}

async function main() {
  const catalog = loadCityCatalog();
  console.log(`Catalog ${catalog.version}: ${catalog.cities.length} cities (${catalog.license}).`);
  if (!apply) console.log("Dry run. Pass --apply to insert missing cities; existing city records are never overwritten or activated.");
  const connection = await getPool().getConnection();
  const db = drizzle(connection, { schema, mode: "default" });
  const [lockRows] = await connection.query("SELECT GET_LOCK(?, 30) AS acquired", [lockName]);
  if (!Array.isArray(lockRows) || !(lockRows[0] as { acquired: number }).acquired) {
    throw new Error("Could not acquire the catalog import lock. Another import may be running.");
  }
  try {
    const existingRows = await db.select().from(cities);
    const existing = new Map(existingRows.map((city) => [identity(city), city]));
    const usedSlugs = new Set(existingRows.map((city) => city.slug));
    const additions: Array<{ city: CatalogCity; slug: string }> = [];
    let existingCount = 0;
    let protectedCount = 0;
    let slugConflicts = 0;
    for (const city of catalog.cities) {
      const current = existing.get(identity(city));
      if (current) {
        existingCount += 1;
        if (current.status !== "ACTIVE") protectedCount += 1;
        continue;
      }
      let slug = city.slug;
      let suffix = 2;
      while (usedSlugs.has(slug)) {
        slugConflicts += 1;
        slug = `${city.slug}-catalog-${suffix++}`;
      }
      usedSlugs.add(slug);
      additions.push({ city, slug });
    }
    const report = { version: catalog.version, mode: apply ? "apply" : "dry-run", total: catalog.cities.length, existing: existingCount, pendingOrRejectedPreserved: protectedCount, proposed: additions.length, slugConflicts, sourceUrl: catalog.sourceUrl, license: catalog.licenseUrl };
    console.log(JSON.stringify(report, null, 2));
    console.log("Examples:", additions.filter(({ city }) => ["Tokyo", "Paris", "London", "Sydney", "Nairobi"].includes(city.name)).map(({ city, slug }) => `${city.name}, ${city.country}: /cities/${slug}`).join(" | "));
    if (!apply) return;
    let inserted = 0;
    await db.transaction(async (tx) => {
      for (let offset = 0; offset < additions.length; offset += 40) {
        const batch = additions.slice(offset, offset + 40);
        await tx.insert(cities).values(batch.map(({ city, slug }) => insertable(city, slug)));
        inserted += batch.length;
        console.log(`Imported ${inserted}/${additions.length} cities.`);
      }
    });
    console.log(`Catalog import complete: ${inserted} added, ${existingCount} existing cities preserved, ${protectedCount} pending/rejected records left untouched.`);
  } finally {
    await connection.query("SELECT RELEASE_LOCK(?)", [lockName]);
    connection.release();
  }
}

main()
  .catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    // Never echo connection strings or secrets if a SQL operation fails.
    console.error("City catalog import failed:", message.includes("://") ? "Database operation failed; check the configured connection." : message);
    process.exitCode = 1;
  })
  .finally(async () => { await closeDb(); });
