import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, settings } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

const schema = z.object({ settings: z.record(z.string().trim().max(80), z.string().trim().max(5000)) });

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const { settings: values } = schema.parse(await request.json());
    for (const [key, value] of Object.entries(values)) {
      await db.insert(settings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
    }
    await db.insert(auditLogs).values({ userId: user.id, action: "settings.updated", entity: "settings", details: { keys: Object.keys(values) } });
    return apiOk({ message: "Settings saved." });
  } catch (error) {
    return handleApiError(error);
  }
}
