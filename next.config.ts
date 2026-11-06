import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Lesson pictures have a content hash in their names (illustrations/tools/render-plan.ts),
  // so a file never changes: browsers, the CDN and the offline copies can keep it forever.
  async headers() {
    return [
      // The old address (slovko-eight.vercel.app) sends page loads on to slovko.eu (src/proxy.ts);
      // whatever it still answers itself is kept out of search engines, so they don't count it twice.
      {
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/illustrations/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // The service worker (public/sw.js) is checked for a new version on every visit.
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
