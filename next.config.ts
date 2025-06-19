import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  reactStrictMode: true,
  images: {
    domains: []
  },
  turbopack: {
    rules: {
      // Configure any Turbopack-specific rules here
    }
  }
};

export default nextConfig;
