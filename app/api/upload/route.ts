import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { saveImage } from "@/lib/uploads";
import { apiError, apiOk, handleApiError } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to upload images.", 401);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return apiError("Choose an image to upload.", 422);
    const businessId = String(form.get("businessId") ?? "") || undefined;
    if (businessId && user.role !== "ADMIN" && !(await isBusinessOwner(user.id, businessId))) {
      return apiError("You do not have access to this business.", 403);
    }
    const alt = String(form.get("alt") ?? "") || undefined;
    const media = await saveImage(file, { userId: user.id, businessId, alt });
    return apiOk(media, 201);
  } catch (error) {
    if (error instanceof Error && /Upload|Images|smaller/.test(error.message)) {
      return apiError(error.message, 422);
    }
    return handleApiError(error);
  }
}
