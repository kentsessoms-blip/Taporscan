import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, handleApiError } from "@/lib/api";
import { updateManagedTag, TagLifecycleError } from "@/lib/tag-lifecycle";

const updateSchema = z.object({
  active: z.boolean().optional(),
  label: z.string().trim().min(1).max(120).optional(),
  destination: z.enum(["PROFILE", "REVIEW", "CARD"]).optional(),
  markLost: z.literal(true).optional(),
}).strict();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to manage tags.", 401);
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return apiError("JSON required.", 415);
    const { id } = await params;
    const input = updateSchema.parse(await request.json());
    const response = apiOk(await updateManagedTag(user.id, id, input));
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    if (error instanceof TagLifecycleError) return apiError(error.message, error.status);
    return handleApiError(error);
  }
}
