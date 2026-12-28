import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { businesses, leads } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";
import { businessOwnerRecipient, deliverNotification } from "@/lib/notifications";
import { appUrl } from "@/lib/stripe";

const publicLeadSchema = z.object({
  businessId: z.string().min(1),
  name: z.string().trim().min(2, "Enter your name.").max(120),
  email: z.string().trim().email("Enter a valid email.").max(190).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(10, "Tell the business what you need.").max(2000),
  consent: z.boolean().refine(Boolean, "Please allow the business to contact you."),
});

const updateLeadSchema = z.object({
  id: z.string().min(1),
  businessId: z.string().min(1),
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "WON", "CLOSED"]).optional(),
  notes: z.string().trim().max(4000).optional(),
});

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to manage leads.", 401) };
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
      .from(leads)
      .where(eq(leads.businessId, businessId))
      .orderBy(desc(leads.createdAt))
      .limit(200);
    return apiOk({ leads: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`lead:${clientIp(request)}`, 8, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("Too many requests. Please try again later.", 429);
    const input = publicLeadSchema.parse(await request.json());
    if (!input.email && !input.phone) return apiError("Add an email or phone number so the business can reply.", 422);
    const [business] = await db
      .select({ id: businesses.id, name: businesses.name, status: businesses.status })
      .from(businesses)
      .where(and(eq(businesses.id, input.businessId), eq(businesses.status, "ACTIVE")))
      .limit(1);
    if (!business) return apiError("Business not found.", 404);
    const [record] = await db
      .insert(leads)
      .values({
        businessId: business.id,
        name: input.name,
        email: input.email || null,
        phone: input.phone || null,
        message: input.message,
        source: "CONTACT_FORM",
        consent: input.consent,
      })
      .$returningId();
    const owner = await businessOwnerRecipient(business.id);
    if (owner) {
      await deliverNotification({
        businessId: business.id,
        userId: owner.userId,
        channel: "EMAIL",
        kind: "LEAD_ALERT",
        recipient: owner.email,
        subject: `New customer inquiry for ${business.name}`,
        body: `${input.name} sent a new inquiry.\n\n${input.message}\n\nReply to: ${input.email || input.phone}\n\nOpen your lead inbox: ${appUrl()}/dashboard/leads`,
      }).catch((error) => console.error("Lead alert failed:", error));
    }
    return apiOk({ id: record.id, message: "Your message is on its way. The business will reply directly." }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const input = updateLeadSchema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    const [existing] = await db
      .select({ id: leads.id })
      .from(leads)
      .where(and(eq(leads.id, input.id), eq(leads.businessId, input.businessId)))
      .limit(1);
    if (!existing) return apiError("Lead not found.", 404);
    await db
      .update(leads)
      .set({
        ...(input.status ? { status: input.status } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      })
      .where(and(eq(leads.id, input.id), eq(leads.businessId, input.businessId)));
    return apiOk({ message: "Lead updated." });
  } catch (error) {
    return handleApiError(error);
  }
}
