/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: { unoptimized: true },
  // The app was called Jarvis Desktop Assistant until December 2026.
  async redirects() {
    return [
      { source: '/jarvis-demo', destination: '/arc-demo/', permanent: true },
      { source: '/jarvis-demo/:path*', destination: '/arc-demo/:path*', permanent: true },
    ];
  },
};

module.exports = nextConfig;
