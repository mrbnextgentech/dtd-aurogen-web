import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "auregon.bravisthemes.com",
      },
    ],
    unoptimized: true,
  },
  // Match WordPress demo URL shape
  trailingSlash: true,
  // Proxy live theme/plugin assets that were not fully downloaded locally
  async rewrites() {
    return [
      {
        source: "/wp-content/uploads/:path*",
        destination: "https://auregon.bravisthemes.com/wp-content/uploads/:path*",
      },
      {
        source: "/wp-content/plugins/:path*",
        destination: "https://auregon.bravisthemes.com/wp-content/plugins/:path*",
      },
      {
        source: "/wp-includes/:path*",
        destination: "https://auregon.bravisthemes.com/wp-includes/:path*",
      },
    ];
  },
};

export default nextConfig;
