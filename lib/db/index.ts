import mysql from "mysql2/promise";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import * as schema from "./schema";

let pool: mysql.Pool | null = null;
let instance: MySql2Database<typeof schema> | null = null;

export function getPool(): mysql.Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }
  if (!pool) {
    pool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      connectionLimit: 10,
      maxIdle: 5,
      idleTimeout: 240_000,
      enableKeepAlive: true,
      waitForConnections: true,
      queueLimit: 0,
      timezone: "Z",
    });
  }
  return pool;
}

export function getDb(): MySql2Database<typeof schema> {
  if (!instance) {
    instance = drizzle(getPool(), { schema, mode: "default" });
  }
  return instance;
}

export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    instance = null;
  }
}

export const db = new Proxy({} as MySql2Database<typeof schema>, {
  get(_target, property) {
    const client = getDb();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export { schema };
