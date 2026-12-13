import { getCurrentUser } from "@/lib/auth";
import { apiOk } from "@/lib/api";

export async function GET() {
  const user = await getCurrentUser();
  return apiOk({
    user: user ? { id: user.id, name: user.name, email: user.email, role: user.role } : null,
  });
}
