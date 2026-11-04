"use client";

import { useEffect } from "react";
import { useInApp } from "@/lib/app-screens";

/**
 * Keeps the app's pages laid out under the status bar and the home indicator
 * (viewport-fit=cover), as lib/platform's boot script set them before the first paint:
 * Next.js renders the viewport tag afresh on some navigations, and the page can carry two
 * (iOS follows the last), so every one gets it. Nothing in a browser.
 */
export function AppViewport() {
  const inApp = useInApp();
  useEffect(() => {
    if (!inApp) return;
    const cover = () => {
      for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="viewport"]')) {
        if (!meta.content.includes("viewport-fit")) meta.content += ", viewport-fit=cover";
      }
    };
    cover();
    const observer = new MutationObserver(cover);
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["content"] });
    return () => observer.disconnect();
  }, [inApp]);
  return null;
}
