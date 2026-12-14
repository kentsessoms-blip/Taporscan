import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { businesses, reviewInvitations } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { deliverNotification, reviewInviteUrl } from "@/lib/notifications";

const inviteSchema = z.object({
  businessId: z.string().min(1),
  customerName: z.string().trim().min(2, "Enter the customer's name.").max(120),
  customerEmail: z.string().trim().email("Enter a valid email.").optional().or(z.literal("")),
  customerPhone: z.string().trim().max(40).optional(),
  channel: z.enum(["EMAIL", "SMS", "LINK"]),
});

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to send review invitations.", 401) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
    return { error: apiError("You do not have access to this business.", 403) };
  }
  return { user };
}

export async function GET(request: Request) {
  try {
    const businessId = new URL(request.url).searchParams.get("businessId");
    if (!businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(businessId);
    if ("error" in auth) return auth.error;
    const rows = await db
      .select()
      .from(reviewInvitations)
      .where(eq(reviewInvitations.businessId, businessId))
      .orderBy(desc(reviewInvitations.createdAt))
      .limit(100);
    return apiOk({ invitations: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = inviteSchema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    if (input.channel === "EMAIL" && !input.customerEmail) {
      return apiError("Enter the customer's email address.", 422);
    }
    if (input.channel === "SMS" && !input.customerPhone) {
      return apiError("Enter the customer's mobile number.", 422);
    }
    const [business] = await db
      .select({ id: businesses.id, name: businesses.name })
      .from(businesses)
      .where(and(eq(businesses.id, input.businessId), eq(businesses.status, "ACTIVE")))
      .limit(1);
    if (!business) return apiError("Business not found.", 404);

    const token = nanoid(24);
    const [record] = await db
      .insert(reviewInvitations)
      .values({
        businessId: input.businessId,
        createdBy: auth.user.id,
        customerName: input.customerName,
        customerEmail: input.customerEmail || null,
        customerPhone: input.customerPhone || null,
        channel: input.channel,
        token,
        status: "CREATED",
      })
      .$returningId();
    const link = reviewInviteUrl(token);
    let status: "CREATED" | "SENT" | "FAILED" = "CREATED";
    let deliveryError: string | null = null;
    if (input.channel !== "LINK") {
      const body = `Hi ${input.customerName}, thank you for choosing ${business.name}. Would you share a quick review? It helps other neighbors find trusted local businesses.\n\n${link}`;
      const result = await deliverNotification({
        businessId: input.businessId,
        userId: auth.user.id,
        channel: input.channel,
        kind: "INVITATION",
        recipient: input.channel === "EMAIL" ? input.customerEmail! : input.customerPhone!,
        subject: `How was your experience with ${business.name}?`,
        body,
      });
      status = result.ok ? "SENT" : "FAILED";
      deliveryError = result.error;
      await db
        .update(reviewInvitations)
        .set({
          status,
          sentAt: result.ok ? new Date() : null,
          lastError: deliveryError,
        })
        .where(eq(reviewInvitations.id, record.id));
    }
    return apiOk(
      {
        invitation: { id: record.id, token, link, status, channel: input.channel },
        delivery: deliveryError,
        message:
          status === "SENT"
            ? `Invitation sent to ${input.customerName}.`
            : status === "FAILED"
              ? "Invitation link created, but delivery failed. Copy the link and share it directly."
              : "Invitation link created. Copy it or share it with your customer.",
      },
      201,
    );
  } catch (error) {
    return handleApiError(error);
  }
}
