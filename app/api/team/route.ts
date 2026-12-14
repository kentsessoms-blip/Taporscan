import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, businessMembers, users } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";

const addSchema = z.object({
  businessId: z.string().min(1),
  email: z.string().trim().email("Enter the user's account email.").max(190),
  role: z.enum(["OWNER", "STAFF"]).default("STAFF"),
});

const updateSchema = z.object({
  businessId: z.string().min(1),
  memberId: z.string().min(1),
  role: z.enum(["OWNER", "STAFF"]),
});

async function requireOwner(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to manage the team.", 401) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
    return { error: apiError("Only a business owner can manage team access.", 403) };
  }
  const [membership] = await db
    .select({ role: businessMembers.role })
    .from(businessMembers)
    .where(and(eq(businessMembers.businessId, businessId), eq(businessMembers.userId, user.id)))
    .limit(1);
  if (user.role !== "ADMIN" && membership?.role !== "OWNER") {
    return { error: apiError("Only an owner can change team permissions.", 403) };
  }
  return { user };
}

export async function POST(request: Request) {
  try {
    const input = addSchema.parse(await request.json());
    const auth = await requireOwner(input.businessId);
    if ("error" in auth) return auth.error;
    const [target] = await db.select().from(users).where(eq(users.email, input.email.toLowerCase())).limit(1);
    if (!target) return apiError("No TapOrScan account uses that email. Ask them to create a free account first.", 404);
    if (target.status !== "ACTIVE") return apiError("That account is not active.", 403);
    const [existing] = await db
      .select({ id: businessMembers.id })
      .from(businessMembers)
      .where(and(eq(businessMembers.businessId, input.businessId), eq(businessMembers.userId, target.id)))
      .limit(1);
    if (existing) return apiError("That person already has access.", 409);
    await db.insert(businessMembers).values({ businessId: input.businessId, userId: target.id, role: input.role });
    await db.insert(auditLogs).values({ userId: auth.user.id, action: "team.add", entity: "business", entityId: input.businessId, details: { memberId: target.id, role: input.role } });
    return apiOk({ message: `${target.name} added as ${input.role.toLowerCase()}.` }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const input = updateSchema.parse(await request.json());
    const auth = await requireOwner(input.businessId);
    if ("error" in auth) return auth.error;
    const [member] = await db
      .select()
      .from(businessMembers)
      .where(and(eq(businessMembers.id, input.memberId), eq(businessMembers.businessId, input.businessId)))
      .limit(1);
    if (!member) return apiError("Team member not found.", 404);
    if (member.role === "OWNER" && input.role === "STAFF") {
      const owners = await db
        .select({ id: businessMembers.id })
        .from(businessMembers)
        .where(and(eq(businessMembers.businessId, input.businessId), eq(businessMembers.role, "OWNER")));
      if (owners.length <= 1) return apiError("A business must keep at least one owner.", 422);
    }
    await db.update(businessMembers).set({ role: input.role }).where(eq(businessMembers.id, member.id));
    return apiOk({ message: "Role updated." });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const businessId = url.searchParams.get("businessId");
    const memberId = url.searchParams.get("memberId");
    if (!businessId || !memberId) return apiError("businessId and memberId are required.", 400);
    const auth = await requireOwner(businessId);
    if ("error" in auth) return auth.error;
    const [member] = await db
      .select()
      .from(businessMembers)
      .where(and(eq(businessMembers.id, memberId), eq(businessMembers.businessId, businessId)))
      .limit(1);
    if (!member) return apiError("Team member not found.", 404);
    if (member.userId === auth.user.id) return apiError("You cannot remove your own access. Transfer ownership first.", 422);
    if (member.role === "OWNER") {
      const owners = await db
        .select({ id: businessMembers.id })
        .from(businessMembers)
        .where(and(eq(businessMembers.businessId, businessId), eq(businessMembers.role, "OWNER")));
      if (owners.length <= 1) return apiError("A business must keep at least one owner.", 422);
    }
    await db.delete(businessMembers).where(eq(businessMembers.id, member.id));
    return apiOk({ message: "Access removed." });
  } catch (error) {
    return handleApiError(error);
  }
}
