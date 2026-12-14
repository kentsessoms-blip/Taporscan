import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`login:${clientIp(request)}`, 12, 15 * 60 * 1000);
    if (!limit.allowed) return apiError("Too many sign-in attempts. Wait a few minutes.", 429);
    const input = loginSchema.parse(await request.json());
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, input.email))
      .limit(1);
    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      return apiError("Email or password is incorrect.", 401);
    }
    if (user.status !== "ACTIVE") return apiError("This account is suspended.", 403);
    if (user.isDemo && process.env.NODE_ENV === "production" && process.env.DEMO_MODE !== "true") {
      return apiError("This is a demonstration account. Create your own account or contact the administrator.", 403);
    }

    await setSessionCookie(user);
    return apiOk({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      next: user.role === "ADMIN" ? "/admin" : "/dashboard",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
