"use client";

import { useEffect } from "react";
import { viewportExtras } from "@/lib/platform";

/**
 * Keeps what lib/platform's `viewportExtras` adds on the page's viewport tags: in the app,
 * viewport-fit=cover (the safe areas, which its boot script already set before the first
 * paint); on an iPhone or iPad, maximum-scale=1, so a text field doesn't zoom the page in.
 * Next.js renders the viewport tag afresh on some navigations, and the page can carry two
 * (iOS follows the last), so every one gets them. Nothing on a computer or Android.
 */
export function AppViewport() {
  useEffect(() => {
    const extras = viewportExtras();
    if (extras.length === 0) return;
    const add = () => {
      for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="viewport"]')) {
        for (const extra of extras) {
          if (!meta.content.includes(extra.split("=")[0])) meta.content += `, ${extra}`;
        }
      }
    };
    add();
    const observer = new MutationObserver(add);
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["content"] });
    return () => observer.disconnect();
  }, []);
  return null;
}
