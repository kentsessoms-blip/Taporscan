import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businesses, monthlyReports } from "@/lib/db/schema";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { businessOwnerRecipient, deliverNotification } from "@/lib/notifications";
import { currentPeriod, generateMonthlyReport, previousPeriod } from "@/lib/reports";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret) return apiError("CRON_SECRET is not configured. Scheduled reports are disabled.", 503);
    const authorization = request.headers.get("authorization");
    if (authorization !== `Bearer ${secret}`) return apiError("Unauthorized.", 401);

    const url = new URL(request.url);
    const period = url.searchParams.get("period") ?? previousPeriod(currentPeriod());
    if (!/^\d{4}-\d{2}$/.test(period)) return apiError("Period must use YYYY-MM format.", 422);

    const rows = await db
      .select({ id: businesses.id, name: businesses.name })
      .from(businesses)
      .where(and(eq(businesses.status, "ACTIVE"),eq(businesses.isDemo,false)));

    const results: { businessId: string; name: string; reportId?: string; emailed: boolean; error?: string }[] = [];
    for (const business of rows) {
      try {
        const [sent] = await db.select({ id:monthlyReports.id }).from(monthlyReports)
          .where(and(eq(monthlyReports.businessId,business.id),eq(monthlyReports.period,period),eq(monthlyReports.status,"SENT"))).limit(1);
        if (sent) continue;
        const report = await generateMonthlyReport(business.id, period);
        const owner = await businessOwnerRecipient(business.id);
        if (!owner) {
          results.push({ businessId: business.id, name: business.name, reportId: report.id, emailed: false, error: "No owner email." });
          continue;
        }
        const delivery = await deliverNotification({
          businessId: business.id,
          userId: owner.userId,
          channel: "EMAIL",
          kind: "REPORT",
          recipient: owner.email,
          subject: `${business.name} — ${period} reputation report`,
          body: report.summary,
        });
        if (delivery.ok) {
          await db.update(monthlyReports).set({ status: "SENT", sentAt: new Date() }).where(eq(monthlyReports.id, report.id));
        }
        results.push({ businessId: business.id, name: business.name, reportId: report.id, emailed: delivery.ok, error: delivery.error ?? undefined });
      } catch (error) {
        results.push({ businessId: business.id, name: business.name, emailed: false, error: error instanceof Error ? error.message : "Report failed." });
      }
    }

    return apiOk({
      period,
      generated: results.filter((result) => result.reportId).length,
      emailed: results.filter((result) => result.emailed).length,
      results,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
