import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  GOOGLE_COOKIE,
  googleCookieOptions,
  googleIdToken,
  googleWebClient,
  readGoogleSignIn,
} from "@/lib/google-web-sign-in";
import { safeNext } from "@/lib/redirect";
import { getSupabaseSignIn } from "@/lib/supabase/server";

// GET /auth/google/callback?code&state: where Google sends the learner back after
// "Continue with Google" (auth/google). Checks the state against the
// cookie, trades the code for an ID token, and signs in with it at Supabase, which
// sets the session cookies; then continues where sign-in meant to.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const store = await cookies();
  const saved = readGoogleSignIn(store.get(GOOGLE_COOKIE)?.value);
  store.set(GOOGLE_COOKIE, "", { ...googleCookieOptions(url.origin), maxAge: 0 });

  const next = safeNext(saved?.next);
  const back = (error?: string) =>
    NextResponse.redirect(
      new URL(`/login?${error ? `error=${error}&` : ""}next=${encodeURIComponent(next)}`, url.origin),
    );

  // The learner closed Google's page or said no: back to sign-in, nothing to report.
  if (url.searchParams.get("error") === "access_denied") return back();

  const code = url.searchParams.get("code");
  const client = googleWebClient(url.origin);
  const supabase = await getSupabaseSignIn(request);
  if (!code || !saved || url.searchParams.get("state") !== saved.state || !client || !supabase) {
    console.error(
      `Google sign-in refused: ${url.searchParams.get("error") ?? (!saved ? "no cookie" : !code ? "no code" : "state or setup")}`,
    );
    return back("google");
  }

  try {
    const token = await googleIdToken(client, code, saved.verifier);
    const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token, nonce: saved.nonce });
    if (error) throw error;
  } catch (error) {
    console.error("Google sign-in:", error);
    return back("google");
  }
  return NextResponse.redirect(new URL(next, url.origin));
}
