import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  images: {
    domains: [],
  },
  turbopack: {
    rules: {
      // Configure any Turbopack-specific rules here
    },
  },
};

export default nextConfig;
