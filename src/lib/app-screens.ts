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

/** Whether this page goes without the app's top bar: in the app, on its own screens. */
export function useBareInApp(): boolean {
  const pathname = usePathname();
  return useInApp() && BARE_IN_APP.has(pathname);
}
