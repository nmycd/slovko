import { courseById, courses, type Course, type CourseId } from "@/lib/course/courses";
import type { MessageKey } from "@/lib/i18n";

// Displayed prices. Keep these in sync with the Prices in your Stripe
// dashboard; the amount actually charged comes from Stripe. Labels are
// message keys (src/lib/i18n/messages).
export const plans = {
  monthly: { label: "pricing.monthly", price: "€9.99", per: "pricing.perMonth", note: "pricing.note.monthly" },
  yearly: { label: "pricing.yearly", price: "€99.99", per: "pricing.perYear", note: "pricing.note.yearly" },
} as const satisfies Record<string, { label: MessageKey; price: string; per: MessageKey; note: MessageKey }>;

export type PlanId = keyof typeof plans;

/**
 * One course bought on its own instead of Premium: paid once, kept for good, and it opens
 * everything Premium opens in that course. Stripe finds each course's Price by its lookup
 * key, `course_<id>` (lib/stripe), in test and live mode alike; the App Store will sell
 * the same courses as non-consumable products (MOBILE.md, Payments).
 */
export const coursePrices: Record<CourseId, string> = { a1: "€19.99", a2: "€39.99", b1: "€59.99" };

/** Whether a course can be bought on its own: once it's launched. */
export function forSale(course: Course): boolean {
  return course.launched;
}

/** The courses on sale on their own, in order. */
export const coursesForSale = courses.filter(forSale);

/** What Premium gives: A1's later units, every later course once it's launched, and the rest. */
export const premiumPerks: { key: MessageKey; vars?: Record<string, string> }[] = [
  { key: "pricing.perk1" },
  ...courses
    .filter((c) => c.id !== "a1" && c.launched)
    .map((c) => ({ key: "pricing.perkCourse" as const, vars: { level: c.level } })),
  { key: "pricing.perk2" },
  { key: "pricing.perk3" },
];

/** A1's free units. */
export const FREE_UNIT_COUNT = courseById("a1").freeUnits;
