import { and, eq, sql } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/lib/db";
import { businesses, businessMembers, reviewAlerts, reviews, users } from "@/lib/db/schema";
import { analyzePublishedReview } from "@/lib/ai";
import { deliverNotification } from "@/lib/notifications";
import { newId } from "@/lib/ids";
import { appUrl } from "@/lib/stripe";
import { proAlerts } from "./review-triage";

export function scheduleReviewAlert(reviewId: string) {
  // Run after the response, never as a condition of publication.
  after(async () => {
    try { await notifyPublishedReview(reviewId); }
    catch { console.error("Review alert processing failed", { reviewId }); }
  });
}

export async function notifyPublishedReview(reviewId: string) {
  const [row] = await db.select({
    review: { id: reviews.id, rating: reviews.rating, title: reviews.title, body: reviews.body },
    business: { id: businesses.id, name: businesses.name, plan: businesses.plan, subscriptionStatus: businesses.subscriptionStatus },
    prior: reviewAlerts.id,
  }).from(reviews)
    .innerJoin(businesses, eq(businesses.id, reviews.businessId))
    .leftJoin(reviewAlerts, eq(reviewAlerts.reviewId, reviews.id))
    .where(and(eq(reviews.id,reviewId), eq(reviews.status,"PUBLISHED"),
      eq(reviews.source,"TAPORSCAN"), eq(businesses.status,"ACTIVE"), eq(businesses.isDemo,false))).limit(1);
  if (!row || row.prior) return;
  const { review, business } = row;
  const pro = proAlerts(business);
  const result = await analyzePublishedReview(review, pro);
  const id = newId();
  await db.insert(reviewAlerts).values({
    id, businessId: business.id, reviewId, priority:result.priority,
    topic:result.topic, summary:result.summary, draft:result.draft,
  }).onDuplicateKeyUpdate({set:{ id: sql`id` }});

  // Only the winning insert may send. Recheck publication and read opt-in
  // after inference so a moderation change or opt-out takes effect promptly.
  const owners = await db.select({
    userId:users.id, email:users.email, phone:businessMembers.alertPhone,
    consent:businessMembers.alertConsentAt, plan:businesses.plan, subscriptionStatus:businesses.subscriptionStatus,
  }).from(reviewAlerts)
    .innerJoin(reviews,eq(reviews.id,reviewAlerts.reviewId))
    .innerJoin(businesses,eq(businesses.id,reviewAlerts.businessId))
    .innerJoin(businessMembers,eq(businessMembers.businessId,businesses.id))
    .innerJoin(users,eq(users.id,businessMembers.userId))
    .where(and(eq(reviewAlerts.id,id),eq(reviewAlerts.reviewId,reviewId),eq(businessMembers.role,"OWNER"),
      eq(reviews.status,"PUBLISHED"),eq(reviews.source,"TAPORSCAN"),eq(businesses.status,"ACTIVE"),eq(businesses.isDemo,false)));
  const urgent = result.priority !== "NORMAL";
  const prefix = result.priority === "CRITICAL" ? "URGENT · Critical concern — " : urgent ? "URGENT — " : "";
  const subject = prefix + review.rating + "-star review for " + business.name.replace(/[\r\n]+/g," ");
  const url = appUrl() + "/dashboard/reviews?business=" + encodeURIComponent(business.id) + "&review=" + encodeURIComponent(reviewId);
  const deliveries = owners.flatMap(owner => {
    const paid = pro && proAlerts(owner);
    const fields = { businessId:business.id, userId:owner.userId, kind:"REVIEW_ALERT" as const };
    const detail = paid && result.summary ? "AI summary · " + result.summary : "Review excerpt\n“" + review.body.slice(0,400) + "”";
    const email = deliverNotification({ ...fields, channel:"EMAIL", recipient:owner.email, subject,
      body:[subject, urgent ? "Needs attention · " + result.topic : "", detail,
        paid && result.draft ? "Private reply draft for your approval\n" + result.draft : "",
        "Check the original review and reply in TapOrScan\n" + url].filter(Boolean).join("\n\n") });
    const messages = [email];
    if (paid && urgent && owner.consent && owner.phone && /^\+[1-9]\d{7,14}$/.test(owner.phone)) {
      messages.push(deliverNotification({ ...fields, channel:"SMS", recipient:owner.phone,
        body:"TapOrScan · " + subject + ". Open Review HQ " + url + " Reply STOP to opt out." }));
    }
    return messages;
  });
  const outcomes = await Promise.allSettled(deliveries);
  if (outcomes.some(o => o.status === "rejected" || !o.value.ok)) {
    console.warn("Review alert delivery incomplete", { reviewId });
  }
}
