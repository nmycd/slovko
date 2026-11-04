"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/app-provider";
import { useStripeShown } from "@/lib/app-screens";
import { courseById, type CourseId } from "@/lib/course/courses";
import { coursePrices, forSale, type BundleId, type PlanId } from "@/lib/plans";

/**
 * Starts a Stripe Checkout for Premium (`{ plan }`), one course (`{ course }`) or a bundle
 * (`{ bundle }`), and sends the browser there. Signed-out visitors go to sign-in first and
 * come back. `busy`: the plan, course or bundle on its way to Stripe.
 */
export function useCheckout() {
  const router = useRouter();
  const { user, t } = useApp();
  const [busy, setBusy] = useState<PlanId | CourseId | BundleId | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function start(what: { plan: PlanId } | { course: CourseId } | { bundle: BundleId }) {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setBusy("plan" in what ? what.plan : "course" in what ? what.course : what.bundle);
    setError(null);
    const data = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(what),
    })
      .then((res) => res.json() as Promise<{ url?: string; error?: string }>)
      .catch(() => ({ url: undefined, error: undefined }));
    if (data.url) {
      window.location.assign(data.url);
    } else {
      setError(data.error ?? t("common.error"));
      setBusy(null);
    }
  }

  return { busy, error, start };
}

/**
 * The ways into a course's Premium units, for its paywalls and its path's side card: the
 * course on its own (to whoever can open it, lib/plans), or Premium, which opens every course.
 */
export function UnlockButtons({ course }: { course: CourseId }) {
  const { authEnabled, dev, staff, t } = useApp();
  const { busy, error, start } = useCheckout();
  const stripe = useStripeShown();
  const info = courseById(course);
  if (!stripe) return <p className="text-center font-semibold text-muted">{t("app.purchase.soon")}</p>;
  if (!forSale(info, { dev, staff })) {
    return (
      <Link href="/pricing" className="btn btn-gold w-full">
        {t("lesson.paywall.button")}
      </Link>
    );
  }
  return (
    <div className="flex w-full flex-col gap-3">
      <button
        type="button"
        disabled={busy !== null || !authEnabled}
        onClick={() => start({ course })}
        className="btn btn-gold w-full"
      >
        {busy ? t("pricing.redirecting") : t("unlock.buy", { level: info.level, price: coursePrices[course] })}
      </button>
      <Link href="/pricing" className="btn btn-ghost w-full">
        {t("unlock.premium")}
      </Link>
      {error && <p className="text-center text-sm font-bold text-bad">{error}</p>}
    </div>
  );
}
