import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@adans/shared", "@adans/database", "@adans/core"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
