// Public config (inlined into the client bundle). Every service is optional
// in development: without Supabase the app runs in guest mode, without
// ElevenLabs it falls back to the browser's speech synthesis.

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

/** Testing switch: every lesson opens, ignoring lesson order and Premium. Never set it in production. */
export const unlockAllLessons = process.env.NEXT_PUBLIC_UNLOCK_ALL_LESSONS === "true";

/**
 * The tester phase (from October 2026): every signed-in account gets dev mode and Premium,
 * without touching its record (not in the phone app, where App Review signs in and buys through the App Store), so app_metadata.dev keeps marking the real
 * developers (the analytics leave those out, ANALYTICS.md) and is_premium the paying
 * learners. Ended 2026-12-01, the owner's call, so a new account meets the store as a buyer
 * does (DEBT.md, "End the tester phase"); true brings it back.
 */
export const everyoneTests = false;

/**
 * The address search engines should know the site by: canonical links, the sitemap and
 * robots.txt. Always the production domain, even in development and on the old
 * slovko-eight.vercel.app address (which next.config.ts marks noindex).
 */
export const canonicalOrigin = "https://slovko.eu";

/** Absolute site URL for redirects (Stripe, auth emails). */
export function siteUrl(request?: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  return request ? new URL(request.url).origin : "http://localhost:3000";
}
