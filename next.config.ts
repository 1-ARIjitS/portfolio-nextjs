import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets parallel local builds use separate output dirs (e.g. NEXT_DIST_DIR=.next-blog); Vercel uses the default.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Optimize images
  images: {
    formats: ["image/avif", "image/webp"],
    // Default is 60s, so visitors kept hitting cold resizes. When replacing a source image under the
    // same name, run `vercel cache invalidate --srcimg <path>`.
    minimumCacheTTL: 2678400,
  },
  // public/ files are served with max-age=0, so every visit re-checked ~40 icons. Cache for an hour,
  // then serve from cache while refreshing in the background.
  async headers() {
    return ["/icons/:path*", "/logos/:path*", "/images/:path*", "/videos/:path*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=604800" }],
    }));
  },
  // Enable experimental optimizations
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

export default nextConfig;
