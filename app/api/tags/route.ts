import { randomBytes } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, scanTags } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { tagSchema } from "@/lib/validation";
import { apiError, apiOk, handleApiError } from "@/lib/api";

async function authorize(businessId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: apiError("Sign in to manage tags.", 401) };
  if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
    return { error: apiError("You do not have access to this business.", 403) };
  }
  return { user };
}

function makeCode() {
  return randomBytes(6).toString("base64url").replace(/[-_]/g, "").slice(0, 9).toUpperCase();
}

export async function GET(request: Request) {
  try {
    const businessId = new URL(request.url).searchParams.get("businessId");
    if (!businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(businessId);
    if (auth.error) return auth.error;
    const tags = await db.select().from(scanTags).where(eq(scanTags.businessId, businessId)).orderBy(desc(scanTags.createdAt));
    return apiOk({ tags });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { businessId?: string };
    if (!body.businessId) return apiError("businessId is required.", 400);
    const auth = await authorize(body.businessId);
    if (auth.error) return auth.error;
    const input = tagSchema.parse(body);
    let code = makeCode();
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const [existing] = await db.select({ id: scanTags.id }).from(scanTags).where(eq(scanTags.code, code)).limit(1);
      if (!existing) break;
      code = makeCode();
    }
    const [record] = await db
      .insert(scanTags)
      .values({ businessId: body.businessId, label: input.label, type: input.type, destination: input.destination, code })
      .$returningId();
    await db.insert(auditLogs).values({ userId: auth.user!.id, action: "tag.created", entity: "scan_tag", entityId: record.id, details: { businessId: body.businessId, code } });
    const [tag] = await db.select().from(scanTags).where(eq(scanTags.id, record.id)).limit(1);
    return apiOk({ tag, message: "Tag created." }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
