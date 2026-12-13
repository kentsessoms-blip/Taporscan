import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { closeDb, db } from "../lib/db";
import { users } from "../lib/db/schema";

function arg(name: string) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  if (process.argv.includes("--help")) {
    console.log(`Create or promote an administrator.

Usage:
  pnpm admin:create --email you@example.com --password 'a-long-password' [--name 'Your Name']

The password must be at least 12 characters. Existing users are promoted to ADMIN;
their password is only changed when --reset-password is also supplied.`);
    return;
  }

  const email = (arg("email") ?? process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = arg("password") ?? process.env.ADMIN_PASSWORD ?? "";
  const name = (arg("name") ?? process.env.ADMIN_NAME ?? "Administrator").trim();
  const resetPassword = process.argv.includes("--reset-password");

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error("Pass a valid address with --email.");
  }
  if (password.length < 12) {
    throw new Error("Use a password with at least 12 characters.");
  }

  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    await db
      .update(users)
      .set({
        role: "ADMIN",
        name: name || existing.name,
        ...(resetPassword ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      })
      .where(eq(users.id, existing.id));
    console.log(`Promoted existing user ${email} to administrator.`);
    if (!resetPassword) console.log("Password unchanged. Use --reset-password to replace it.");
    return;
  }

  await db.insert(users).values({
    name: name || "Administrator",
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: "ADMIN",
    status: "ACTIVE",
  });
  console.log(`Created administrator ${email}.`);
}

main()
  .catch((error) => {
    console.error("Admin creation failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
