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
 * Whether the website sells (Stripe). Off since 2026-11-30, the owner's choice "App Store
 * first": Apple is the seller in the app and handles VAT, while selling on the web would make
 * Slovko the seller, owing EU VAT from the first sale (DEBT.md, "Web sales"). Until then the
 * website shows the plans and points buyers to the iPhone app, and /api/stripe/checkout
 * refuses; Stripe's portal and webhook still serve subscriptions made before.
 */
export const WEB_SALES = false;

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

/**
 * What the App Store sells (MOBILE.md, "Payments"): Premium as an auto-renewing
 * subscription (one subscription group, monthly and yearly), each course and the bundle as a
 * non-consumable product. The ids are App Store Connect's, which RevenueCat reads too; the
 * prices are set there (Apple's price points nearest the web's), and the app shows them as
 * the App Store gives them, in the learner's own currency.
 */
export const appStoreProducts = {
  plans: { monthly: "com.slovko.app.premium.monthly", yearly: "com.slovko.app.premium.yearly" },
  courses: { a1: "com.slovko.app.course.a1", a2: "com.slovko.app.course.a2", b1: "com.slovko.app.course.b1" },
  bundles: { "a1-a2": "com.slovko.app.bundle.a1a2" },
} as const satisfies {
  plans: Record<PlanId, string>;
  courses: Record<CourseId, string>;
  bundles: Record<BundleId, string>;
};

/** Every App Store product id, for loading their prices. */
export const appStoreProductIds: string[] = [
  ...Object.values(appStoreProducts.plans),
  ...Object.values(appStoreProducts.courses),
  ...Object.values(appStoreProducts.bundles),
];

/** The courses an App Store product opens for good (none for Premium's subscriptions). */
export function coursesOfProduct(productId: string): CourseId[] {
  const single = (Object.entries(appStoreProducts.courses) as [CourseId, string][]).find(([, id]) => id === productId);
  if (single) return [single[0]];
  const bundle = (Object.entries(appStoreProducts.bundles) as [BundleId, string][]).find(([, id]) => id === productId);
  return bundle ? [...bundleById(bundle[0])!.courses] : [];
}

/** Whether an App Store product is one of Premium's subscriptions. */
export const isPremiumProduct = (productId: string) =>
  (Object.values(appStoreProducts.plans) as string[]).includes(productId);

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
