"use client";

import { useSyncExternalStore } from "react";
import { renderSVG } from "uqr";
import { useApp } from "@/components/app-provider";
import { AppleIcon, CloseIcon } from "@/components/icons";
import { useInApp } from "@/lib/app-screens";
import type { MessageKey } from "@/lib/i18n";
import { listedStores, mobileOs, type AppPlatform } from "@/lib/platform";
import { createStore } from "@/lib/store";

// "Slovko on your phone" (MOBILE.md, "Getting the app"): a line under the landing page's
// sign-in buttons, a card in the course path's side column that a learner can close for
// good, and a section in Profile that stays. Until the app is in a store (STORE_URLS in
// lib/platform), each shows as it will then, with an App Store badge that leads nowhere
// ("Coming soon" on hover). Never in the app.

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

/** A store to point at; `url` is null while the app isn't listed there yet. */
type Store = { platform: AppPlatform; url: string | null };

/**
 * The stores to point at: none in the app; before the app is listed, the App Store without
 * a link (shown already, the owner's call).
 */
function useStores(): Store[] {
  const listed = listedStores();
  if (useInApp()) return [];
  return listed.length ? listed : [{ platform: "ios", url: null }];
}

/** A store's link, or before the app is listed there, the same badge leading nowhere. */
function StoreLink({ store, className }: { store: Store; className: string }) {
  const { t } = useApp();
  return store.url ? (
    <a href={store.url} className={className}>
      <StoreName platform={store.platform} />
    </a>
  ) : (
    <span role="link" aria-disabled="true" title={t("nudge.soon")} className={`${className} cursor-not-allowed`}>
      <StoreName platform={store.platform} />
    </span>
  );
}

/** The landing page's line under its sign-in buttons: "Also on [App Store]". */
export function GetTheAppLinks() {
  const { t } = useApp();
  const stores = useStores();
  if (!stores.length) return null;
  const pill = "inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 font-semibold text-text";
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-muted">
      {t("getApp.alsoOn")}
      {stores.map((store) => (
        <StoreLink key={store.platform} store={store} className={`${pill} ${store.url ? "hover:bg-surface" : ""}`} />
      ))}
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
  // Not while server-rendering, which can't tell the app (where it never shows) from a browser.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!hydrated || !stores.length) return null;
  return (
    <div className="card mt-6 p-5">
      <GetTheAppBody stores={stores} />
    </div>
  );
}

/**
 * Where a website paywall or the pricing page sends a buyer while the website doesn't sell
 * (WEB_SALES in lib/plans): Premium and the courses are bought in the iPhone app, and open
 * here too. The App Store's badge, and away from a phone a code to scan.
 */
export function BuyInTheApp({ className = "" }: { className?: string }) {
  const stores = useStores();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!hydrated || !stores.length) return null;
  return (
    <div className={`w-full rounded-2xl border border-border p-5 text-left ${className}`}>
      <GetTheAppBody stores={stores} title="store.appOnly.title" body="store.appOnly.body" />
    </div>
  );
}

function GetTheAppBody({
  stores,
  title = "getApp.title",
  body = "getApp.body",
}: {
  stores: Store[];
  title?: MessageKey;
  body?: MessageKey;
}) {
  const { t } = useApp();
  // A code to scan only away from a phone: on one, the store buttons do it.
  const origin = useSyncExternalStore(noopSubscribe, () => (mobileOs() ? null : location.origin), () => null);
  return (
    <>
      <h2 className="pr-6 text-lg">{t(title)}</h2>
      <p className="mt-1 text-muted">{t(body)}</p>
      {origin && (
        <div className="mt-4 flex items-center gap-4">
          {/* Our own /get-app, which sends each phone to its store (to the site until then). */}
          <div
            aria-hidden
            className="size-24 shrink-0 overflow-hidden rounded-lg border border-border [&_svg]:size-full"
            dangerouslySetInnerHTML={{ __html: renderSVG(`${origin}/get-app`, { border: 1 }) }}
          />
          <p className="text-sm text-muted">{t("getApp.scan")}</p>
        </div>
      )}
      <div className="mt-4 space-y-2">
        {stores.map((store) => (
          <StoreLink
            key={store.platform}
            store={store}
            // Unlisted, the badge keeps its look but not a button's hover.
            className={`btn btn-ghost flex w-full items-center justify-center gap-2 ${store.url ? "" : "[--btn-hover:transparent]"}`}
          />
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
