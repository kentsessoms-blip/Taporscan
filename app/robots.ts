import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/admin", "/api", "/login", "/register", "/card", "/s/", "/store/cart", "/store/success"],
      },
    ],
    sitemap: base ? `${base}/sitemap.xml` : undefined,
    host: base ?? undefined,
  };
}
