"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import { BuyInTheApp } from "@/components/get-the-app";
import { useInApp } from "@/lib/app-screens";
import {
  appStoreAvailable,
  buyFromAppStore,
  restoreFromAppStore,
  useStoreProducts,
  type StoreProduct,
} from "@/lib/app-store";
import { courseById, type CourseId } from "@/lib/course/courses";
import {
  appStoreProducts,
  bundleById,
  coursePrices,
  forSale,
  plans,
  type Bundle,
  type BundleId,
  type PlanId,
  WEB_SALES,
} from "@/lib/plans";

/** What can be bought: Premium on a plan, one course, or a bundle of courses. */
export type Purchase = { plan: PlanId } | { course: CourseId } | { bundle: BundleId };

/**
 * How this page sells: Stripe in a browser, the App Store in an app that can (lib/app-store),
 * "app-only" in a browser while the website doesn't sell (WEB_SALES: the plans show, and
 * point to the iPhone app), or nothing (an app older than shell 7, or the App Store not set
 * up yet), when paywalls say buying in the app is coming soon. Apple wants an app's digital
 * purchases made through its own store, so the app never shows Stripe (MOBILE.md, "Payments").
 */
export type Store = "stripe" | "app-store" | "app-only" | null;

const noopSubscribe = () => () => {};

export function useStore(): Store {
  const inApp = useInApp();
  const appStore = useSyncExternalStore(noopSubscribe, appStoreAvailable, () => false);
  return !inApp ? (WEB_SALES ? "stripe" : "app-only") : appStore ? "app-store" : null;
}

const keyOf = (what: Purchase) => ("plan" in what ? what.plan : "course" in what ? what.course : what.bundle);

/** The App Store product a purchase is (lib/plans). */
function productOf(what: Purchase): string {
  return "plan" in what
    ? appStoreProducts.plans[what.plan]
    : "course" in what
      ? appStoreProducts.courses[what.course]
      : appStoreProducts.bundles[what.bundle];
}

/** The web's prices (lib/plans), which Stripe charges. */
function webPrice(what: Purchase): string {
  return "plan" in what ? plans[what.plan].price : "course" in what ? coursePrices[what.course] : bundleById(what.bundle)!.price;
}

/**
 * Buying, wherever the page runs. In a browser `start` asks for the tick box first (`consent`,
 * which the caller renders), then opens a Stripe Checkout and sends the browser there
 * (signed-out visitors go to sign-in first and come back); in the app it opens Apple's
 * purchase sheet, has the server record what was bought and reloads the profile.
 * `price`: what it costs here, as the store shows it (the App Store's in the learner's own
 * currency): "…" while the App Store's prices load, null when the App Store doesn't list it.
 * `busy`: the plan, course or bundle being bought.
 */
export function useCheckout() {
  const router = useRouter();
  const { user, refreshProfile, t } = useApp();
  const store = useStore();
  const products = useStoreProducts();
  const [busy, setBusy] = useState<PlanId | CourseId | BundleId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // What the tick box before Stripe's checkout is open for.
  const [asking, setAsking] = useState<Purchase | null>(null);

  function price(what: Purchase): string | null {
    if (store !== "app-store") return webPrice(what);
    if (products === null) return "…";
    return products[productOf(what)]?.priceString ?? null;
  }

  /** What a bundle's courses cost one by one, in the same store and currency. */
  function bundleInstead(bundle: Bundle): string | null {
    if (store !== "app-store") return bundle.instead;
    const parts = bundle.courses.map((course) => products?.[appStoreProducts.courses[course]]);
    if (!parts.every((p): p is StoreProduct => !!p)) return null;
    const sum = parts.reduce((total, p) => total + p.price, 0);
    return new Intl.NumberFormat(undefined, { style: "currency", currency: parts[0].currencyCode }).format(sum);
  }

  async function start(what: Purchase) {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (store === "app-only") return;
    // On the website, the buyer first asks for access to start at once (ConsentDialog).
    if (store === "stripe") {
      setError(null);
      setAsking(what);
      return;
    }
    if (store !== "app-store") return;
    setBusy(keyOf(what));
    setError(null);
    setNotice(null);
    try {
      const outcome = await buyFromAppStore(productOf(what));
      if (outcome === "bought") await refreshProfile();
      if (outcome === "pending") setNotice(t("store.pending"));
    } catch (err) {
      console.error("App Store purchase failed:", err);
      setError(t("store.failed"));
    }
    setBusy(null);
  }

  /** Stripe's checkout, once the tick box is ticked: the server refuses it otherwise. */
  async function pay(what: Purchase) {
    setAsking(null);
    setBusy(keyOf(what));
    setError(null);
    setNotice(null);
    const data = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...what, consent: true }),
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

  /** The label of a button that's buying: Stripe's page loads, or Apple's sheet is up. */
  const busyLabel = t(store === "app-store" ? "store.buying" : "pricing.redirecting");

  const consent = asking && (
    <ConsentDialog what={asking} price={webPrice(asking)} onCancel={() => setAsking(null)} onContinue={() => pay(asking)} />
  );

  return { store, busy, busyLabel, error, notice, price, bundleInstead, start, consent };
}

/**
 * The tick box before Stripe's checkout. In the European Union a buyer has 14 days to withdraw
 * from an online purchase. For a course bought for good, that right ends when access starts
 * only if they asked for it to start at once and know they lose the right; Premium, started at
 * once, can still be withdrawn within 14 days for the unused part (terms, "Your right to
 * withdraw"). Stripe's own checkout can't word its tick box so under Managed Payments, so it's
 * asked here; the server records it on the payment (`withdrawal_waiver`) and the purchase
 * email confirms it.
 */
function ConsentDialog({
  what,
  price,
  onCancel,
  onContinue,
}: {
  what: Purchase;
  price: string;
  onCancel: () => void;
  onContinue: () => void;
}) {
  const { t } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const [ticked, setTicked] = useState(false);
  // Not closed on cleanup: its close event would count as Cancel (React runs effects twice in
  // development); the dialog leaves with the component.
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  const item =
    "plan" in what
      ? `${t("nav.premium")} · ${t(plans[what.plan].label)}`
      : "course" in what
        ? t("pricing.course", { level: courseById(what.course).level })
        : t("pricing.bundle.title", {
            levels: bundleById(what.bundle)!.courses.map((id) => courseById(id).level).join(" + "),
          });
  const cost = "plan" in what ? `${price} / ${t(plans[what.plan].per)}` : price;
  return (
    <dialog
      ref={dialog}
      onClose={onCancel}
      // A click on the backdrop (the dialog itself, outside its card) closes it.
      onClick={(e) => e.target === dialog.current && onCancel()}
      aria-labelledby="consent-title"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl bg-transparent p-0 backdrop:bg-text/30"
    >
      <div className="card space-y-4 p-6">
        <h2 id="consent-title" className="text-xl">
          {t("checkout.consent.title")}
        </h2>
        <p className="flex justify-between gap-3 font-semibold">
          <span>{item}</span>
          <span className="shrink-0">{cost}</span>
        </p>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={ticked}
            onChange={(e) => setTicked(e.target.checked)}
            className="mt-1 size-4 shrink-0 accent-[var(--brand)]"
          />
          {/* Premium can still be withdrawn within 14 days, for the unused part (the terms). */}
          <span>{t("plan" in what ? "checkout.consent.waiverPremium" : "checkout.consent.waiver")}</span>
        </label>
        <div className="text-sm">
          <p className="text-muted">{t("checkout.consent.agree")}</p>
          <p className="mt-1">
            {/* A new tab, so the box stays as it is here. */}
            <a href="/terms" target="_blank" className="font-semibold text-brand underline underline-offset-2">
              {t("footer.terms")}
            </a>
            {" · "}
            <a href="/refunds" target="_blank" className="font-semibold text-brand underline underline-offset-2">
              {t("footer.refunds")}
            </a>
          </p>
        </div>
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancel} className="btn btn-ghost">
            {t("checkout.consent.cancel")}
          </button>
          <button type="button" onClick={onContinue} disabled={!ticked} className="btn btn-gold">
            {t("checkout.consent.continue")}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/**
 * The ways into a course's Premium units, for its paywalls and its path's side card: the
 * course on its own (to whoever can open it, lib/plans), or Premium, which opens every course.
 * `options` (the side card) leads to the pricing page instead, where the other courses, the
 * bundles and Premium stand next to this one: the owner's call of 2026-12-01, after a buyer
 * saw only "Buy A1" there.
 */
export function UnlockButtons({ course, options = false }: { course: CourseId; options?: boolean }) {
  const { authEnabled, dev, staff, t } = useApp();
  const { store, busy, busyLabel, error, notice, price, start, consent } = useCheckout();
  const info = courseById(course);
  if (!store) return <p className="text-center font-semibold text-muted">{t("app.purchase.soon")}</p>;
  // The website points to the app while it doesn't sell (WEB_SALES).
  if (store === "app-only") return <BuyInTheApp />;
  if (options) {
    return (
      <Link href="/pricing" className="btn btn-gold w-full">
        {t("unlock.options")}
      </Link>
    );
  }
  const cost = price({ course });
  if (!forSale(info, { dev, staff }) || cost === null) {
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
        disabled={busy !== null || !authEnabled || cost === "…"}
        onClick={() => start({ course })}
        className="btn btn-gold w-full"
      >
        {busy ? busyLabel : t("unlock.buy", { level: info.level, price: cost })}
      </button>
      <Link href="/pricing" className="btn btn-ghost w-full">
        {t("unlock.premium")}
      </Link>
      {notice && <p className="text-center text-sm font-bold text-muted">{notice}</p>}
      {error && <p className="text-center text-sm font-bold text-bad">{error}</p>}
      {consent}
    </div>
  );
}

/**
 * "Restore purchases", which Apple requires wherever an app sells (the app's pricing page
 * and Profile): what this Apple ID bought comes back to the account signed in.
 */
export function RestorePurchases({ className = "" }: { className?: string }) {
  const { refreshProfile, t } = useApp();
  const [state, setState] = useState<"idle" | "busy" | "done" | "nothing" | "failed">("idle");

  async function restore() {
    setState("busy");
    try {
      const owned = await restoreFromAppStore();
      await refreshProfile();
      setState(owned.premium || owned.courses.length > 0 ? "done" : "nothing");
    } catch (err) {
      console.error("Restoring purchases failed:", err);
      setState("failed");
    }
  }

  return (
    <div className={`text-center ${className}`}>
      <button
        type="button"
        onClick={restore}
        disabled={state === "busy"}
        className="text-sm font-semibold text-brand underline-offset-2 hover:underline disabled:opacity-60"
      >
        {state === "busy" ? "…" : t("store.restore")}
      </button>
      {state === "done" && <p className="mt-1 text-sm font-bold text-ok">{t("store.restored")}</p>}
      {state === "nothing" && <p className="mt-1 text-sm font-bold text-muted">{t("store.nothingToRestore")}</p>}
      {state === "failed" && <p className="mt-1 text-sm font-bold text-bad">{t("store.failed")}</p>}
    </div>
  );
}
