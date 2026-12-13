import { db } from "@/lib/db";
import { visibilityScans } from "@/lib/db/schema";
import { getBusinessesForUser, getCurrentUser } from "@/lib/auth";
import { newId } from "@/lib/ids";
import { runVisibilityScan } from "@/lib/visibility";
import { visibilityScanSchema } from "@/lib/validation";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

export const runtime = "nodejs";
export const maxDuration = 60;

function hostname(value: string | null | undefined) {
  if (!value) return "";
  try {
    return new URL(value.startsWith("http") ? value : `https://${value}`).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return value.toLowerCase().replace(/^www\./, "").replace(/\/.*$/, "");
  }
}

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`visibility-scan:${clientIp(request)}`, 6, 60 * 60 * 1000);
    if (!limit.allowed) {
      return apiError("The free scanner is temporarily rate-limited. Try again later or create a profile to keep auditing.", 429);
    }

    const input = visibilityScanSchema.parse(await request.json());
    const report = await runVisibilityScan(input);
    const user = await getCurrentUser();
    const id = newId();

    let businessId: string | null = null;
    if (user) {
      const rows = await getBusinessesForUser(user.id);
      const scanHost = hostname(report.website);
      const normalizedName = report.businessName.trim().toLowerCase();
      const match = rows.find(({ business }) => {
        if (scanHost && hostname(business.website) === scanHost) return true;
        return business.name.trim().toLowerCase() === normalizedName;
      });
      businessId = match?.business.id ?? null;
    }

    await db.insert(visibilityScans).values({
      id,
      userId: user?.id ?? null,
      businessId,
      businessName: report.businessName,
      website: report.website,
      city: report.city,
      state: report.state,
      score: report.score,
      grade: report.grade,
      report: report as unknown as Record<string, unknown>,
    });

    return apiOk({ id, report }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
