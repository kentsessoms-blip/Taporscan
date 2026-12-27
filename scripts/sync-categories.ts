import "dotenv/config";
import { closeDb, getDb } from "../lib/db";
import { installCategories } from "./install-categories";

// Run once after migrations (and after the optional demo seed in development).
// Safe to repeat. This installs only categories and never resets business data.
installCategories(getDb())
  .then(rows => console.log("Available categories", rows.length))
  .catch(() => {
    console.error("Category installation failed. Check the database connection and migrations.");
    process.exitCode = 1;
  })
  .finally(closeDb);
