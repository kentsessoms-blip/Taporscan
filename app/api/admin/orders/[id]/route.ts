import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, orders } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

const schema = z.object({ status: z.enum(["PENDING", "PAID", "SHIPPED", "CANCELLED"]) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const { id } = await params;
    const input = schema.parse(await request.json());
    const [order] = await db.select({ id: orders.id }).from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) return apiError("Order not found.", 404);
    await db.update(orders).set({ status: input.status }).where(eq(orders.id, id));
    await db.insert(auditLogs).values({ userId: user.id, action: `order.${input.status.toLowerCase()}`, entity: "order", entityId: id });
    return apiOk({ message: "Order updated." });
  } catch (error) {
    return handleApiError(error);
  }
}
