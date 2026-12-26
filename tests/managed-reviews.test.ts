import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import mysql, { type RowDataPacket } from "mysql2/promise";
import { applyReviewSchema, reviewMigrationHash } from "../lib/db/managed-reviews";

test("managed review upgrade matches Drizzle migration 0008", () => {
  const sql = readFileSync("drizzle/0008_google_sync_rotation.sql");
  assert.equal(createHash("sha256").update(sql).digest("hex"), reviewMigrationHash);
});

test("managed upgrade preserves rows and tolerates partial, concurrent and repeated startup", {
  skip: process.env.RUN_DATABASE_TESTS !== "true", timeout: 60000,
}, async () => {
  const url = new URL(process.env.DATABASE_URL ?? "");
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) && /test/i.test(url.pathname));
  const name = "tap_test_upgrade_" + randomBytes(6).toString("hex");
  const admin = await mysql.createConnection(url.toString());
  let created = false;
  try {
    await admin.query("CREATE DATABASE " + name);
    created = true;
    url.pathname = "/" + name;
    const db = await mysql.createConnection(url.toString());
    const parallel = await mysql.createConnection(url.toString());
    try {
      await db.query("CREATE TABLE google_business_connections (id int PRIMARY KEY, business_id int, access_token_enc text, sync_started_at timestamp NULL)");
      await db.query("INSERT INTO google_business_connections (id,business_id,access_token_enc) VALUES (1,10,'preserve')");
      await db.query("ALTER TABLE google_business_connections ADD last_attempt_at timestamp(3) NULL");
      await Promise.all([applyReviewSchema(db), applyReviewSchema(parallel)]);
      const [before] = await db.query<RowDataPacket[]>("SELECT * FROM google_business_connections");
      assert.equal(before[0].access_token_enc, "preserve");
      assert.equal(before[0].last_attempt_at, null);
      assert.equal(before[0].sync_cursor_enc, null);
      await db.query("CREATE TABLE __drizzle_migrations (hash text, created_at bigint)");
      await db.query("INSERT INTO __drizzle_migrations VALUES ('previous',1798203447459)");
      await db.query("UPDATE google_business_connections SET sync_cursor_enc='saved'");
      await applyReviewSchema(db);
      await applyReviewSchema(db);
      const [after] = await db.query<RowDataPacket[]>("SELECT sync_cursor_enc FROM google_business_connections");
      assert.equal(after[0].sync_cursor_enc, "saved");
      const [history] = await db.query<RowDataPacket[]>("SELECT hash FROM __drizzle_migrations WHERE created_at = 1798245193592");
      assert.deepEqual(history.map(r=>r.hash), [reviewMigrationHash]);
      await db.query("ALTER TABLE google_business_connections MODIFY COLUMN sync_cursor_enc varchar(80)");
      await assert.rejects(applyReviewSchema(db), /Incompatible review field/);
    } finally {
      await Promise.all([db.end(),parallel.end()]);
    }
  } finally {
    if (created) await admin.query("DROP DATABASE " + name);
    await admin.end();
  }
});
