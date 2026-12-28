import { eq } from "drizzle-orm";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { scanTags } from "@/lib/db/schema";
import { getCurrentUser, isBusinessOwner } from "@/lib/auth";
import { apiError, handleApiError } from "@/lib/api";
import { getSiteUrl } from "@/lib/utils";
import { publicCardUrl } from "@/lib/card-contacts";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Sign in to download QR codes.", 401);
    const { id } = await params;
    const [tag] = await db.select().from(scanTags).where(eq(scanTags.id, id)).limit(1);
    if (!tag) return apiError("Tag not found.", 404);
    if (user.role !== "ADMIN" && !(await isBusinessOwner(user.id, tag.businessId))) return apiError("You do not have access to this tag.", 403);
    const url = publicCardUrl(getSiteUrl(), `/s/${tag.code}`);
    if (!url) return apiError("Set the confirmed public TapOrScan domain before printing tags.", 503);
    const png = await QRCode.toBuffer(url, {
      type: "png",
      width: 1024,
      margin: 4,
      errorCorrectionLevel: "H",
      color: { dark: "#0B1220", light: "#FFFFFF" },
    });
    return new Response(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="taporscan-${tag.code}.png"`,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
