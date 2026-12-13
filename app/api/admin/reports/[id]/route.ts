import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, reviewReports } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

const schema = z.object({ status: z.enum(["OPEN", "RESOLVED", "DISMISSED"]) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const { id } = await params;
    const input = schema.parse(await request.json());
    const [report] = await db.select().from(reviewReports).where(eq(reviewReports.id, id)).limit(1);
    if (!report) return apiError("Report not found.", 404);
    await db.update(reviewReports).set({ status: input.status }).where(eq(reviewReports.id, id));
    await db.insert(auditLogs).values({ userId: user.id, action: `report.${input.status.toLowerCase()}`, entity: "review_report", entityId: id, details: { reviewId: report.reviewId } });
    return apiOk({ message: "Report updated." });
  } catch (error) {
    return handleApiError(error);
  }
}
