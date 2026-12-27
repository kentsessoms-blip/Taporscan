import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { businessMembers, businesses } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError, rateLimit } from "@/lib/api";
import { proAlerts } from "@/lib/review-triage";
import { smsConfigured } from "@/lib/notifications";

const schema = z.discriminatedUnion("enabled", [
  z.object({ businessId:z.string().min(1).max(32), enabled:z.literal(false) }),
  z.object({ businessId:z.string().min(1).max(32), enabled:z.literal(true),
    consent:z.literal(true), phone:z.string().trim().regex(/^\+[1-9]\d{7,14}$/, "Include your country code, e.g. +14155550123.") }),
]);

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in first.",401);
    const input = schema.parse(await request.json());
    const scope = and(eq(businessMembers.businessId,input.businessId),
      eq(businessMembers.userId,user.id),eq(businessMembers.role,"OWNER"));
    const [row] = await db.select({ plan:businesses.plan, subscriptionStatus:businesses.subscriptionStatus,
      isDemo:businesses.isDemo, status:businesses.status }).from(businessMembers)
      .innerJoin(businesses,eq(businesses.id,businessMembers.businessId)).where(scope).limit(1);
    if (!row) return apiError("Only the owner can change their alerts.",403);
    if (input.enabled) {
      if (!proAlerts(row) || row.isDemo || row.status !== "ACTIVE")
        return apiError("Text alerts require an active Business Pro listing.",403);
      if (!smsConfigured()) return apiError("Text delivery is not configured.",503);
      if (!rateLimit("review-text:"+user.id,10,3600000).allowed)
        return apiError("Please try again later.",429);
    }
    await db.update(businessMembers).set({
      alertPhone:input.enabled ? input.phone : null,
      alertConsentAt:input.enabled ? new Date() : null,
    }).where(scope);
    return apiOk({ enabled:input.enabled });
  } catch (error) { return handleApiError(error); }
}
