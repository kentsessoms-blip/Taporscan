import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { businesses, monthlyReports } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { businessOwnerRecipient, deliverNotification } from "@/lib/notifications";
import { currentPeriod, generateMonthlyReport } from "@/lib/reports";

const reportSchema = z.object({
  businessId: z.string().min(1),
  period: z.string().regex(/^\d{4}-\d{2}$/).optional(),
});

const sendSchema = z.object({
  id: z.string().min(1),
  businessId: z.string().min(1),
});

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to manage reports.", 401) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
    return { error: apiError("You do not have access to this business.", 403) };
  }
  return { user };
}

export async function GET(request: Request) {
  try {
    const businessId = new URL(request.url).searchParams.get("businessId");
    if (!businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(businessId);
    if ("error" in auth) return auth.error;
    const rows = await db.select().from(monthlyReports).where(eq(monthlyReports.businessId, businessId)).orderBy(desc(monthlyReports.period));
    return apiOk({ reports: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = reportSchema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    const report = await generateMonthlyReport(input.businessId, input.period ?? currentPeriod());
    return apiOk({ report, message: `Your ${report.period} report is ready.` }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const input = sendSchema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    const [business] = await db.select({ name: businesses.name }).from(businesses).where(eq(businesses.id, input.businessId)).limit(1);
    if (!business) return apiError("Business not found.", 404);
    const [report] = await db
      .select()
      .from(monthlyReports)
      .where(and(eq(monthlyReports.id, input.id), eq(monthlyReports.businessId, input.businessId)))
      .limit(1);
    if (!report) return apiError("Report not found.", 404);
    const owner = await businessOwnerRecipient(input.businessId);
    if (!owner) return apiError("No owner email is available for this business.", 422);
    const result = await deliverNotification({
      businessId: input.businessId,
      userId: owner.userId,
      channel: "EMAIL",
      kind: "REPORT",
      recipient: owner.email,
      subject: `${business.name} — ${report.period} reputation report`,
      body: report.summary ?? "Your monthly TapOrScan report is ready.",
    });
    if (!result.ok) return apiError(result.error ?? "Email delivery failed. Check the notification settings.", 503);
    await db.update(monthlyReports).set({ status: "SENT", sentAt: new Date() }).where(eq(monthlyReports.id, report.id));
    return apiOk({ message: `Report emailed to ${owner.email}.` });
  } catch (error) {
    return handleApiError(error);
  }
}
