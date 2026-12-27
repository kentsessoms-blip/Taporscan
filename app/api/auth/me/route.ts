import { getCurrentUser } from "@/lib/auth";
import { apiOk, handleApiError } from "@/lib/api";
import { ensureTapMemberId } from "@/lib/tap-members";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const response = apiOk({
      user: user ? { id: user.id, name: user.name, email: user.email, role: user.role, memberId: await ensureTapMemberId(user.id) } : null,
    });
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
