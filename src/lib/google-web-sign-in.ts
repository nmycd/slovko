import { createHash, randomBytes } from "node:crypto";
import { canonicalOrigin } from "@/lib/env";

// "Continue with Google" on the website, through slovko.eu's own redirect
// (auth/google, then auth/google/callback) instead of Supabase's.
// Google names the address it sends the learner back to: with Supabase's redirect
// its screen said "continue to <ref>.supabase.co". Ours sends them back to slovko.eu,
// trades Google's code for an ID token, and hands the token to Supabase
// (signInWithIdToken), as the app does with the phone's own sheet (native-sign-in.ts).
// It needs the web OAuth client "slovko web" in the Google Cloud project "slovko"
// (GOOGLE_WEB_CLIENT_ID and GOOGLE_WEB_CLIENT_SECRET), whose redirect URIs are
// https://slovko.eu/auth/google/callback and http://localhost:3000/auth/google/callback,
// and its ID among the Client IDs of Supabase's Google provider. Supabase's own
// Google redirect isn't used: that client doesn't list Supabase's callback, so that
// supabase.co stays off the project's authorized domains. Anywhere else (preview
// deploys, a copy without the variables) Google sign-in reports that it didn't work.

export type GoogleWebClient = { id: string; secret: string; redirectUri: string };

/** Where Google may send the learner back: the site, and `next dev` on this machine. */
function registered(origin: string): boolean {
  return origin === canonicalOrigin || (process.env.NODE_ENV !== "production" && origin === "http://localhost:3000");
}

/** The web OAuth client, when Google can send this request's learner back here. */
export function googleWebClient(origin: string): GoogleWebClient | null {
  const id = process.env.GOOGLE_WEB_CLIENT_ID;
  const secret = process.env.GOOGLE_WEB_CLIENT_SECRET;
  if (!id || !secret || !registered(origin)) return null;
  return { id, secret, redirectUri: `${origin}/auth/google/callback` };
}

/** Holds state, nonce and code verifier between the two routes, ten minutes at most. */
export const GOOGLE_COOKIE = "google_sign_in";
export function googleCookieOptions(origin: string) {
  return {
    httpOnly: true,
    // Plain http on localhost; Safari drops a Secure cookie there.
    secure: origin.startsWith("https:"),
    // Google's redirect back is a top-level GET from another site, which "lax" lets through.
    sameSite: "lax" as const,
    path: "/auth/google",
    maxAge: 600,
  };
}

export type GoogleSignInStart = { state: string; nonce: string; verifier: string; next: string };

export function startGoogleSignIn(next: string): GoogleSignInStart {
  return {
    state: randomBytes(16).toString("base64url"),
    nonce: randomBytes(32).toString("hex"),
    verifier: randomBytes(32).toString("base64url"),
    next,
  };
}

/** Google's sign-in page for this attempt. */
export function googleAuthUrl(client: GoogleWebClient, start: GoogleSignInStart): string {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: client.id,
    redirect_uri: client.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state: start.state,
    // Google signs this into the ID token; Supabase hashes the nonce it's given and
    // compares, so a token can't be replayed.
    nonce: createHash("sha256").update(start.nonce).digest("hex"),
    code_challenge: createHash("sha256").update(start.verifier).digest("base64url"),
    code_challenge_method: "S256",
    access_type: "online",
  }).toString();
  return url.toString();
}

/** What the cookie holds, or null when it's missing or not ours. */
export function readGoogleSignIn(value: string | undefined): GoogleSignInStart | null {
  if (!value) return null;
  try {
    const saved = JSON.parse(value) as Partial<GoogleSignInStart>;
    const { state, nonce, verifier, next } = saved;
    return typeof state === "string" &&
      typeof nonce === "string" &&
      typeof verifier === "string" &&
      typeof next === "string"
      ? { state, nonce, verifier, next }
      : null;
  } catch {
    return null;
  }
}

/** Trades Google's one-time code for the learner's ID token. */
export async function googleIdToken(client: GoogleWebClient, code: string, verifier: string): Promise<string> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: client.id,
      client_secret: client.secret,
      redirect_uri: client.redirectUri,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
    signal: AbortSignal.timeout(8000),
  });
  const body = (await response.json().catch(() => ({}))) as { id_token?: string; error?: string };
  if (!response.ok || !body.id_token) {
    throw new Error(`Google's token exchange: ${response.status} ${body.error ?? "no id_token"}`);
  }
  return body.id_token;
}
