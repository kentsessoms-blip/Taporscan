import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, businesses, cities } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

const schema = z.object({
  status: z.enum(["DRAFT", "PENDING", "ACTIVE", "SUSPENDED"]).optional(),
  featured: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") return apiError("Admin access required.", 403);
    const { id } = await params;
    const [business] = await db
      .select({ business: businesses, cityStatus: cities.status })
      .from(businesses)
      .innerJoin(cities, eq(businesses.cityId, cities.id))
      .where(eq(businesses.id, id))
      .limit(1);
    if (!business) return apiError("Business not found.", 404);
    const input = schema.parse(await request.json());
    if (input.status === "ACTIVE" && business.cityStatus !== "ACTIVE") {
      return apiError("Approve the business's city first, then publish the listing.", 409);
    }
    await db.update(businesses).set(input).where(eq(businesses.id, id));
    await db.insert(auditLogs).values({ userId: user.id, action: "business.moderated", entity: "business", entityId: id, details: input });
    return apiOk({
      message:
        input.status === "ACTIVE"
          ? "Business published. Its city page is already live."
          : "Business updated.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
