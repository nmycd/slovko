"use client";

import { useEffect } from "react";

/**
 * Kill switch for the offline copies (public/sw.js). Set to false and deploy: every
 * browser and app then drops the service worker and what it kept on its next visit.
 */
const OFFLINE_COPIES = true;

/**
 * Registers public/sw.js, which keeps pages, pictures and audio for offline use
 * (MOBILE.md, "Offline"). Production builds only: in development it would hold on to
 * stale code, so there it removes any worker a local production build left behind.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (OFFLINE_COPIES && process.env.NODE_ENV === "production") {
      const controlled = navigator.serviceWorker.controller !== null;
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then(() => navigator.serviceWorker.ready)
        .then((registration) => {
          // This page loaded before the worker took over: tell it what to keep.
          if (controlled) return;
          const files = performance.getEntriesByType("resource").map((entry) => entry.name);
          registration.active?.postMessage({ page: location.href, files });
        })
        .catch(() => {});
      return;
    }
    void navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) void registration.unregister();
    });
    void caches.keys().then((names) => {
      for (const name of names) if (name.startsWith("slovko-")) void caches.delete(name);
    });
  }, []);
  return null;
}
