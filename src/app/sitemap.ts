import type { MetadataRoute } from "next";
import { canonicalOrigin } from "@/lib/env";

// /sitemap.xml: the pages anyone can open, each with its canonical address. Lessons and
// grammar need an account, and the mock exams are noindex (app/test/[id]).
const PAGES = ["/", "/learn", "/learn/a2", "/learn/b1", "/learn/resources", "/pricing", "/contact", "/privacy", "/terms", "/refunds"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: path === "/" ? canonicalOrigin : `${canonicalOrigin}${path}` }));
}
