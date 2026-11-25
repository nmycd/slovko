// Sign-in with Google and Apple inside the app (MOBILE.md, "Sign-in"). Google refuses its
// sign-in page in web views, so the app asks the phone instead (the SocialLogin plugin,
// @capgo/capacitor-social-login, in the shell) and hands Supabase the ID token it returns.
// Apple's guidelines then require Sign in with Apple beside it (4.8). In a browser, and in
// a shell without the plugin, `nativeProviders()` is empty and the login form keeps its
// web ways.

import type { SupabaseClient } from "@supabase/supabase-js";
import { currentPlatform, nativePlugin } from "@/lib/platform";

/**
 * The iOS OAuth client in Google Cloud (MOBILE.md, "Setting up sign-in"), not a secret.
 * Its reversed form must be a URL scheme in ios/App/App/Info.plist (`npm run -s
 * app:check`). Empty, the app offers Apple only.
 */
export const GOOGLE_IOS_CLIENT_ID: string = "974006441459-986e1qk6hmd3pfkm168c9iohl2ecm45b.apps.googleusercontent.com";

export type NativeProvider = "apple" | "google";

// The plugin's methods we use.
type SocialLogin = {
  initialize(options: {
    apple?: { clientId: string };
    google?: { iOSClientId: string; mode: "online" };
  }): Promise<void>;
  login(options: {
    provider: NativeProvider;
    options: { scopes: string[]; nonce: string };
  }): Promise<{
    // Apple's one-time authorization code comes as `accessToken.token` (the plugin's
    // default, legacy mode, which `initialize` keeps).
    result: { idToken?: string | null; accessToken?: { token?: string } | null };
  }>;
};

const socialLogin = () => nativePlugin<SocialLogin>("SocialLogin");

let providers: NativeProvider[] | undefined;

/** What this app can sign in with natively, Apple first; none in a browser. It never changes while the page is open. */
export function nativeProviders(): NativeProvider[] {
  providers ??=
    currentPlatform() === "ios" && socialLogin() ? (GOOGLE_IOS_CLIENT_ID ? ["apple", "google"] : ["apple"]) : [];
  return providers;
}

let ready: Promise<void> | null = null;

/** The plugin, set up once per page. */
async function readyPlugin(): Promise<SocialLogin> {
  const plugin = socialLogin();
  if (!plugin) throw new Error("Native sign-in isn't available");
  ready ??= plugin
    .initialize({
      apple: { clientId: "com.slovko.app" },
      ...(GOOGLE_IOS_CLIENT_ID ? { google: { iOSClientId: GOOGLE_IOS_CLIENT_ID, mode: "online" as const } } : {}),
    })
    .catch((error) => {
      ready = null;
      throw error;
    });
  await ready;
  return plugin;
}

const cancelled = (error: unknown) => (error as { code?: string }).code === "USER_CANCELLED";

/**
 * Signs in through the phone's own sheet. Resolves false when the learner closes it,
 * throws when sign-in fails.
 */
export async function signInNatively(supabase: SupabaseClient, provider: NativeProvider): Promise<boolean> {
  const plugin = await readyPlugin();

  // The provider signs the nonce's hash into the token; Supabase hashes the nonce it's
  // given and compares, so a token can't be replayed.
  const nonce = randomNonce();
  let idToken: string | null | undefined;
  try {
    const { result } = await plugin.login({
      provider,
      options: { scopes: provider === "apple" ? ["email", "name"] : ["email", "profile"], nonce: await sha256(nonce) },
    });
    idToken = result.idToken;
  } catch (error) {
    if (cancelled(error)) return false;
    throw error;
  }
  if (!idToken) throw new Error(`No ID token from ${provider}`);
  const { error } = await supabase.auth.signInWithIdToken({ provider, token: idToken, nonce });
  if (error) throw error;
  return true;
}

/**
 * Apple's one-time code for this app, from its sheet (the learner confirms with their Apple
 * ID), for revoking Sign in with Apple when the account is deleted (lib/apple-revoke).
 * Null when the learner closes the sheet; throws when it fails.
 */
export async function appleCodeNatively(): Promise<string | null> {
  const plugin = await readyPlugin();
  try {
    const { result } = await plugin.login({
      provider: "apple",
      options: { scopes: [], nonce: await sha256(randomNonce()) },
    });
    const code = result.accessToken?.token;
    if (!code) throw new Error("No authorization code from Apple");
    return code;
  } catch (error) {
    if (cancelled(error)) return null;
    throw error;
  }
}

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

function randomNonce(): string {
  return hex(crypto.getRandomValues(new Uint8Array(32)));
}

async function sha256(text: string): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))));
}
