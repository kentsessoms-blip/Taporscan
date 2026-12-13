import "dotenv/config";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { closeDb, getDb } from "../lib/db";

async function main() {
  const db = getDb();
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Database migrations applied.");
}

main()
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
