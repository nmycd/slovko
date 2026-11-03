"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { isApp } from "@/lib/platform";

// Pages the app shows as screens of their own, without the site's header and footer
// (MOBILE.md, "Differences"): sign-in carries its own logo and language choice there.
const BARE_IN_APP = new Set(["/login"]);

const noopSubscribe = () => () => {};

/** Whether this page drops the site's header and footer: in the app, on its own screens. */
export function useBareInApp(): boolean {
  const pathname = usePathname();
  const inApp = useSyncExternalStore(noopSubscribe, isApp, () => false);
  return inApp && BARE_IN_APP.has(pathname);
}
