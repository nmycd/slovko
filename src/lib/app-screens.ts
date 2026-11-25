"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { isApp } from "@/lib/platform";

// How the app frames the site's pages (MOBILE.md, "Differences"): no site header or
// footer, a bar with the streak and XP on top, tabs at the bottom (app-tab-bar.tsx).
// Pages listed here are screens of their own, without the top bar: sign-in carries its
// own logo and language choice.
const BARE_IN_APP = new Set(["/login"]);

const noopSubscribe = () => () => {};

/** Whether this page runs inside the app: false while server-rendering and hydrating. */
export function useInApp(): boolean {
  return useSyncExternalStore(noopSubscribe, isApp, () => false);
}

/**
 * The app's first version is free (the owner, 2026-11-25; MOBILE.md, "Payments"): until it
 * sells through In-App Purchase, every signed-in account there has everything Premium
 * opens (app-provider), and the app shows no plan, price or paywall. Set it to false when
 * In-App Purchase comes in.
 */
export const APP_IS_FREE = true;

/** Whether this page is in the app while the app is free (APP_IS_FREE): false while server-rendering and hydrating. */
export function useFreeInApp(): boolean {
  return useInApp() && APP_IS_FREE;
}

/**
 * Whether this page may sell through Stripe: never in the app, where Apple (and later
 * Google Play) want digital purchases made through their own stores (MOBILE.md,
 * "Payments"). Until the app sells through In-App Purchase, its paywalls only say that
 * buying in the app is coming soon: no price, button or link.
 */
export function useStripeShown(): boolean {
  return !useInApp();
}

/** Whether this page goes without the app's top bar: in the app, on its own screens. */
export function useBareInApp(): boolean {
  const pathname = usePathname();
  return useInApp() && BARE_IN_APP.has(pathname);
}
