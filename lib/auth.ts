import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { and, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";
import { businessMembers, businesses, users, type Business, type User } from "@/lib/db/schema";

const SESSION_COOKIE = "tos_session";
const SESSION_DAYS = 7;

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured");
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(user: Pick<User, "id" | "email" | "name" | "role">) {
  return new SignJWT({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    return payload;
  } catch {
    return null;
  }
}

function cookieOptions() {
  const secure = process.env.COOKIE_SECURE === "true";
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? ("none" as const) : ("lax" as const),
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export async function setSessionCookie(user: Pick<User, "id" | "email" | "name" | "role">) {
  const token = await createSessionToken(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, cookieOptions());
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload?.sub) return null;
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, String(payload.sub)))
    .limit(1);
  if (!user || user.status !== "ACTIVE") return null;
  return user;
});

export async function requireUser(nextPath = "/dashboard") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}

export async function isBusinessOwner(userId: string, businessId: string) {
  const [row] = await db
    .select({ id: businessMembers.id })
    .from(businessMembers)
    .where(and(eq(businessMembers.userId, userId), eq(businessMembers.businessId, businessId)))
    .limit(1);
  return Boolean(row);
}

export async function getBusinessesForUser(userId: string) {
  return db
    .select({ business: businesses, role: businessMembers.role })
    .from(businessMembers)
    .innerJoin(businesses, eq(businessMembers.businessId, businesses.id))
    .where(eq(businessMembers.userId, userId))
    .orderBy(businesses.name);
}

export async function getPrimaryBusinessForUser(userId: string): Promise<Business | null> {
  const rows = await getBusinessesForUser(userId);
  return rows[0]?.business ?? null;
}

export async function requireBusinessAccess(businessId: string) {
  const user = await requireUser(`/dashboard/business/${businessId}`);
  if (user.role === "ADMIN") return { user, isAdmin: true };
  const owns = await isBusinessOwner(user.id, businessId);
  if (!owns) redirect("/dashboard");
  return { user, isAdmin: false };
}

// General membership includes staff. Alert preferences and public approval
// require the actual owner role.
export async function ownsReviewInbox(userId:string, businessId:string) {
  const [member] = await db.select({consent:businessMembers.alertConsentAt})
    .from(businessMembers).where(and(eq(businessMembers.businessId,businessId),
      eq(businessMembers.userId,userId),eq(businessMembers.role,"OWNER"))).limit(1);
  return member ?? null;
}
