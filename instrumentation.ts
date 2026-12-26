// Managed hosting can opt into the single additive review migration. The
// normal Compose / VPS deployment continues to use the Drizzle migrator.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production" ||
      process.env.NEXT_PHASE === "phase-production-build" ||
      process.env.TAPORSCAN_SCHEMA_ON_START !== "0008") return;

  const { prepareReviewSchema } = await import("./lib/db/managed-reviews");
  try {
    await prepareReviewSchema();
  } catch {
    // The deployment must not mark an incomplete review schema healthy.
    throw new Error("TapOrScan review schema is not ready. Check migration 0008.");
  }
}
