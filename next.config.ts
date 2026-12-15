import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["sharp", "mysql2", "bcryptjs"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      {
        source: "/store",
        destination: "/#review-stand",
        permanent: true,
      },
      {
        source: "/store/:path*",
        destination: "/#review-stand",
        permanent: true,
      },
    ];
  },
  poweredByHeader: false,
};

export default nextConfig;
