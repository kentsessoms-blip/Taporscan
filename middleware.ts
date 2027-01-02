import { NextResponse, type NextRequest } from "next/server";

const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>TapOrScan | Coming Soon</title>
<style>
body{margin:0;background:radial-gradient(ellipse at top,#123750,#071320 72%);color:#fff;font:18px/1.6 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center}
main{padding:2rem}strong{font-size:1.6rem;letter-spacing:-.05em}span{color:#55ead3}
h1{font-size:clamp(2.5rem,9vw,6rem);line-height:1.1;letter-spacing:-.06em;margin:.5em 0 .25em}
p{color:#c3d5e4;margin:auto;max-width:32ch}
</style></head><body><main><strong>Tap<span>Or</span>Scan</strong>
<h1>Coming Soon</h1><p>We’re getting TapOrScan ready for launch. Please check back soon.</p>
</main></body></html>`;

export function middleware(request: NextRequest) {
  // Keep local development and the container readiness probe available.
  if (process.env.NODE_ENV === "development" ||
      process.env.TAPORSCAN_MAINTENANCE === "off" ||
      request.nextUrl.pathname === "/api/health") {
    return NextResponse.next();
  }
  const api = request.nextUrl.pathname.startsWith("/api/");
  return new NextResponse(api ? JSON.stringify({error:"Maintenance"}) : page, {
    status: 503,
    headers: {
      "Content-Type": api ? "application/json" : "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Retry-After": "3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
