import { courseById, isCourseId, type CourseId } from "@/lib/course/courses";
import { everyoneTests, siteUrl } from "@/lib/env";
import { bundleById, forSale, WEB_SALES, type PlanId } from "@/lib/plans";
import { TERMS_UPDATED } from "@/lib/seller";
import { customerExists, getStripe, managedPayments, oneTimePriceId, priceIdFor } from "@/lib/stripe";
import { getCurrentUser, getSupabaseAdmin } from "@/lib/supabase/server";

// POST /api/stripe/checkout { plan: "monthly" | "yearly" } → { url }: Premium, a subscription.
// POST /api/stripe/checkout { course: "a1" | "a2" | "b1" } → { url }: one course, paid once
// (lib/plans); the webhook grants it.
// POST /api/stripe/checkout { bundle: "a1-a2" } → { url }: its courses in one payment.
// Each needs `consent: true`: the buyer ticked that access starts at once, which ends the
// 14-day right to withdraw from a course (Premium keeps it, for the unused part; the terms). It's kept on the payment's metadata, with
// the terms' version, and the webhook's purchase email confirms it.
// While the website doesn't sell (WEB_SALES in lib/plans, "App Store first"), every request
// is refused: a page left open from before can't start a Stripe payment either.
export async function POST(request: Request) {
  if (!WEB_SALES) {
    return Response.json({ error: "Buying on the website isn't open yet: buy in the Slovko app for iPhone." }, { status: 403 });
  }
  const stripe = getStripe();
  const admin = getSupabaseAdmin();
  if (!stripe || !admin) {
    return Response.json({ error: "Payments are not configured yet" }, { status: 503 });
  }
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in first" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as {
    plan?: PlanId;
    course?: string;
    bundle?: string;
    consent?: boolean;
  };
  if (body.consent !== true) {
    return Response.json({ error: "Tick the box about the right to withdraw first" }, { status: 400 });
  }
  const consent = { withdrawal_waiver: new Date().toISOString(), terms: TERMS_UPDATED };
  const bundle = body.bundle !== undefined ? bundleById(body.bundle) : undefined;
  // What a one-time payment buys: one course, or a bundle's courses.
  const buying: CourseId[] | null =
    body.bundle !== undefined
      ? bundle ? [...bundle.courses] : []
      : body.course !== undefined
        ? isCourseId(body.course) ? [body.course] : []
        : null;
  // The viewer as the app sees them (app-provider): a course is sold to whoever can open it.
  const staff = user.app_metadata?.dev === true;
  const viewer = { dev: everyoneTests || staff, staff };
  if (buying && !(buying.length && buying.every((id) => forSale(courseById(id), viewer)))) {
    return Response.json({ error: "That isn't for sale" }, { status: 400 });
  }
  const price = !buying
    ? priceIdFor(body.plan === "yearly" ? "yearly" : "monthly")
    : await oneTimePriceId(stripe, bundle ? { bundle } : { course: buying[0] });
  if (!price) return Response.json({ error: "Price not configured" }, { status: 503 });

  // Reuse the user's Stripe customer so all their payments live in one place.
  const { data: profile } = await admin
    .from("profiles")
    .select("stripe_customer_id, is_premium")
    .eq("id", user.id)
    .single();
  if (buying) {
    // Premium already opens every course, and a course is bought once (a bundle only
    // while none of its courses is owned).
    if (profile?.is_premium) {
      return Response.json({ error: "Premium already includes every course" }, { status: 409 });
    }
    const { data: owned, error } = await admin
      .from("course_entitlements")
      .select("id")
      .eq("user_id", user.id)
      .in("course", buying)
      .is("revoked_at", null)
      .limit(1);
    if (error) return Response.json({ error: "Couldn't check your courses" }, { status: 500 });
    if (owned.length) return Response.json({ error: "You already own this course" }, { status: 409 });
  }
  let customer = profile?.stripe_customer_id as string | null | undefined;
  // One made in test mode isn't there once the keys are live (lib/stripe): a new one replaces it.
  if (customer && !(await customerExists(stripe, customer))) customer = null;
  if (!customer) {
    const created = await stripe.customers.create({
      email: user.email,
      metadata: { supabase_user_id: user.id },
    });
    customer = created.id;
    await admin.from("profiles").update({ stripe_customer_id: customer }).eq("id", user.id);
  }

  const base = siteUrl(request);
  if (buying) {
    // On the session for the grant, on the payment for refunds and disputes. `courses`:
    // every course it buys; `course` stays for a single course's sessions made before bundles.
    const metadata = {
      supabase_user_id: user.id,
      courses: buying.join(","),
      ...(bundle && { bundle: bundle.id }),
      ...consent,
    };
    // Back to the first course's path, whose banner waits for the purchase.
    const back = bundle ? `bundle=${bundle.id}` : `course=${buying[0]}`;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer,
      client_reference_id: user.id,
      line_items: [{ price, quantity: 1 }],
      metadata,
      payment_intent_data: { metadata },
      allow_promotion_codes: true,
      ...managedPayments(),
      success_url: `${base}${courseById(buying[0]).path}?checkout=success&${back}`,
      cancel_url: `${base}/pricing`,
    });
    return Response.json({ url: session.url });
  }
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: user.id,
    line_items: [{ price, quantity: 1 }],
    metadata: { supabase_user_id: user.id, ...consent },
    subscription_data: { metadata: { supabase_user_id: user.id, ...consent } },
    allow_promotion_codes: true,
    ...managedPayments(),
    success_url: `${base}/learn?checkout=success`,
    cancel_url: `${base}/pricing`,
  });
  return Response.json({ url: session.url });
}
