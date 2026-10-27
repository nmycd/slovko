"use client";

import { useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import { currentPlatform, shellTooOld, storeUrl } from "@/lib/platform";

const noopSubscribe = () => () => {};

/**
 * In an app older than the site supports (MIN_SHELL in lib/platform): covers the page
 * and asks the learner to update. Renders nothing in a browser.
 */
export function ShellGate() {
  const { t } = useApp();
  const tooOld = useSyncExternalStore(noopSubscribe, () => shellTooOld(), () => false);
  if (!tooOld) return null;
  const store = storeUrl(currentPlatform());
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="shell-gate-title"
      className="fixed inset-0 z-50 grid place-items-center bg-bg p-6 text-center"
    >
      <div className="max-w-sm">
        <h1 id="shell-gate-title" className="text-2xl">
          {t("app.update.title")}
        </h1>
        <p className="mt-3 text-muted">{t("app.update.body")}</p>
        {store && (
          <a href={store} className="btn mt-6 w-full">
            {t("app.update.button")}
          </a>
        )}
      </div>
    </div>
  );
}
