import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets parallel local builds use separate output dirs (e.g. NEXT_DIST_DIR=.next-blog); Vercel uses the default.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // public/ files are served with max-age=0, so every visit re-checked them. Cache pictures for a week, then
  // serve from cache while refreshing in the background (names are not hashed, so not immutable).
  async headers() {
    const cache = (source: string, value: string) => ({ source, headers: [{ key: "Cache-Control", value }] });
    return [
      cache("/images/:path*", "public, max-age=604800, stale-while-revalidate=2592000"),
      // these addresses change with their contents (scripts/photos, scripts/logos and VideoFigure)
      ...["/images/photos/:path*", "/logos/:path*", "/videos/:path*"].map((source) =>
        cache(source, "public, max-age=31536000, immutable")
      ),
    ];
  },
  // photos are resized ahead of time (scripts/photos), so the server's own image resizer stays closed
  images: { unoptimized: true },
  // Enable experimental optimizations
  experimental: {
    optimizePackageImports: ["lucide-react"],
    // the one small Tailwind sheet goes into the HTML, so the first paint waits on no CSS request
    inlineCss: true,
  },
};

export default nextConfig;
