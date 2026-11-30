import { supabasePublishableKey } from "@/lib/env";

/**
 * The key and headers for the Supabase sign-in calls the server makes on a learner's
 * behalf: Google's ID token (auth/google/callback), the code exchange (auth/callback),
 * email links (auth/confirm/verify) and the proxy's session refresh.
 *
 * Supabase limits these per IP address. Made from Vercel, they would all count against
 * Vercel's address, shared by every learner. With the secret key, Supabase reads
 * `Sb-Forwarded-For` instead and counts each learner on their own address. That needs
 * "IP Address Forwarding" turned on in the project (Authentication → Rate Limits;
 * MIGRATION.md, "Rate limits"); until then Supabase ignores the header.
 *
 * Auth calls only: before a session exists, a client holding the secret key has its full
 * rights, so tables are always read through getSupabaseServer().
 */
export function signInClientOptions(requestHeaders: Headers): { key: string; headers: Record<string, string> } {
  const secret = process.env.SUPABASE_SECRET_KEY;
  // Vercel sets x-forwarded-for to the visitor's own address, so a visitor can't forge it.
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  // Supabase forwards only with a secret key (sb_secret_…), never the legacy service_role one.
  if (!secret?.startsWith("sb_secret_") || !ip) return { key: supabasePublishableKey, headers: {} };
  return { key: secret, headers: { "sb-forwarded-for": ip } };
}
