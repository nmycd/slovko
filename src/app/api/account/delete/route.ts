import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { isAppleSubscription } from "@/lib/app-store-sync";
import { revokeAppleSignIn } from "@/lib/apple-revoke";
import { getStripe } from "@/lib/stripe";
import { getCurrentUser, getSupabaseAdmin } from "@/lib/supabase/server";

// POST /api/account/delete  { confirm: "delete", appleCode? }: the signed-in learner deletes
// their own account (Account → Delete account, on the site and in the app; Apple asks for it
// inside the app, guideline 5.1.1(v)). A Stripe subscription is cancelled first, so nothing
// bills a deleted account. An account that signs in with Apple, deleted in the app, brings
// a one-time code from Apple's sheet, and its Sign in with Apple is revoked (lib/apple-revoke;
// a failure there doesn't stop the deletion). Then the user goes, and every table that points
// at them goes too (`on delete cascade`; a contact message keeps its text without the
// account). Courses bought once go with the account.

const ENDED: readonly string[] = ["canceled", "incomplete_expired"];

export async function POST(request: Request) {
  const { confirm, appleCode } = (await request.json().catch(() => ({}))) as { confirm?: string; appleCode?: unknown };
  if (confirm !== "delete") return NextResponse.json({ error: "Not confirmed" }, { status: 400 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "Supabase isn't configured" }, { status: 500 });

  const { data: subs, error } = await admin.from("subscriptions").select("id, status").eq("user_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  // Stripe's, which we can cancel; an App Store subscription only its owner can, in the App
  // Store (Profile's delete card says so).
  const running = (subs ?? []).filter((s) => !ENDED.includes(s.status as string) && !isAppleSubscription(s.id as string));
  if (running.length > 0) {
    const stripe = getStripe();
    if (!stripe) return NextResponse.json({ error: "Payments aren't configured" }, { status: 500 });
    for (const sub of running) {
      try {
        await stripe.subscriptions.cancel(sub.id as string);
      } catch (err) {
        // Gone at Stripe already (say, a test-mode subscription once live keys are in).
        if ((err as Stripe.errors.StripeError).code !== "resource_missing") {
          console.error("Account deletion: cancelling", sub.id, err);
          return NextResponse.json({ error: "The subscription couldn't be cancelled. Try again." }, { status: 502 });
        }
      }
    }
  }

  const apple = user.identities?.find((identity) => identity.provider === "apple");
  const appleUserId = (apple?.identity_data?.sub as string | undefined) ?? apple?.id;
  if (appleUserId && typeof appleCode === "string" && appleCode) {
    try {
      const outcome = await revokeAppleSignIn(appleCode, appleUserId);
      if (outcome !== "revoked") console.error("Account deletion: Sign in with Apple not revoked:", outcome);
    } catch (err) {
      console.error("Account deletion: revoking Sign in with Apple", err);
    }
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("Account deletion:", deleteError);
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
