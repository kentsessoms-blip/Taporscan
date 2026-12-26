import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { apiError, apiOk, rateLimit } from "@/lib/api";
import { ecosystem, gatewayConfigured } from "@/lib/ecosystem";

export const runtime = "nodejs";
const address = z.string().trim().min(5).max(240).regex(/^[^@\u0000-\u001f]+$/);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return apiError("Sign in to check a business address.", 401);
  if (!gatewayConfigured()) return apiError("Address lookup is unavailable. You can still enter the address manually.", 503);
  if (!rateLimit(`address:${user.id}`, 20, 3_600_000).allowed) return apiError("Please try again later.", 429);
  const q = address.safeParse((await request.json().catch(() => null))?.q);
  if (!q.success) return apiError("Enter a street address and city.", 422);
  try {
    const { match } = await ecosystem("here.geocode", { q: q.data }, user.id);
    // An address suggestion is never used as proof of ownership or stored automatically.
    return apiOk({ label: match?.kind === "houseNumber" ? match.label : null });
  } catch {
    return apiError("HERE address lookup is unavailable. You can still enter the address manually.", 503);
  }
}
