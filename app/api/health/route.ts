import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { gatewayConfigured } from "@/lib/ecosystem";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Check the schema the dashboard will query without reading customer data.
    await db.execute(sql`SELECT last_attempt_at, sync_cursor_enc FROM google_business_connections LIMIT 0`);
    return Response.json({
      status: "ok", service: "taporscan", database: "ok", reviewSchema: "ready",
      signInConfigured: Boolean(process.env.AUTH_SECRET),
      gatewayConfigured: gatewayConfigured(), timestamp: new Date().toISOString(),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("TapOrScan database or review schema check failed.");
    return Response.json({ status: "degraded", service: "taporscan", database: "error", timestamp: new Date().toISOString() }, { status: 503 });
  }
}
