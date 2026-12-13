import { NextResponse } from "next/server";
import { mediaType, readMedia } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  const { key } = await params;
  const name = key.join("/");
  try {
    const file = await readMedia(name);
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": mediaType(name),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
