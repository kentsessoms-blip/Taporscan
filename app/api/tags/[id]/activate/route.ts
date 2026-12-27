import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";
import { activateManagedTag, TagLifecycleError } from "@/lib/tag-lifecycle";

const activationSchema = z.object({ secret: z.string().min(32).max(64) }).strict();

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to activate your tag.", 401);
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return apiError("JSON required.", 415);
    const { id } = await params;
    const userLimit = rateLimit(`tag-activate:${user.id}`, 20, 15 * 60_000);
    const tagLimit = rateLimit(`tag-activate:${user.id}:${id}:${clientIp(request)}`, 8, 15 * 60_000);
    if (!userLimit.allowed || !tagLimit.allowed) return apiError("Too many activation attempts. Try later.", 429);
    const input = activationSchema.parse(await request.json());
    const response = apiOk(await activateManagedTag(user.id, id, input.secret));
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    if (error instanceof TagLifecycleError) return apiError(error.message, error.status);
    return handleApiError(error);
  }
}
