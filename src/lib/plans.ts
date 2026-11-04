import { courseById, courseOpen, courses, type Course, type CourseId, type Viewer } from "@/lib/course/courses";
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

/**
 * Whether a viewer can buy a course on its own: whenever they can open it, so a course
 * before its launch only by its early access (`courseOpen`, lib/course/courses).
 */
export function forSale(course: Course, viewer: Viewer): boolean {
  return courseOpen(course, viewer);
}

/**
 * Courses sold together for less, paid once like a single course: one payment, a row in
 * `course_entitlements` for each course. Stripe's Price has the lookup key
 * `bundle_<courses>` (`bundle_a1_a2`); `instead`: what the courses cost one by one.
 */
export const bundles = [
  { id: "a1-a2", courses: ["a1", "a2"], price: "€49.99", instead: "€59.98" },
] as const satisfies { id: string; courses: readonly CourseId[]; price: string; instead: string }[];

export type Bundle = (typeof bundles)[number];
export type BundleId = Bundle["id"];

export function bundleById(id: string): Bundle | undefined {
  return bundles.find((b) => b.id === id);
}

/** What Premium gives a viewer: A1's later units, every later course they can open, and the rest. */
export function premiumPerks(viewer: Viewer, exams = false): { key: MessageKey; vars?: Record<string, string> }[] {
  return [
    { key: "pricing.perk1" },
    ...courses
      .filter((c) => c.id !== "a1" && courseOpen(c, viewer))
      .map((c) => ({ key: "pricing.perkCourse" as const, vars: { level: c.level } })),
    // The courses' mock exams, once the viewer can open one (the pricing page counts them).
    ...(exams ? [{ key: "pricing.perkExams" as const }] : []),
    { key: "pricing.perk2" },
    { key: "pricing.perk3" },
  ];
}

/** A1's free units. */
export const FREE_UNIT_COUNT = courseById("a1").freeUnits;
