import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // View-report screenshots go through a server action (3 MB cap in lib/platforms.ts, plus form overhead).
  experimental: { serverActions: { bodySizeLimit: "3.5mb" } },
  async redirects() {
    return [
      { source: "/creator", destination: "/creator/dashboard", permanent: false },
      { source: "/brand", destination: "/brand/dashboard", permanent: false },
    ];
  },
};

export default nextConfig;
