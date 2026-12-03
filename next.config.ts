
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  poweredByHeader: false,
  compress: true,

  images: {
    // Deliver modern, smaller image formats when supported.
    formats: ["image/avif", "image/webp"],

    // Cache optimized images to avoid repeatedly processing them.
    minimumCacheTTL: 60 * 60 * 24 * 30,

    // Screen sizes used by responsive product and collection images.
    deviceSizes: [
      360,
      390,
      430,
      540,
      640,
      750,
      828,
      1080,
      1200,
      1440,
      1920,
      2048,
    ],

    // Smaller sizes for thumbnails and compact image components.
    imageSizes: [
      16,
      32,
      48,
      64,
      96,
      128,
      256,
      384,
    ],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
    ],
  },
};

export default nextConfig;
