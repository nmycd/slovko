/** Stands in for the site's own address when a path is resolved: only the origin is compared. */
const SITE = "https://site.invalid";

/**
 * A same-site path to continue to after sign-in, or the fallback. Blocks open redirects.
 * Starting with one "/" isn't enough: browsers read "\" as "/" and drop tabs and line
 * breaks, so "/\example.org" and "/<tab>/example.org" both lead to example.org. So a path
 * with a backslash or a control character is refused (a real one has them
 * percent-encoded), and the rest is resolved as a browser resolves it and must stay on
 * the site. The path goes back as it came, not as resolved: "/.//example.org" stays on
 * the site as written, while its resolved path, "//example.org", would leave it.
 */
export function safeNext(next: string | null | undefined, fallback = "/learn"): string {
  if (!next || !next.startsWith("/") || /[\\\u0000-\u001f\u007f]/.test(next)) return fallback;
  try {
    return new URL(next, SITE).origin === SITE ? next : fallback;
  } catch {
    return fallback;
  }
}
