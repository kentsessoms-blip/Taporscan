import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs } from "@/lib/db/schema";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

const schema = z.object({
  type: z.enum(["contact", "dispute"]),
  name: z.string().trim().max(120).optional(),
  businessName: z.string().trim().max(160).optional(),
  email: z.string().trim().email().max(200),
  topic: z.string().trim().max(80).optional(),
  reason: z.string().trim().max(160).optional(),
  profileUrl: z.string().trim().max(500).optional(),
  evidenceUrl: z.string().trim().max(500).optional(),
  details: z.string().trim().min(20).max(5000),
});

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`support:${clientIp(request)}`, 5, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("Too many requests. Try again later.", 429);
    const input = schema.parse(await request.json());
    await db.insert(auditLogs).values({
      action: `${input.type}.submitted`,
      entity: input.type,
      details: {
        name: input.name ?? null,
        businessName: input.businessName ?? null,
        email: input.email,
        topic: input.topic ?? null,
        reason: input.reason ?? null,
        profileUrl: input.profileUrl ?? null,
        evidenceUrl: input.evidenceUrl ?? null,
        details: input.details,
      },
    });
    return apiOk({ ok: true }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
