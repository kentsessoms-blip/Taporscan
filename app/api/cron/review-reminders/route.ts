import { and, asc, eq, inArray, isNull, lte, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { businessMembers, businesses, notifications, reviewAlerts, reviewResponses, reviews, users } from "@/lib/db/schema";
import { apiError, apiOk, handleApiError, isDuplicateKeyError } from "@/lib/api";
import { deliverNotification, emailConfigured } from "@/lib/notifications";
import { appUrl } from "@/lib/stripe";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return apiError("Scheduled reminders are disabled.", 503);
  if (request.headers.get("authorization") !== "Bearer " + secret) return apiError("Unauthorized.",401);
  if (!emailConfigured()) return apiError("Email delivery is not configured.",503);

  try {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    // A separate delivery per owner. The notification primary key acts as a
    // durable claim across overlapping schedules and application restarts.
    const key = sql<string>`left(sha2(concat('reminder:', ${reviewAlerts.id}, ':', ${users.id}), 256), 32)`;
    function eligible() {
      return db.select({ id:key.as("claim_id"), businessId:businesses.id, name:businesses.name,
        reviewId:reviews.id, userId:users.id, email:users.email, rating:reviews.rating, priority:reviewAlerts.priority })
        .from(reviewAlerts)
        .innerJoin(reviews,and(eq(reviews.id,reviewAlerts.reviewId),eq(reviews.businessId,reviewAlerts.businessId)))
        .innerJoin(businesses,eq(businesses.id,reviews.businessId))
        .innerJoin(businessMembers,eq(businessMembers.businessId,businesses.id))
        .innerJoin(users,eq(users.id,businessMembers.userId))
        .leftJoin(reviewResponses,eq(reviewResponses.reviewId,reviews.id))
        .leftJoin(notifications,eq(notifications.id,key));
    }
    const due = and(
      lte(reviewAlerts.createdAt,cutoff), inArray(reviewAlerts.priority,["CRITICAL","URGENT"]),
      eq(reviews.status,"PUBLISHED"), eq(reviews.source,"TAPORSCAN"), isNull(reviewResponses.id),
      eq(businesses.status,"ACTIVE"), eq(businesses.isDemo,false), inArray(businesses.plan,["PRO","BUSINESS"]),
      or(isNull(businesses.subscriptionStatus),eq(businesses.subscriptionStatus,""),
        inArray(businesses.subscriptionStatus,["active","trialing","included"])),
      eq(businessMembers.role,"OWNER"),eq(users.status,"ACTIVE"),isNull(notifications.id)
    );
    const batch = await eligible().where(due).orderBy(asc(reviewAlerts.createdAt),asc(reviewAlerts.id),asc(users.id)).limit(50);
    let sent = 0, skipped = 0, failed = 0;
    for (const candidate of batch) {
      try {
        // A reply, downgrade, suspension or moderation change while this batch
        // is in progress must suppress the reminder.
        const [row] = await eligible().where(and(due,eq(reviews.id,candidate.reviewId),eq(users.id,candidate.userId))).limit(1);
        if (!row) { skipped++; continue; }
        const url = appUrl() + "/dashboard/reviews?business=" + encodeURIComponent(row.businessId) + "&review=" + encodeURIComponent(row.reviewId);
        const email = {
          businessId:row.businessId, userId:row.userId, channel:"EMAIL" as const, kind:"REVIEW_ALERT" as const,
          recipient:row.email, subject:("Reply reminder — " + row.name.replace(/[\r\n]+/g," ")).slice(0,200),
          body:"A " + row.rating + "-star TapOrScan review marked " + row.priority.toLowerCase() +
            " has been awaiting a response for at least 24 hours. Read the review and approve a reply in your dashboard.\n\n" + url,
        };
        try {
          await db.insert(notifications).values({ ...email, id:row.id, status:"PENDING" });
        } catch (error) {
          if (isDuplicateKeyError(error)) { skipped++; continue; }
          throw error;
        }
        const delivery = await deliverNotification({ ...email, reservedEmailId:row.id });
        if (delivery.ok) sent++; else failed++;
      } catch { failed++; }
    }
    return apiOk({ checked:batch.length, sent, skipped, failed }, failed ? 502 : 200);
  } catch (error) { return handleApiError(error); }
}
