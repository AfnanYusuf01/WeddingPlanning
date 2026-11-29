import type { NextConfig } from "next";
import { getPreviewSecurityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  transpilePackages: ["@adans/shared", "@adans/database", "@adans/core"],
  images: {
    unoptimized: true,
  },
  async headers() {
    const previewHeaders = getPreviewSecurityHeaders();
    return [
      {
        source: "/preview/:path*",
        headers: previewHeaders,
      },
      {
        source: "/dev/preview/:path*",
        headers: previewHeaders,
      },
    ];
  },
};

export default nextConfig;
