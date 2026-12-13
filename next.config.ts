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
  // public/ files are served with max-age=0, so every visit re-checked ~40 icons. Cache for a week, then
  // serve from cache while refreshing in the background (names are not hashed, so not immutable).
  async headers() {
    return ["/icons/:path*", "/logos/:path*", "/images/:path*", "/videos/:path*", "/fx/:path*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
    }));
  },
  // Enable experimental optimizations
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
    // the one small Tailwind sheet goes into the HTML, so the first paint waits on no CSS request
    inlineCss: true,
  },
};

export default nextConfig;
