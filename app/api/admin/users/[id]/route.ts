import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, users } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

const schema = z.object({
  role: z.enum(["USER", "ADMIN"]).optional(),
  status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const { id } = await params;
    if (id === user.id) return apiError("You cannot change your own role or status.", 409);
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) return apiError("User not found.", 404);
    const input = schema.parse(await request.json());
    await db.update(users).set(input).where(eq(users.id, id));
    await db.insert(auditLogs).values({ userId: user.id, action: "user.updated", entity: "user", entityId: id, details: input });
    return apiOk({ message: "User updated." });
  } catch (error) {
    return handleApiError(error);
  }
}
