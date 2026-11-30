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

/**
 * Stripe Managed Payments: Stripe (through Link) becomes the seller, so it charges, files and
 * pays each buyer's VAT and sends the receipts, for 3.5 % a sale on top of the card fee. On
 * only with `STRIPE_MANAGED_PAYMENTS=true`, once Stripe has accepted the account (Dashboard →
 * Settings → Managed Payments) and `npm run stripe:managed -- --apply` has given the products
 * their tax code and made the prices include tax. Spread into every Checkout Session.
 */
export function managedPayments(): { managed_payments?: { enabled: true } } {
  return process.env.STRIPE_MANAGED_PAYMENTS === "true" ? { managed_payments: { enabled: true } } : {};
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

/**
 * Whether a saved Stripe customer exists in the mode of STRIPE_SECRET_KEY. Ids don't say their
 * mode, so after the switch to live keys a customer made in test mode (every tester who bought)
 * is "No such customer" there: checkout then makes a new one, and the portal has none to open.
 */
export async function customerExists(stripe: Stripe, id: string): Promise<boolean> {
  try {
    const customer = await stripe.customers.retrieve(id);
    return !customer.deleted;
  } catch (err) {
    if ((err as Stripe.errors.StripeError).code === "resource_missing") return false;
    throw err;
  }
}

export const ACTIVE_STATUSES: Stripe.Subscription.Status[] = ["active", "trialing"];
