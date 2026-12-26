import type { Connection, RowDataPacket } from "mysql2/promise";
import { getPool } from "./index";
import journal from "../../drizzle/meta/_journal.json";

// Only these nullable additions are allowed here. Never run seed data,
// drops, or a range of migrations from a managed web process.
const additions = [
  { name: "last_attempt_at", type: "timestamp(3)", clause: "ADD COLUMN last_attempt_at timestamp(3) NULL" },
  { name: "sync_cursor_enc", type: "text", clause: "ADD COLUMN sync_cursor_enc text NULL" },
] as const;
const previous = journal.entries.find(e => e.tag === "0007_certain_black_crow")!.when;
const version = journal.entries.find(e => e.tag === "0008_google_sync_rotation")!.when;
export const reviewMigrationHash = "81be5766320e6f6ed392b34767f2c90b0b98c0ea27bea5fd8c7823fa0d029f40";

async function missingColumns(conn: Connection) {
  const [rows] = await conn.query<RowDataPacket[]>("SHOW COLUMNS FROM google_business_connections");
  const fields = new Map(rows.map(row => [row.Field, row]));
  if (!["id", "business_id", "sync_started_at", "access_token_enc"].every(name => fields.has(name))) {
    throw new Error("Unexpected review table");
  }
  return additions.filter(({ name, type }) => {
    const column = fields.get(name);
    if (column && (column.Type.toLowerCase() !== type || column.Null !== "YES")) {
      throw new Error("Incompatible review field");
    }
    return !column;
  });
}

export async function applyReviewSchema(conn: Connection) {
  const [locks] = await conn.query<RowDataPacket[]>("SELECT GET_LOCK('taporscan:review:0008', 20) AS acquired");
  if (Number(locks[0]?.acquired) !== 1) throw new Error("Review migration busy");
  try {
    const missing = await missingColumns(conn);
    const [tables] = await conn.query<RowDataPacket[]>(
      "SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = '__drizzle_migrations'",
    );
    // Some managed hosts maintain the schema without a Drizzle journal.
    // Only advance an existing journal if its predecessor is present.
    if (tables.length) {
      const [latest] = await conn.query<RowDataPacket[]>(
        "SELECT created_at FROM __drizzle_migrations ORDER BY created_at DESC LIMIT 1",
      );
      const last = Number(latest[0]?.created_at);
      if (last >= version && !missing.length) return;
      if (last !== previous) throw new Error("Unexpected migration history");
    }
    if (missing.length) {
      await conn.query("ALTER TABLE google_business_connections " + missing.map(item => item.clause).join(", "));
      if ((await missingColumns(conn)).length) throw new Error("Review schema still incomplete");
    }
    if (tables.length) {
      await conn.execute("INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)", [reviewMigrationHash, version]);
    }
  } finally {
    await conn.query("SELECT RELEASE_LOCK('taporscan:review:0008')");
  }
}

export async function prepareReviewSchema() {
  const conn = await getPool().getConnection();
  try {
    await applyReviewSchema(conn);
  } finally {
    conn.release();
  }
}
