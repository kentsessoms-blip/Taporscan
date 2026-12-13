import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { apiError, apiOk, clientIp, handleApiError, rateLimit } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`register:${clientIp(request)}`, 8, 60 * 60 * 1000);
    if (!limit.allowed) return apiError("Too many attempts. Try again later.", 429);
    const input = registerSchema.parse(await request.json());
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, input.email))
      .limit(1);
    if (existing) return apiError("An account with that email already exists.", 409);

    const [record] = await db
      .insert(users)
      .values({
        name: input.name,
        email: input.email,
        passwordHash: await hashPassword(input.password),
      })
      .$returningId();

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, record.id))
      .limit(1);
    if (!user) return apiError("Could not create the account.", 500);

    await setSessionCookie(user);
    return apiOk({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      next: "/dashboard",
    }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
