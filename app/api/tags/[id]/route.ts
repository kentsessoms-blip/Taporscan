import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, scanTags } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

const updateSchema = z.object({
  active: z.boolean().optional(),
  label: z.string().trim().min(1).max(120).optional(),
  destination: z.enum(["PROFILE", "REVIEW", "CARD"]).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to manage tags.", 401);
    const { id } = await params;
    const [tag] = await db.select().from(scanTags).where(eq(scanTags.id, id)).limit(1);
    if (!tag) return apiError("Tag not found.", 404);
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, tag.businessId))) return apiError("You do not have access to this tag.", 403);
    const input = updateSchema.parse(await request.json());
    await db.update(scanTags).set(input).where(eq(scanTags.id, id));
    const [updated] = await db.select().from(scanTags).where(eq(scanTags.id, id)).limit(1);
    await db.insert(auditLogs).values({ userId: user.id, action: "tag.updated", entity: "scan_tag", entityId: id, details: input });
    return apiOk({ tag: updated, message: "Tag updated." });
  } catch (error) {
    return handleApiError(error);
  }
}
