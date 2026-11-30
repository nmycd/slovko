import type Stripe from "stripe";
import { courseById, isCourseId } from "@/lib/course/courses";
import { emailLocale } from "@/lib/email/auth-email";
import { renderPurchaseEmail, type Bought } from "@/lib/email/purchase-email";
import { siteUrl } from "@/lib/env";
import { authEmailFrom, sendEmail } from "@/lib/resend";
import { SELLER } from "@/lib/seller";
import { ACTIVE_STATUSES, getStripe } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabase/server";

// POST /api/stripe/webhook
// Stripe is the source of truth for premium: every subscription change is
// mirrored into `subscriptions`, and `profiles.is_premium` is recomputed.
// A single course or a bundle bought once (lib/plans) gets a row in
// `course_entitlements` for each of its courses when paid; a full refund or a lost
// dispute revokes them. Each website purchase gets an email that confirms it, with the
// buyer's consent to access starting at once (lib/email/purchase-email).
export async function POST(request: Request) {
  const stripe = getStripe();
  const admin = getSupabaseAdmin();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !admin || !secret) {
    return Response.json({ error: "Payments are not configured yet" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature ?? "", secret);
  } catch (err) {
    return Response.json({ error: `Bad signature: ${(err as Error).message}` }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      let plan: "monthly" | "yearly" | null = null;
      if (session.mode === "subscription" && typeof session.subscription === "string") {
        const sub = await stripe.subscriptions.retrieve(session.subscription);
        await syncSubscription(sub, session.client_reference_id);
        plan = sub.items.data[0]?.price.recurring?.interval === "year" ? "yearly" : "monthly";
      }
      // A bank payment can still be on its way when checkout completes: its course is
      // granted, and the email sent, when it arrives (async_payment_succeeded).
      if (session.mode === "payment" && session.payment_status !== "unpaid") await grantCourse(session);
      if (session.payment_status !== "unpaid") await confirmPurchase(session, plan);
      break;
    }
    case "charge.refunded": {
      // A partial refund keeps the course.
      const charge = event.data.object;
      if (charge.refunded) await revokeCourse(charge.payment_intent, "refund");
      break;
    }
    case "charge.dispute.closed": {
      const dispute = event.data.object;
      if (dispute.status === "lost") await revokeCourse(dispute.payment_intent, "dispute");
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await syncSubscription(event.data.object);
      break;
  }
  return Response.json({ received: true });

  async function syncSubscription(sub: Stripe.Subscription, fallbackUserId?: string | null) {
    const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
    let userId = sub.metadata.supabase_user_id || fallbackUserId || null;
    if (!userId) {
      const { data } = await admin!
        .from("profiles")
        .select("id")
        .eq("stripe_customer_id", customerId)
        .maybeSingle();
      userId = data?.id ?? null;
    }
    if (!userId) {
      console.error(`Stripe webhook: no user for customer ${customerId}`);
      return;
    }

    const item = sub.items.data[0];
    const { error } = await admin!.from("subscriptions").upsert({
      id: sub.id,
      user_id: userId,
      status: sub.status,
      price_id: item?.price.id ?? null,
      current_period_end: item?.current_period_end
        ? new Date(item.current_period_end * 1000).toISOString()
        : null,
      cancel_at_period_end: sub.cancel_at_period_end,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(`subscriptions upsert failed: ${error.message}`);

    // A user is premium if any of their subscriptions is active.
    const { data: subs } = await admin!.from("subscriptions").select("status").eq("user_id", userId);
    const isPremium = (subs ?? []).some((s) =>
      ACTIVE_STATUSES.includes(s.status as Stripe.Subscription.Status),
    );
    await admin!
      .from("profiles")
      .update({ is_premium: isPremium, stripe_customer_id: customerId })
      .eq("id", userId);
  }

  async function grantCourse(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.supabase_user_id || session.client_reference_id;
    // `courses`: every course it buys ("a1,a2" for a bundle); `course` on sessions made
    // before bundles.
    const courses = (session.metadata?.courses ?? session.metadata?.course ?? "").split(",");
    if (!userId || !courses.every(isCourseId)) {
      console.error(`Stripe webhook: checkout ${session.id} names no user or course`);
      return;
    }
    // The payment, which refunds and disputes point back to; the session when nothing was
    // charged (a 100% promotion code).
    const payment = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
    // Delivered twice, it grants once, and never undoes a refund.
    const { error } = await admin!.from("course_entitlements").upsert(
      courses.map((course) => ({
        user_id: userId,
        course,
        source: "stripe",
        external_id: payment ?? session.id,
        livemode: session.livemode,
      })),
      { onConflict: "source,external_id,course", ignoreDuplicates: true },
    );
    if (error) throw new Error(`course_entitlements upsert failed: ${error.message}`);
  }

  /**
   * The email that confirms a purchase and the consent given before it. Not for checkouts made
   * before the tick box (no `withdrawal_waiver`), nor without Resend. A failure is logged and
   * the purchase stands: Stripe isn't asked to deliver the event again for it.
   */
  async function confirmPurchase(session: Stripe.Checkout.Session, plan: "monthly" | "yearly" | null) {
    if (!process.env.RESEND_API_KEY || !session.metadata?.withdrawal_waiver) return;
    const userId = session.metadata.supabase_user_id || session.client_reference_id;
    const courses = (session.metadata.courses ?? "").split(",").filter(isCourseId);
    const bought: Bought | null = plan ? { plan } : courses.length ? { courses } : null;
    if (!userId || !bought) return;
    try {
      const { data } = await admin!.auth.admin.getUserById(userId);
      const to = session.customer_details?.email ?? data.user?.email;
      if (!to) return;
      const base = siteUrl(request);
      const email = renderPurchaseEmail({
        locale: emailLocale(data.user?.user_metadata),
        bought,
        amount: session.amount_total ?? 0,
        currency: session.currency ?? "eur",
        paidAt: new Date(event.created * 1000),
        link: courses.length ? `${base}${courseById(courses[0]).path}` : `${base}/learn`,
        managed: process.env.STRIPE_MANAGED_PAYMENTS === "true",
      });
      await sendEmail({ from: authEmailFrom(), to, reply_to: SELLER.email, ...email, idempotencyKey: `purchase-${session.id}` });
    } catch (err) {
      console.error(`Stripe webhook: purchase email for checkout ${session.id} failed:`, err);
    }
  }

  /** Takes back the courses a payment bought, if it bought any (Premium's payments didn't). */
  async function revokeCourse(paymentIntent: string | Stripe.PaymentIntent | null, reason: "refund" | "dispute") {
    const payment = typeof paymentIntent === "string" ? paymentIntent : paymentIntent?.id;
    if (!payment) return;
    const { error } = await admin!
      .from("course_entitlements")
      .update({ revoked_at: new Date().toISOString(), revoke_reason: reason })
      .eq("source", "stripe")
      .eq("external_id", payment)
      .is("revoked_at", null);
    if (error) throw new Error(`course_entitlements revoke failed: ${error.message}`);
  }
}
