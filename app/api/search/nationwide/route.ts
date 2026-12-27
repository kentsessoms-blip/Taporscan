import { z } from "zod";
import { apiError, clientIp, rateLimit } from "@/lib/api";
import { resolveDirectorySearch } from "@/lib/directory-location";
import { nationwideDiscovery } from "@/lib/nationwide-discovery";

const query = z.object({
  service: z.string().trim().min(2).max(500),
  country: z.string().max(3).default("ALL"),
  where: z.string().trim().max(160),
});

export async function POST(request: Request) {
  if (!rateLimit("nationwide:" + clientIp(request), 40, 60 * 60 * 1000).allowed)
    return apiError("Please try again later.", 429);
  const input = query.safeParse(await request.json().catch(() => null));
  if (!input.success) return apiError("Check the search fields.", 422);
  const { loc } = resolveDirectorySearch(input.data);
  if (loc.error) return apiError(loc.error, 422);
  try {
    return Response.json(await nationwideDiscovery(input.data.service, loc), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch { return apiError("Outside search is temporarily unavailable.", 502); }
}
