import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { safeNext } from "@/lib/redirect";
import { getSupabaseServer } from "@/lib/supabase/server";

// Where the links in Slovko's sign-in emails lead (lib/email/auth-email.ts):
// verifies the one-time token and signs the learner in, then continues.
// Unlike /auth/callback's code, the token works in any browser, such as Safari
// opening a link for an account made in the app.

const TYPES: readonly string[] = ["signup", "invite", "magiclink", "recovery", "email", "email_change"];

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const next = safeNext(url.searchParams.get("next"));

  const supabase = await getSupabaseServer();
  if (tokenHash && type && TYPES.includes(type) && supabase) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType });
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL("/login?error=auth", url.origin));
}
