import Stripe from "stripe";
import type { CourseId } from "@/lib/course/courses";
import type { Bundle, PlanId } from "@/lib/plans";

let stripe: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  stripe ??= new Stripe(key);
  return stripe;
}

export function priceIdFor(plan: PlanId): string | undefined {
  return plan === "yearly" ? process.env.STRIPE_PRICE_YEARLY : process.env.STRIPE_PRICE_MONTHLY;
}

/**
 * A single course's or a bundle's one-time Price, found by its lookup key (`course_a1`,
 * `bundle_a1_a2`), so test and live mode each keep their own Price under the same key and
 * no id needs configuring.
 */
export async function oneTimePriceId(stripe: Stripe, what: { course: CourseId } | { bundle: Bundle }) {
  const key = "course" in what ? `course_${what.course}` : `bundle_${what.bundle.courses.join("_")}`;
  const { data } = await stripe.prices.list({ lookup_keys: [key], active: true, limit: 1 });
  return data[0]?.id as string | undefined;
}

export const ACTIVE_STATUSES: Stripe.Subscription.Status[] = ["active", "trialing"];
