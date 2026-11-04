"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import { mobileOs, storeUrl } from "@/lib/platform";
import { createStore } from "@/lib/store";

const KEY = "slovko:app-nudge";

// Whether this device has had the card: once is enough, whatever the answer.
const seenStore = createStore<boolean>(
  false,
  () => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return true;
    }
  },
  (seen) => {
    try {
      if (seen) localStorage.setItem(KEY, "1");
    } catch {}
  },
);

const noopSubscribe = () => () => {};

/**
 * "Slovko is better in the app" (MOBILE.md, "Getting the app"): once per device, in a phone's
 * or tablet's browser, on the first page that isn't the landing page (which makes its own
 * case) or a mock exam. With the app in its store, a button to it; until then, that it's coming. Only where
 * there's an app to get: iOS now, Android once it has a store page. Never in the app.
 */
export function AppNudge() {
  const { t } = useApp();
  const pathname = usePathname();
  const seen = useSyncExternalStore(seenStore.subscribe, seenStore.get, () => true);
  const os = useSyncExternalStore(noopSubscribe, () => mobileOs(), () => null);
  const store = os && storeUrl(os);
  // Not over a mock exam either, which the app itself sends to a computer (model-test.tsx).
  const show = !seen && pathname !== "/" && !pathname.startsWith("/test/") && (os === "ios" || Boolean(store));

  // Focus goes to the card itself (screen readers start there; no ring on a button nobody
  // chose), Escape closes it.
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!show) return;
    card.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") seenStore.set(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show]);

  if (!show) return null;
  const close = () => seenStore.set(true);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      {/* A tap outside closes it too: a button, as iOS Safari ignores taps on plain elements. */}
      <button type="button" aria-hidden tabIndex={-1} onClick={close} className="absolute inset-0 bg-text/40" />
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-nudge-title"
        tabIndex={-1}
        className="relative w-full max-w-md rounded-t-3xl bg-bg px-6 pt-7 pb-8 text-center shadow-xl outline-none sm:rounded-3xl"
      >
        <Image src="/icons/icon-192.png" alt="" width={72} height={72} className="mx-auto rounded-2xl" />
        <h2 id="app-nudge-title" className="mt-4 text-2xl">
          {t("nudge.title")}
        </h2>
        <p className="mt-2 text-muted">{t("nudge.body")}</p>
        {store ? (
          <a href={store} onClick={close} className="btn mt-6 w-full">
            {t("nudge.get")}
          </a>
        ) : (
          <p className="mt-4 text-sm font-bold text-brand">{t("nudge.soon")}</p>
        )}
        <button type="button" onClick={close} className={`btn mt-3 w-full ${store ? "btn-ghost" : ""}`}>
          {t("nudge.continue")}
        </button>
      </div>
    </div>
  );
}
