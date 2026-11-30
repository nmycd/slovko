import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { isSupabaseConfigured, supabasePublishableKey, supabaseUrl } from "@/lib/env";
import { signInClientOptions } from "./sign-in-key";

async function cookieClient(key: string, headers: Record<string, string> = {}): Promise<SupabaseClient> {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, key, {
    global: { headers },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // The proxy refreshes the session instead.
        }
      },
    },
  });
}

/** Supabase client acting as the signed-in user (reads the auth cookies). */
export async function getSupabaseServer(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null;
  return cookieClient(supabasePublishableKey);
}

/**
 * Supabase client for a route that signs the learner in (an ID token, a code or an email
 * link) and sets the session cookies. Supabase counts it against the learner's address,
 * not Vercel's (sign-in-key.ts). Sign-in calls only, never tables.
 */
export async function getSupabaseSignIn(request: Request): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null;
  const { key, headers } = signInClientOptions(request.headers);
  return cookieClient(key, headers);
}

/** The signed-in user, or null. */
export async function getCurrentUser() {
  const supabase = await getSupabaseServer();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export { getSupabaseAdmin } from "./admin";
