import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  GOOGLE_COOKIE,
  googleAuthUrl,
  googleCookieOptions,
  googleWebClient,
  startGoogleSignIn,
} from "@/lib/google-web-sign-in";
import { safeNext } from "@/lib/redirect";

// GET /auth/google?next=…: the website's "Continue with Google" (the login form links here).
// Goes to Google's sign-in page, which sends the learner back to /auth/google/callback
// (lib/google-web-sign-in.ts).
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));

  const client = googleWebClient(url.origin);
  if (!client) {
    console.error(`Google sign-in isn't set up for ${url.origin}`);
    return NextResponse.redirect(new URL(`/login?error=google&next=${encodeURIComponent(next)}`, url.origin));
  }

  const start = startGoogleSignIn(next);
  (await cookies()).set(GOOGLE_COOKIE, JSON.stringify(start), googleCookieOptions(url.origin));
  return NextResponse.redirect(googleAuthUrl(client, start));
}
