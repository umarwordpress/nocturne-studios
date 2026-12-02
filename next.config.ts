import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/creator", destination: "/creator/dashboard", permanent: false },
      { source: "/brand", destination: "/brand/dashboard", permanent: false },
    ];
  },
};

export default nextConfig;
