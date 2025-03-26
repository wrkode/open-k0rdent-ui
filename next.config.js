/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Enable server-side rendering for all pages
  reactStrictMode: true,
  // Remove swcMinify as it's deprecated in Next.js 15
  // swcMinify: true,
  // Configure allowed image domains if needed
  images: {
    domains: [],
  },
  // Configure server to listen on all interfaces
  experimental: {
  },
  // Enable proper host binding
  webpack: (config, { isServer }) => {
    return config;
  }
}

module.exports = nextConfig 