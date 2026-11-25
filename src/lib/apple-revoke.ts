// Revoking Sign in with Apple when an account is deleted (/api/account/delete). Apple
// requires it of apps that offer Sign in with Apple (guideline 5.1.1(v)): the learner's
// Apple ID then no longer lists Slovko, and a later sign-in starts afresh. Apple revokes
// a token, and Supabase keeps none, so the app asks Apple's sheet once more for a one-time
// code (appleCodeNatively in lib/native-sign-in), which is traded here for the token.
//
// Server only. Needs APPLE_KEY_ID and APPLE_PRIVATE_KEY (the Sign in with Apple key,
// AuthKey_<key id>.p8, README "Sign in with Apple"); without them nothing is revoked and
// the account is deleted all the same.
import { createPrivateKey, sign } from "node:crypto";

const TEAM_ID = "R4SQ9339PH";
/** The app's own client: the code from its sheet belongs to it (the site's is com.slovko.app.web). */
const APP_CLIENT_ID = "com.slovko.app";
const APPLE = "https://appleid.apple.com";

export type RevokeOutcome = "revoked" | "unconfigured" | "other-apple-id" | "failed";

const base64url = (data: string | Buffer) => Buffer.from(data).toString("base64url");

/**
 * The client secret Apple's token endpoints take: a JWT signed with the Sign in with
 * Apple key (ES256), good for five minutes. Null without the key.
 */
export function appleClientSecret(clientId: string, env = process.env, now = Date.now()): string | null {
  const keyId = env.APPLE_KEY_ID;
  // Vercel keeps a multi-line value as is; a .env file may hold it on one line with \n.
  const pem = env.APPLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!keyId || !pem) return null;
  const iat = Math.floor(now / 1000);
  const head = base64url(JSON.stringify({ alg: "ES256", kid: keyId }));
  const claims = base64url(JSON.stringify({ iss: TEAM_ID, iat, exp: iat + 300, aud: APPLE, sub: clientId }));
  const signature = sign("sha256", Buffer.from(`${head}.${claims}`), {
    key: createPrivateKey(pem),
    dsaEncoding: "ieee-p1363",
  });
  return `${head}.${claims}.${base64url(signature)}`;
}

/** The `sub` claim of an ID token Apple just sent us over TLS (so not checked again). */
function subject(idToken: string | undefined): string | null {
  try {
    const claims = JSON.parse(Buffer.from(idToken!.split(".")[1], "base64url").toString()) as { sub?: string };
    return claims.sub ?? null;
  } catch {
    return null;
  }
}

/**
 * Trades the app's one-time `code` for the learner's tokens and revokes them. Only if they
 * belong to `appleUserId`, the Apple ID the account signs in with: someone who confirms
 * with another Apple ID on the sheet doesn't sign that one out of Slovko.
 */
export async function revokeAppleSignIn(
  code: string,
  appleUserId: string,
  call: typeof fetch = fetch,
): Promise<RevokeOutcome> {
  const secret = appleClientSecret(APP_CLIENT_ID);
  if (!secret) return "unconfigured";
  const post = (path: string, fields: Record<string, string>) =>
    call(`${APPLE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: APP_CLIENT_ID, client_secret: secret, ...fields }),
    });
  const traded = await post("/auth/token", { code, grant_type: "authorization_code" });
  if (!traded.ok) {
    console.error("Apple revoke: trading the code failed", traded.status, await traded.text().catch(() => ""));
    return "failed";
  }
  const tokens = (await traded.json()) as { refresh_token?: string; access_token?: string; id_token?: string };
  if (subject(tokens.id_token) !== appleUserId) return "other-apple-id";
  const [token, hint] = tokens.refresh_token
    ? [tokens.refresh_token, "refresh_token"]
    : [tokens.access_token ?? "", "access_token"];
  const revoked = await post("/auth/revoke", { token, token_type_hint: hint });
  if (!revoked.ok) {
    console.error("Apple revoke: revoking failed", revoked.status, await revoked.text().catch(() => ""));
    return "failed";
  }
  return "revoked";
}
