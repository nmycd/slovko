import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  GOOGLE_COOKIE,
  GOOGLE_COOKIE_OPTIONS,
  googleAuthUrl,
  googleWebClient,
  startGoogleSignIn,
} from "@/lib/google-web-sign-in";
import { safeNext } from "@/lib/redirect";
import { getSupabaseServer } from "@/lib/supabase/server";

// GET /auth/google?next=…: the website's "Continue with Google" (the login form links here).
// On slovko.eu, with the web client set up, it goes to Google's sign-in page, which sends
// the learner back to /auth/google/callback (lib/google-web-sign-in.ts). Elsewhere it
// takes Supabase's redirect, which comes back through /auth/callback.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));

  const client = googleWebClient(url.origin);
  if (client) {
    const start = startGoogleSignIn(next);
    (await cookies()).set(GOOGLE_COOKIE, JSON.stringify(start), GOOGLE_COOKIE_OPTIONS);
    return NextResponse.redirect(googleAuthUrl(client, start));
  }

  // Supabase's redirect. The server client keeps PKCE's code verifier in a cookie,
  // where /auth/callback reads it, as it does when the browser starts the sign-in.
  const supabase = await getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${url.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        skipBrowserRedirect: true,
      },
    });
    if (!error && data.url) return NextResponse.redirect(data.url);
    console.error("Google sign-in through Supabase:", error);
  }
  return NextResponse.redirect(new URL(`/login?error=google&next=${encodeURIComponent(next)}`, url.origin));
}
