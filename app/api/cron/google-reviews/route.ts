import { apiError, apiOk, handleApiError } from "@/lib/api";
import { googleReviewSyncEnabled } from "@/lib/google-provider";
import { purgeExpiredGoogleReviews, syncGoogleReviews, nextGoogleSyncBatch } from "@/lib/google-sync";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret) return apiError("CRON_SECRET is not configured. Scheduled Google sync is disabled.", 503);
    if (request.headers.get("authorization") !== `Bearer ${secret}`) return apiError("Unauthorized.", 401);
    const purged = await purgeExpiredGoogleReviews();
    if (!googleReviewSyncEnabled()) return apiOk({ purged, enabled: false, synced: 0, message: "Google review synchronization is disabled. Expired temporary copies were purged." });
    const connections = await nextGoogleSyncBatch();
    const deadline = Date.now() + 210_000;
    const results: { businessId: string; reviews?: number; complete?: boolean; error?: string }[] = [];
    for (const connection of connections) {
      if (Date.now() >= deadline) break;
      try {
        const result = await syncGoogleReviews(connection.businessId);
        results.push({ businessId: connection.businessId, reviews: result.fetched, complete: result.complete });
      } catch (error) {
        results.push({ businessId: connection.businessId, error: error instanceof Error ? error.message : "Sync failed." });
      }
    }
    return apiOk({ purged, enabled: true, synced: results.filter(result => result.complete).length, partial: results.filter(result => result.complete === false).length, deferred: connections.length - results.length, results });
  } catch (error) { return handleApiError(error); }
}
