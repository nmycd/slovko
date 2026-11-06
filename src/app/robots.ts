import type { MetadataRoute } from "next";
import { canonicalOrigin } from "@/lib/env";

// /robots.txt. Lessons, grammar and review ask to sign in, so crawlers only meet the
// sign-in page there; the old vercel.app address is kept out by a noindex header instead
// (next.config.ts), since its robots.txt is this same file.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/", "/account"] },
    sitemap: `${canonicalOrigin}/sitemap.xml`,
  };
}
