import { and, eq, gte, lt, sql } from "drizzle-orm";
import { proAlerts } from "./review-triage";
import { complaintTrends } from "./complaint-trends";
import { db } from "@/lib/db";
import * as s from "@/lib/db/schema";

export function currentPeriod(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

export function previousPeriod(period = currentPeriod()) {
  const [year, month] = period.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 2, 1));
  return date.toISOString().slice(0, 7);
}

function periodRange(period: string) {
  if (!/^\d{4}-\d{2}$/.test(period)) throw new Error("Period must use YYYY-MM format.");
  const [year, month] = period.split("-").map(Number);
  if (month < 1 || month > 12) throw new Error("Period month must be between 01 and 12.");
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end };
}

export async function generateMonthlyReport(businessId: string, period: string) {
  const { start, end } = periodRange(period);

  const [
    reviewRows,
    responseRows,
    viewRows,
    clickRows,
    leadRows,
    invitationRows,
    scanRows,
    businessRow,
  ] = await Promise.all([
    db
      .select({
        count: sql<number>`count(*)`,
        avg: sql<number>`coalesce(avg(${s.reviews.rating}), 0)`,
      })
      .from(s.reviews)
      .where(and(eq(s.reviews.businessId, businessId), eq(s.reviews.status, "PUBLISHED"), gte(s.reviews.createdAt, start), lt(s.reviews.createdAt, end))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.reviewResponses)
      .where(and(eq(s.reviewResponses.businessId, businessId), gte(s.reviewResponses.createdAt, start), lt(s.reviewResponses.createdAt, end))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.businessViews)
      .where(and(eq(s.businessViews.businessId, businessId), gte(s.businessViews.createdAt, start), lt(s.businessViews.createdAt, end))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.reviewClicks)
      .where(and(eq(s.reviewClicks.businessId, businessId), gte(s.reviewClicks.createdAt, start), lt(s.reviewClicks.createdAt, end))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.leads)
      .where(and(eq(s.leads.businessId, businessId), gte(s.leads.createdAt, start), lt(s.leads.createdAt, end))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.reviewInvitations)
      .where(and(eq(s.reviewInvitations.businessId, businessId), gte(s.reviewInvitations.createdAt, start), lt(s.reviewInvitations.createdAt, end))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(s.scanEvents)
      .where(and(eq(s.scanEvents.businessId, businessId), gte(s.scanEvents.createdAt, start), lt(s.scanEvents.createdAt, end))),
    db.select({ tapScore: s.businesses.tapScore, name: s.businesses.name, plan:s.businesses.plan, subscriptionStatus:s.businesses.subscriptionStatus, isDemo:s.businesses.isDemo }).from(s.businesses).where(eq(s.businesses.id, businessId)).limit(1),
  ]);

  const reviews = Number(reviewRows[0]?.count ?? 0);
  const rating = Number(reviewRows[0]?.avg ?? 0);
  const responses = Number(responseRows[0]?.count ?? 0);
  const metrics: Record<string, number> = {
    reviews,
    ratingAvg: Number(rating.toFixed(1)),
    responses,
    responseRate: reviews ? Math.round((responses / reviews) * 100) : 0,
    profileViews: Number(viewRows[0]?.count ?? 0),
    reviewLinkClicks: Number(clickRows[0]?.count ?? 0),
    leads: Number(leadRows[0]?.count ?? 0),
    invitations: Number(invitationRows[0]?.count ?? 0),
    tagScans: Number(scanRows[0]?.count ?? 0),
    tapScore: Number(businessRow[0]?.tapScore ?? 0),
  };

  let patterns = "";
  const business = businessRow[0];
  if (business && !business.isDemo && proAlerts(business)) {
    const grouped = await db.select({
      topic:s.reviewAlerts.topic,
      total:sql<number>`count(*)`,
      critical:sql<number>`sum(case when ${s.reviewAlerts.priority} = 'CRITICAL' then 1 else 0 end)`,
    }).from(s.reviewAlerts).innerJoin(s.reviews,eq(s.reviews.id,s.reviewAlerts.reviewId))
      .where(and(eq(s.reviewAlerts.businessId,businessId),eq(s.reviews.businessId,businessId),
        eq(s.reviews.status,"PUBLISHED"),eq(s.reviews.source,"TAPORSCAN"),
        sql`${s.reviewAlerts.priority} in ('CRITICAL','URGENT')`,
        gte(s.reviewAlerts.createdAt,start),lt(s.reviewAlerts.createdAt,end)))
      .groupBy(s.reviewAlerts.topic);
    const trend = complaintTrends(grouped);
    Object.assign(metrics,trend.metrics);
    patterns = "\n\n" + trend.summary;
  }

  const summary = `${businessRow[0]?.name ?? "Your business"} earned ${reviews} new published review${reviews === 1 ? "" : "s"} in ${period}, with an average rating of ${metrics.ratingAvg.toFixed(1)}. You replied to ${responses} review${responses === 1 ? "" : "s"} (${metrics.responseRate}% response rate). Your profile received ${metrics.profileViews} views, ${metrics.reviewLinkClicks} review-link clicks, ${metrics.tagScans} QR/NFC scans, and ${metrics.leads} new lead${metrics.leads === 1 ? "" : "s"}. TapScore is ${metrics.tapScore}/100.${patterns}`;

  const [existing] = await db
    .select({ id: s.monthlyReports.id })
    .from(s.monthlyReports)
    .where(and(eq(s.monthlyReports.businessId, businessId), eq(s.monthlyReports.period, period)))
    .limit(1);

  if (existing) {
    await db
      .update(s.monthlyReports)
      .set({ metrics, summary, status: "GENERATED", generatedAt: new Date(), sentAt: null })
      .where(eq(s.monthlyReports.id, existing.id));
    return { id: existing.id, period, metrics, summary, status: "GENERATED" as const };
  }

  const [record] = await db
    .insert(s.monthlyReports)
    .values({ businessId, period, metrics, summary, status: "GENERATED" })
    .$returningId();
  return { id: record.id, period, metrics, summary, status: "GENERATED" as const };
}
