import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,

  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
    ],
    // Removed specific device/image sizes and cache TTL since unoptimized makes them unused
  },
};

export default nextConfig;
