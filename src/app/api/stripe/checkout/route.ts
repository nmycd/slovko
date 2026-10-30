import { courseById, isCourseId } from "@/lib/course/courses";
import { everyoneTests, siteUrl } from "@/lib/env";
import { forSale, type PlanId } from "@/lib/plans";
import { coursePriceId, getStripe, priceIdFor } from "@/lib/stripe";
import { getCurrentUser, getSupabaseAdmin } from "@/lib/supabase/server";

// POST /api/stripe/checkout { plan: "monthly" | "yearly" } → { url }: Premium, a subscription.
// POST /api/stripe/checkout { course: "a1" | "a2" | "b1" } → { url }: one course, paid once
// (lib/plans); the webhook grants it.
export async function POST(request: Request) {
  const stripe = getStripe();
  const admin = getSupabaseAdmin();
  if (!stripe || !admin) {
    return Response.json({ error: "Payments are not configured yet" }, { status: 503 });
  }
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in first" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { plan?: PlanId; course?: string };
  const course = body.course !== undefined && isCourseId(body.course) ? courseById(body.course) : null;
  // The viewer as the app sees them (app-provider): a course is sold to whoever can open it.
  const staff = user.app_metadata?.dev === true;
  if (body.course !== undefined && !(course && forSale(course, { dev: everyoneTests || staff, staff }))) {
    return Response.json({ error: "That course isn't for sale" }, { status: 400 });
  }
  const price = course ? await coursePriceId(stripe, course.id) : priceIdFor(body.plan === "yearly" ? "yearly" : "monthly");
  if (!price) return Response.json({ error: "Price not configured" }, { status: 503 });

  // Reuse the user's Stripe customer so all their payments live in one place.
  const { data: profile } = await admin
    .from("profiles")
    .select("stripe_customer_id, is_premium")
    .eq("id", user.id)
    .single();
  if (course) {
    // Premium already opens every course, and a course is bought once.
    if (profile?.is_premium) {
      return Response.json({ error: "Premium already includes every course" }, { status: 409 });
    }
    const { data: owned, error } = await admin
      .from("course_entitlements")
      .select("id")
      .eq("user_id", user.id)
      .eq("course", course.id)
      .is("revoked_at", null)
      .limit(1);
    if (error) return Response.json({ error: "Couldn't check your courses" }, { status: 500 });
    if (owned.length) return Response.json({ error: "You already own this course" }, { status: 409 });
  }
  let customer = profile?.stripe_customer_id as string | null | undefined;
  if (!customer) {
    const created = await stripe.customers.create({
      email: user.email,
      metadata: { supabase_user_id: user.id },
    });
    customer = created.id;
    await admin.from("profiles").update({ stripe_customer_id: customer }).eq("id", user.id);
  }

  const base = siteUrl(request);
  if (course) {
    const metadata = { supabase_user_id: user.id, course: course.id };
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer,
      client_reference_id: user.id,
      line_items: [{ price, quantity: 1 }],
      // On the session for the grant, on the payment for refunds and disputes.
      metadata,
      payment_intent_data: { metadata },
      allow_promotion_codes: true,
      success_url: `${base}${course.path}?checkout=success&course=${course.id}`,
      cancel_url: `${base}/pricing`,
    });
    return Response.json({ url: session.url });
  }
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: user.id,
    line_items: [{ price, quantity: 1 }],
    subscription_data: { metadata: { supabase_user_id: user.id } },
    allow_promotion_codes: true,
    success_url: `${base}/learn?checkout=success`,
    cancel_url: `${base}/pricing`,
  });
  return Response.json({ url: session.url });
}
