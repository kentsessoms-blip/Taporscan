import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { businessMembers, notifications, users } from "@/lib/db/schema";
import { appUrl } from "@/lib/stripe";

export type NotificationKind = "REVIEW_ALERT" | "INVITATION" | "REPORT" | "LEAD_ALERT";
export type NotificationChannel = "EMAIL" | "SMS" | "IN_APP";

type DeliveryInput = {
  businessId?: string | null;
  userId?: string | null;
  channel: NotificationChannel;
  kind: NotificationKind;
  recipient: string;
  subject?: string;
  body: string;
};

export type DeliveryResult = {
  id: string;
  ok: boolean;
  provider: string | null;
  error: string | null;
};

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function smsConfigured() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER,
  );
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function record(
  input: DeliveryInput,
  status: "PENDING" | "SENT" | "FAILED",
  provider: string | null,
  providerId: string | null,
  error: string | null,
) {
  const [row] = await db
    .insert(notifications)
    .values({
      businessId: input.businessId ?? null,
      userId: input.userId ?? null,
      channel: input.channel,
      kind: input.kind,
      recipient: input.recipient,
      subject: input.subject,
      body: input.body,
      status,
      provider,
      providerId,
      error,
      sentAt: status === "SENT" ? new Date() : null,
    })
    .$returningId();
  return row.id;
}

export async function deliverNotification(input: DeliveryInput): Promise<DeliveryResult> {
  if (input.channel === "IN_APP") {
    const id = await record(input, "SENT", "internal", null, null);
    return { id, ok: true, provider: "internal", error: null };
  }

  if (input.channel === "EMAIL") {
    if (!emailConfigured()) {
      const error = "Email delivery is not configured. Set RESEND_API_KEY and EMAIL_FROM.";
      const id = await record(input, "FAILED", "resend", null, error);
      return { id, ok: false, provider: "resend", error };
    }
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM,
          to: [input.recipient],
          subject: input.subject ?? "A message from TapOrScan",
          text: input.body,
          html: `<div style="font-family:Inter,Arial,sans-serif;line-height:1.65;color:#111827;max-width:560px;margin:0 auto;padding:28px"><p>${escapeHtml(input.body).replaceAll("\n", "<br />")}</p><hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0" /><p style="font-size:12px;color:#6b7280">TapOrScan · All Your Business Reviews. One Powerful Platform.</p></div>`,
          ...(process.env.EMAIL_REPLY_TO ? { reply_to: process.env.EMAIL_REPLY_TO } : {}),
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as { id?: string; message?: string };
      if (!response.ok) {
        const error = payload.message ?? `Email provider returned ${response.status}.`;
        const id = await record(input, "FAILED", "resend", null, error);
        return { id, ok: false, provider: "resend", error };
      }
      const id = await record(input, "SENT", "resend", payload.id ?? null, null);
      return { id, ok: true, provider: "resend", error: null };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Email delivery failed.";
      const id = await record(input, "FAILED", "resend", null, message);
      return { id, ok: false, provider: "resend", error: message };
    }
  }

  if (!smsConfigured()) {
    const error = "SMS delivery is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER.";
    const id = await record(input, "FAILED", "twilio", null, error);
    return { id, ok: false, provider: "twilio", error };
  }

  try {
    const sid = process.env.TWILIO_ACCOUNT_SID!;
    const token = process.env.TWILIO_AUTH_TOKEN!;
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        To: input.recipient,
        From: process.env.TWILIO_FROM_NUMBER!,
        Body: input.body,
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as { sid?: string; message?: string };
    if (!response.ok) {
      const error = payload.message ?? `SMS provider returned ${response.status}.`;
      const id = await record(input, "FAILED", "twilio", null, error);
      return { id, ok: false, provider: "twilio", error };
    }
    const id = await record(input, "SENT", "twilio", payload.sid ?? null, null);
    return { id, ok: true, provider: "twilio", error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "SMS delivery failed.";
    const id = await record(input, "FAILED", "twilio", null, message);
    return { id, ok: false, provider: "twilio", error: message };
  }
}

export async function businessOwnerRecipient(businessId: string) {
  const [row] = await db
    .select({ userId: users.id, email: users.email })
    .from(businessMembers)
    .innerJoin(users, eq(users.id, businessMembers.userId))
    .where(and(eq(businessMembers.businessId, businessId), eq(businessMembers.role, "OWNER")))
    .limit(1);
  return row ?? null;
}

export function reviewInviteUrl(token: string) {
  return `${appUrl()}/review/${token}`;
}

export async function sendReviewAlert(input: {
  businessId: string;
  businessName: string;
  rating: number;
  authorName: string;
  reviewBody: string;
}) {
  const owner = await businessOwnerRecipient(input.businessId);
  if (!owner) return null;
  return deliverNotification({
    businessId: input.businessId,
    userId: owner.userId,
    channel: "EMAIL",
    kind: "REVIEW_ALERT",
    recipient: owner.email,
    subject: `${input.rating}-star review for ${input.businessName}`,
    body: `${input.authorName} left a ${input.rating}-star review for ${input.businessName}.\n\n"${input.reviewBody.slice(0, 400)}"\n\nOpen your Review HQ to reply: ${appUrl()}/dashboard/reviews`,
  });
}
