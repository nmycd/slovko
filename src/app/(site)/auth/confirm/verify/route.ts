import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { safeNext } from "@/lib/redirect";
import { getSupabaseSignIn } from "@/lib/supabase/server";

// POST /auth/confirm/verify, from the button on /auth/confirm: verifies the email's
// one-time token and signs the learner in, then continues. Unlike /auth/callback's code,
// the token works in any browser, such as Safari opening a link for an account made in
// the app.

const TYPES: readonly string[] = ["signup", "invite", "magiclink", "recovery", "email", "email_change"];

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const form = await request.formData();
  const tokenHash = String(form.get("token_hash") ?? "");
  const type = String(form.get("type") ?? "");
  const next = safeNext(String(form.get("next") ?? "") || null);

  const supabase = await getSupabaseSignIn(request);
  if (tokenHash && TYPES.includes(type) && supabase) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType });
    // 303: the browser follows with a GET.
    if (!error) return NextResponse.redirect(new URL(next, origin), 303);
    console.error(`Email link (${type}) refused: ${error.code ?? error.status} ${error.message}`);
  }
  // Used already, or replaced: Supabase keeps only an address's newest link, so a second
  // sign-up press or "send again" ends the first email's link.
  return NextResponse.redirect(new URL("/login?error=link", origin), 303);
}
