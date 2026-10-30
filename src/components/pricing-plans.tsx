"use client";

import { useApp } from "@/components/app-provider";
import { useCheckout } from "@/components/checkout";
import { CheckIcon, CrownIcon } from "@/components/icons";
import { everyoneTests } from "@/lib/env";
import { coursePrices, coursesForSale, FREE_UNIT_COUNT, plans, premiumPerks, type PlanId } from "@/lib/plans";

export function PricingPlans() {
  const { user, isPremium, premiumKnown, purchases, staff, authEnabled, t } = useApp();
  const { busy, error, start } = useCheckout();
  // Staff see the store as a paying learner would, leaving out the tester phase's
  // Premium, so purchases can be tried on the live site (Stripe test mode).
  const premium = staff ? purchases.premium : isPremium;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center">
        <CrownIcon size={56} className="mx-auto text-gold" />
        <h1 className="mt-3 text-4xl">Slovko Premium</h1>
        <p className="mt-2 text-lg text-muted">
          {t("pricing.subtitle", { n: FREE_UNIT_COUNT })}
        </p>
      </div>

      <ul className="mx-auto mt-8 max-w-sm space-y-2">
        {premiumPerks.map((perk) => (
          <li key={perk.key + (perk.vars?.level ?? "")} className="flex items-center gap-3 font-bold">
            <CheckIcon size={22} className="shrink-0 text-ok" /> {t(perk.key, perk.vars)}
          </li>
        ))}
      </ul>

      {!premiumKnown ? null : premium ? (
        <p className="mt-10 rounded-2xl bg-ok-soft p-5 text-center font-semibold text-ok-dark">
          {t("pricing.youArePremium")}
        </p>
      ) : (
        <>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {(Object.keys(plans) as PlanId[]).map((id) => {
              const plan = plans[id];
              const featured = id === "yearly";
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
                    <span className="text-4xl font-semibold">{plan.price}</span>
                    <span className="text-muted"> / {t(plan.per)}</span>
                  </p>
                  <p className="mt-1 text-sm font-bold text-muted">{t(plan.note)}</p>
                  <button
                    type="button"
                    disabled={busy !== null || !authEnabled}
                    onClick={() => start({ plan: id })}
                    className={`btn mt-6 ${featured ? "btn-gold" : ""}`}
                  >
                    {t(busy === id ? "pricing.redirecting" : user ? "pricing.subscribe" : "pricing.signInToSubscribe")}
                  </button>
                </div>
              );
            })}
          </div>

          {/* One course on its own, paid once (lib/plans). */}
          <section className="mt-14">
            <h2 className="text-center text-2xl">{t("pricing.courses.title")}</h2>
            <p className="mx-auto mt-2 max-w-md text-center text-muted">{t("pricing.courses.body")}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
              {coursesForSale.map((course) => {
                const owned = purchases.courses.includes(course.id);
                return (
                  <div key={course.id} className="card flex flex-col p-6">
                    <h3 className="text-xl">{t("pricing.course", { level: course.level })}</h3>
                    <p className="mt-2">
                      <span className="text-3xl font-semibold">{coursePrices[course.id]}</span>
                      <span className="text-muted"> {t("pricing.once")}</span>
                    </p>
                    <p className="mt-1 text-sm font-bold text-muted">
                      {t("pricing.courseNote", { from: course.freeUnits + 1 })}
                    </p>
                    {owned ? (
                      <p className="btn btn-ghost mt-6 pointer-events-none gap-2 text-ok">
                        <CheckIcon size={20} /> {t("pricing.owned")}
                      </p>
                    ) : (
                      <button
                        type="button"
                        disabled={busy !== null || !authEnabled}
                        onClick={() => start({ course: course.id })}
                        className="btn btn-ghost mt-6"
                      >
                        {busy === course.id
                          ? t("pricing.redirecting")
                          : user
                            ? t("pricing.buy", { level: course.level })
                            : t("pricing.signInToBuy")}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
      {error && <p className="mt-4 text-center font-bold text-bad">{error}</p>}
      {!authEnabled && (
        <p className="mt-4 text-center text-sm text-muted">
          {t("pricing.notConfigured")}
        </p>
      )}
      {/* Not translated, like the dev tools on /account. */}
      {staff && everyoneTests && (
        <p className="mt-8 text-center text-sm text-muted">
          Staff view: the store as a paying learner sees it, in Stripe&apos;s test mode (card 4242 4242 4242
          4242). Testers see &ldquo;You&apos;re Premium&rdquo; instead.
        </p>
      )}
    </div>
  );
}
