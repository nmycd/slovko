import Stripe from "stripe";
import type { CourseId } from "@/lib/course/courses";
import type { PlanId } from "@/lib/plans";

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
 * A single course's one-time Price, found by its lookup key (`course_a1`…), so test and
 * live mode each keep their own Price under the same key and no id needs configuring.
 */
export async function coursePriceId(stripe: Stripe, course: CourseId): Promise<string | undefined> {
  const { data } = await stripe.prices.list({ lookup_keys: [`course_${course}`], active: true, limit: 1 });
  return data[0]?.id;
}

export const ACTIVE_STATUSES: Stripe.Subscription.Status[] = ["active", "trialing"];
