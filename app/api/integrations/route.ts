import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditLogs, platformIntegrations } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { getIntegrationPlatform, integrationApiConfigured } from "@/lib/integrations";

const linkSchema = z.object({
  businessId: z.string().min(1),
  platform: z.string().min(1),
  accountName: z.string().trim().max(160).optional(),
  accountUrl: z.string().trim().url("Enter the full https:// listing URL.").max(500),
});

const disconnectSchema = z.object({
  businessId: z.string().min(1),
  platform: z.string().min(1),
});

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to manage integrations.", 401) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
    return { error: apiError("You do not have access to this business.", 403) };
  }
  return { user };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const businessId = url.searchParams.get("businessId");
    if (!businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(businessId);
    if ("error" in auth) return auth.error;
    const rows = await db
      .select()
      .from(platformIntegrations)
      .where(eq(platformIntegrations.businessId, businessId));
    return apiOk({ integrations: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = linkSchema.parse(await request.json());
    const platform = getIntegrationPlatform(input.platform);
    if (!platform) return apiError("Unsupported platform.", 422);
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    if (integrationApiConfigured(platform)) {
      return apiError(
        "API authorization is configured. Use the authorized-connection flow instead of a manual listing link.",
        409,
      );
    }

    const [existing] = await db
      .select()
      .from(platformIntegrations)
      .where(
        and(
          eq(platformIntegrations.businessId, input.businessId),
          eq(platformIntegrations.platform, platform.key),
        ),
      )
      .limit(1);
    const values = {
      status: "CONNECTED" as const,
      accountName: input.accountName || platform.name,
      accountUrl: input.accountUrl,
      scopes: "manual_listing",
      lastSyncedAt: null,
      syncError: null,
    };
    if (existing) {
      await db.update(platformIntegrations).set(values).where(eq(platformIntegrations.id, existing.id));
    } else {
      await db.insert(platformIntegrations).values({
        businessId: input.businessId,
        platform: platform.key,
        ...values,
      });
    }
    await db.insert(auditLogs).values({
      userId: auth.user.id,
      action: "integration.manual_link",
      entity: "business",
      entityId: input.businessId,
      details: { platform: platform.key },
    });
    return apiOk({
      message: `${platform.name} listing linked. Manual links keep the platform in your Review HQ but do not import ratings automatically.`,
      apiConfigured: false,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const input = disconnectSchema.parse(await request.json());
    const auth = await authorize(input.businessId);
    if ("error" in auth) return auth.error;
    await db
      .delete(platformIntegrations)
      .where(
        and(
          eq(platformIntegrations.businessId, input.businessId),
          eq(platformIntegrations.platform, input.platform),
        ),
      );
    return apiOk({ message: "Platform disconnected." });
  } catch (error) {
    return handleApiError(error);
  }
}
