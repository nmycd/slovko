"use client";

import { useSyncExternalStore } from "react";
import { renderSVG } from "uqr";
import { useApp } from "@/components/app-provider";
import { AppleIcon, CloseIcon } from "@/components/icons";
import { useInApp } from "@/lib/app-screens";
import { listedStores, mobileOs, type AppPlatform } from "@/lib/platform";
import { createStore } from "@/lib/store";

// "Slovko on your phone" (MOBILE.md, "Getting the app"): a line under the landing page's
// sign-in buttons, a card in the course path's side column that a learner can close for
// good, and a section in Profile that stays. All wait for the app to be in a store
// (STORE_URLS in lib/platform), and never show in the app.

const CLOSED = "slovko:app-card-closed";

const closedStore = createStore<boolean>(
  false,
  () => {
    try {
      return localStorage.getItem(CLOSED) === "1";
    } catch {
      return false;
    }
  },
  (closed) => {
    try {
      if (closed) localStorage.setItem(CLOSED, "1");
    } catch {}
  },
);

const noopSubscribe = () => () => {};

/** The stores to point at: none in the app, or before the app is listed. */
function useStores() {
  return useInApp() ? [] : listedStores();
}

/**
 * The landing page's line under its sign-in buttons: "Also on [App Store]". Shown before the
 * app is listed too (the owner's call), as a badge that leads nowhere yet.
 */
export function GetTheAppLinks() {
  const { t } = useApp();
  const inApp = useInApp();
  const listed = listedStores();
  if (inApp) return null;
  const pill = "inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 font-semibold text-text";
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-muted">
      {t("getApp.alsoOn")}
      {listed.length ? (
        listed.map(({ platform, url }) => (
          <a key={platform} href={url} className={`${pill} hover:bg-surface`}>
            <StoreName platform={platform} />
          </a>
        ))
      ) : (
        <span title={t("nudge.soon")} className={`${pill} cursor-default`}>
          <StoreName platform="ios" />
        </span>
      )}
    </p>
  );
}

/** The side column's card: closed once, gone on this device. */
export function GetTheAppCard() {
  const { t } = useApp();
  const stores = useStores();
  const closed = useSyncExternalStore(closedStore.subscribe, closedStore.get, () => true);
  if (!stores.length || closed) return null;
  return (
    <div className="card relative p-5">
      <button
        type="button"
        onClick={() => closedStore.set(true)}
        aria-label={t("common.dismiss")}
        className="absolute top-3 right-3 rounded-full p-1.5 text-muted hover:bg-surface hover:text-text"
      >
        <CloseIcon size={16} />
      </button>
      <GetTheAppBody stores={stores} />
    </div>
  );
}

/** Profile's section: always there for whoever looks for it. */
export function GetTheAppSection() {
  const stores = useStores();
  if (!stores.length) return null;
  return (
    <div className="card mt-6 p-5">
      <GetTheAppBody stores={stores} />
    </div>
  );
}

function GetTheAppBody({ stores }: { stores: { platform: AppPlatform; url: string }[] }) {
  const { t } = useApp();
  // A code to scan only away from a phone: on one, the store buttons do it.
  const origin = useSyncExternalStore(noopSubscribe, () => (mobileOs() ? null : location.origin), () => null);
  return (
    <>
      <h2 className="pr-6 text-lg">{t("getApp.title")}</h2>
      <p className="mt-1 text-muted">{t("getApp.body")}</p>
      {origin && (
        <div className="mt-4 flex items-center gap-4">
          {/* Our own /get-app, which sends each phone to its store. */}
          <div
            aria-hidden
            className="size-24 shrink-0 overflow-hidden rounded-lg border border-border [&_svg]:size-full"
            dangerouslySetInnerHTML={{ __html: renderSVG(`${origin}/get-app`, { border: 1 }) }}
          />
          <p className="text-sm text-muted">{t("getApp.scan")}</p>
        </div>
      )}
      <div className="mt-4 space-y-2">
        {stores.map(({ platform, url }) => (
          <a key={platform} href={url} className="btn btn-ghost flex w-full items-center justify-center gap-2">
            <StoreName platform={platform} />
          </a>
        ))}
      </div>
    </>
  );
}

/** A store by its own name, as on its badges: short enough for a side column in every language. */
function StoreName({ platform }: { platform: AppPlatform }) {
  return platform === "ios" ? (
    <>
      <AppleIcon size={18} />
      App Store
    </>
  ) : (
    <>Google Play</>
  );
}
