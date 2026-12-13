import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, type Business, type User } from "@/lib/db/schema";
import { getBusinessesForUser, isBusinessOwner } from "@/lib/auth";

export type DashboardBusinessRow = {
  business: Business;
  role: string;
};

export async function getDashboardContext(user: User, requestedId?: string) {
  const rows = (await getBusinessesForUser(user.id)) as DashboardBusinessRow[];
  let selected: Business | null = null;
  if (requestedId) {
    selected = rows.find((row) => row.business.id === requestedId)?.business ?? null;
    if (!selected && user.role === "ADMIN") {
      const [record] = await db.select().from(businesses).where(eq(businesses.id, requestedId)).limit(1);
      selected = record ?? null;
    }
    if (!selected) selected = rows[0]?.business ?? null;
  } else {
    selected = rows[0]?.business ?? null;
  }
  return { businesses: rows.map((row) => row.business), selected };
}

export async function assertBusinessAccess(user: User, businessId: string) {
  if (user.role === "ADMIN") return true;
  return isBusinessOwner(user.id, businessId);
}
