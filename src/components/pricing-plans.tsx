"use client";

import { useApp } from "@/components/app-provider";
import Link from "next/link";
import { RestorePurchases, useCheckout } from "@/components/checkout";
import { BuyInTheApp } from "@/components/get-the-app";
import { CheckIcon, ClipboardIcon, MortarboardIcon } from "@/components/icons";
import { courseById, courses, type Course, type CourseId } from "@/lib/course/courses";
import { everyoneTests } from "@/lib/env";
import type { ExamSummary } from "@/lib/model-test/types";
import { APPLE_EULA_URL } from "@/lib/app-store";
import { bundles, forSale, FREE_UNIT_COUNT, plans, premiumPerks, type PlanId } from "@/lib/plans";

/**
 * Premium's plans, then every course on its own. `lockedLessons`: each course's lessons
 * behind Premium; `exams`, its mock exams.
 */
export function PricingPlans({
  lockedLessons,
  exams,
}: {
  lockedLessons: Record<CourseId, number>;
  exams: Record<CourseId, ExamSummary[]>;
}) {
  const { user, isPremium, premiumKnown, purchases, dev, staff, authEnabled, t } = useApp();
  // Stripe in a browser, the App Store in the app (its prices in the learner's currency).
  const { store, busy, busyLabel, error, notice, price, bundleInstead, start, consent } = useCheckout();
  // The website shows the plans but sells nothing while WEB_SALES is off: buyers go to the app.
  const appOnly = store === "app-only";
  // Staff see the store as a paying learner would, leaving out the tester phase's
  // Premium, so purchases can be tried on the live site (with real money since 2026-12-01).
  const premium = staff ? purchases.premium : isPremium;
  // A course is on sale, and in Premium's list, to whoever can open it: B1 before its
  // launch to its early access only (lib/plans).
  const viewer = { dev, staff };
  // In the app, also one the App Store lists (`price` null: not there).
  const onSale = courses.filter((c) => forSale(c, viewer) && price({ course: c.id }) !== null);
  // A1 and A2 together for less, while both are on sale and neither is owned.
  const bundle = bundles[0];
  const bundled = courses.filter((c) => (bundle.courses as readonly CourseId[]).includes(c.id));
  const bundlePrice = price({ bundle: bundle.id });
  const bundleOffered =
    !premium && bundlePrice !== null && bundled.every((c) => onSale.includes(c) && !purchases.courses.includes(c.id));
  // A course's mock exams that come with it, as its path lists them: drafts in dev mode only,
  // and a free one (A1's) left out, being everyone's.
  const examsOf = (id: CourseId) => exams[id].filter((e) => (dev || !e.draft) && !e.free);
  const anyExams = onSale.some((c) => examsOf(c.id).length > 0);

  function courseCard(course: Course) {
    const owned = purchases.courses.includes(course.id);
    const sold = onSale.includes(course);
    return (
      <div key={course.id} className={`card flex flex-col p-4 sm:p-6 ${sold ? "" : "opacity-70"}`}>
        <h3 className="text-xl">{t("pricing.course", { level: course.level })}</h3>
        <p className="text-sm font-bold text-muted">{t(`courses.${course.id}`)}</p>
        <p className="mt-3">
          <span className="text-3xl font-semibold">{price({ course: course.id }) ?? "–"}</span>
          <span className="text-muted"> {t("pricing.once")}</span>
        </p>
        <p className="mt-1 text-sm font-bold text-muted">
          {t("pricing.courseNote", { from: course.freeUnits + 1, n: lockedLessons[course.id] })}
        </p>
        <ExamsLine exams={examsOf(course.id)} />
        <div className="mt-auto pt-6">
          {!sold ? (
            <p className="btn btn-ghost pointer-events-none w-full text-muted">{t("path.comingSoon")}</p>
          ) : owned || premium ? (
            <p className="btn btn-ghost pointer-events-none w-full gap-2 px-3 text-center text-ok">
              <CheckIcon size={20} className="shrink-0" /> {t(owned ? "pricing.owned" : "pricing.included")}
            </p>
          ) : appOnly ? (
            <p className="btn btn-ghost pointer-events-none w-full px-3 text-center text-muted">{t("store.appOnly.short")}</p>
          ) : (
            <button
              type="button"
              disabled={busy !== null || !authEnabled || price({ course: course.id }) === "…"}
              onClick={() => start({ course: course.id })}
              className="btn btn-ghost w-full px-3 text-center"
            >
              {busy === course.id
                ? busyLabel
                : user
                  ? t("pricing.buy", { level: course.level })
                  : t("pricing.signInToBuy")}
            </button>
          )}
        </div>
      </div>
    );
  }

  // In the app, Premium's plans the App Store lists (null: not there).
  const listedPlans = (Object.keys(plans) as PlanId[]).filter((id) => price({ plan: id }) !== null);
  // An app that can't sell yet (an older shell, the App Store not set up, or none of the
  // products in App Store Connect yet).
  if (!store || (listedPlans.length === 0 && onSale.length === 0)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <MortarboardIcon size={56} className="mx-auto text-gold" />
        <h1 className="mt-3 text-4xl">Slovko Premium</h1>
        <p className="mt-2 text-lg text-muted">{t("app.purchase.soon")}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center">
        <MortarboardIcon size={56} className="mx-auto text-gold" />
        <h1 className="mt-3 text-4xl">Slovko Premium</h1>
        <p className="mt-2 text-lg text-muted">
          {t("pricing.subtitle", { n: FREE_UNIT_COUNT })}
        </p>
        {/* The courses' prices go up with the level, so the first is the lowest. */}
        {premiumKnown && !premium && onSale.length > 0 && (
          <a href="#courses" className="mt-3 inline-block font-semibold text-brand hover:underline">
            {t("pricing.coursesLink", { price: price({ course: onSale[0].id }) ?? "" })} ↓
          </a>
        )}
      </div>

      <ul className="mx-auto mt-8 max-w-sm space-y-2">
        {premiumPerks(viewer, anyExams).map((perk) => (
          <li key={perk.key + (perk.vars?.level ?? "")} className="flex items-center gap-3 font-bold">
            <CheckIcon size={22} className="shrink-0 text-ok" /> {t(perk.key, perk.vars)}
          </li>
        ))}
      </ul>

      {appOnly && premiumKnown && !premium && <BuyInTheApp className="mt-10" />}

      {!premiumKnown ? null : premium ? (
        <p className="mt-10 rounded-2xl bg-ok-soft p-5 text-center font-semibold text-ok-dark">
          {t("pricing.youArePremium")}
        </p>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {listedPlans.map((id) => {
            const plan = plans[id];
            const featured = id === "yearly";
            const cost = price({ plan: id })!;
            return (
              <div
                key={id}
                className={`card relative flex flex-col p-6 ${featured ? "!border-gold" : ""}`}
              >
                {featured && (
                  <span className="absolute -top-3 left-6 rounded-full bg-gold px-3 py-0.5 text-xs font-semibold text-[#2a2006]">
                    {t("pricing.bestValue")}
                  </span>
                )}
                <h2 className="text-xl">{t(plan.label)}</h2>
                <p className="mt-2">
                  <span className="text-4xl font-semibold">{cost}</span>
                  <span className="text-muted"> / {t(plan.per)}</span>
                </p>
                <p className="mt-1 text-sm font-bold text-muted">{t(plan.note)}</p>
                {!appOnly && (
                  <button
                    type="button"
                    disabled={busy !== null || !authEnabled || cost === "…"}
                    onClick={() => start({ plan: id })}
                    className={`btn mt-6 ${featured ? "btn-gold" : ""}`}
                  >
                    {busy === id ? busyLabel : t(user ? "pricing.subscribe" : "pricing.signInToSubscribe")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
      {/* Apple's terms for a subscription, next to its buttons (guideline 3.1.2): how it bills and
          renews, where to cancel, and links to the Terms of Use (Apple's standard licence) and
          the privacy policy. */}
      {store === "app-store" && premiumKnown && !premium && listedPlans.length > 0 && (
        <p className="mt-4 text-center text-xs text-muted">
          {t("store.disclosure")}{" "}
          <a href={APPLE_EULA_URL} className="font-semibold underline">
            {t("store.terms")}
          </a>
          {" · "}
          <Link href="/privacy" className="font-semibold underline">
            {t("footer.privacy")}
          </Link>
        </p>
      )}

      {/* Every course on its own, paid once (lib/plans); with Premium, each is included. */}
      {premiumKnown && (
        <section id="courses" className="mt-14 scroll-mt-32">
          <h2 className="text-center text-2xl">
            {t(premium ? "pricing.courses.premiumTitle" : "pricing.courses.title")}
          </h2>
          {!premium && <p className="mx-auto mt-2 max-w-md text-center text-muted">{t("pricing.courses.body")}</p>}
          <div className="mt-6 grid items-start gap-4 sm:grid-cols-3">
            {/* A1 and A2 side by side, phones too, with the bundle under a brace that spans them. */}
            <div className="sm:col-span-2">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">{bundled.map(courseCard)}</div>
              {bundleOffered && (
                <div className="text-center">
                  <Underbrace className="mx-4 mt-3 text-gold" />
                  <p className="mt-2 font-semibold">
                    {t("pricing.bundle.title", { levels: bundle.courses.map((id) => courseById(id).level).join(" + ") })}
                  </p>
                  <p>
                    <span className="text-3xl font-semibold">{bundlePrice}</span>{" "}
                    {bundleInstead(bundle) && (
                      <span className="text-muted">{t("pricing.bundle.instead", { price: bundleInstead(bundle)! })}</span>
                    )}
                  </p>
                  {!appOnly && (
                    <button
                      type="button"
                      disabled={busy !== null || !authEnabled || bundlePrice === "…"}
                      onClick={() => start({ bundle: bundle.id })}
                      className="btn btn-gold mt-3 w-full sm:w-auto sm:px-10"
                    >
                      {busy === bundle.id
                        ? busyLabel
                        : user
                          ? t("pricing.bundle.buy")
                          : t("pricing.signInToBuy")}
                    </button>
                  )}
                </div>
              )}
            </div>
            {courses.filter((c) => !bundled.includes(c)).map(courseCard)}
          </div>
        </section>
      )}
      {notice && <p className="mt-4 text-center font-bold text-muted">{notice}</p>}
      {error && <p className="mt-4 text-center font-bold text-bad">{error}</p>}
      {consent}
      {store === "app-store" && <RestorePurchases className="mt-8" />}
      {!authEnabled && store === "stripe" && (
        <p className="mt-4 text-center text-sm text-muted">
          {t("pricing.notConfigured")}
        </p>
      )}
      {/* Not translated, like the dev tools on /account. */}
      {staff && everyoneTests && store === "stripe" && (
        <p className="mt-8 text-center text-sm text-muted">
          Staff view: the store as a paying learner sees it. Payments here are real (Stripe&apos;s live
          mode): refund a trial purchase in Stripe&apos;s Dashboard. Testers see &ldquo;You&apos;re
          Premium&rdquo; instead.
        </p>
      )}
    </div>
  );
}

/**
 * A curly brace lying on its side, tip down, as under a sum: fixed-size ends and tip,
 * with lines between them that stretch to the width given.
 */
function Underbrace({ className = "" }: { className?: string }) {
  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" } as const;
  const line = <span className="mt-[7px] h-[2px] flex-1 bg-current" />;
  return (
    <div aria-hidden className={`flex h-4 items-start ${className}`}>
      <svg viewBox="0 0 10 16" className="h-4 w-2.5 shrink-0 overflow-visible">
        <path d="M1 0C1 5 3 8 10 8" {...stroke} />
      </svg>
      {line}
      <svg viewBox="0 0 20 16" className="h-4 w-5 shrink-0 overflow-visible">
        <path d="M0 8c6 0 10 1.5 10 7C10 9.5 14 8 20 8" {...stroke} />
      </svg>
      {line}
      <svg viewBox="0 0 10 16" className="h-4 w-2.5 shrink-0 overflow-visible">
        <path d="M0 8c7 0 9-3 9-8" {...stroke} />
      </svg>
    </div>
  );
}

/** What tests come with a course: its mock exams (A1's level check is free, so not here). */
function ExamsLine({ exams }: { exams: ExamSummary[] }) {
  const { t } = useApp();
  if (!exams.length) return null;
  const text = t(exams.length === 1 ? "pricing.exams.one" : "pricing.exams.many", { n: exams.length });
  return (
    <p className="mt-1 flex items-start gap-1.5 text-sm font-bold text-muted">
      <ClipboardIcon size={16} className="mt-0.5 shrink-0 text-lichen" /> {text}
    </p>
  );
}
