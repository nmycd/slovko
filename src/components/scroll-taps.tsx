"use client";

import { useEffect } from "react";
import { isApp } from "@/lib/platform";

// Within this long of each other, the shell's tap and the page's own click are one tap.
const SAME_TAP_MS = 600;

/**
 * In the app, presses controls marked `data-scroll-tap` when they're tapped while the
 * page still glides after a flick. iOS spends such a tap on stopping the glide and keeps
 * it from the page altogether; the shell catches it (ios/App/App/AppViewController.swift,
 * shell 6) and sends "slovko:scroll-tap" with where it landed. Other controls ignore it,
 * as iOS meant: a tap to stop scrolling shouldn't open a lesson. In a browser, and in
 * older shells, nothing ever arrives (MOBILE.md, "Taps while gliding").
 */
export function ScrollTaps() {
  useEffect(() => {
    if (!isApp()) return;
    const selector = "[data-scroll-tap]";
    // Near the glide's end the page may hear the tap after all: whichever comes second is dropped.
    let pressed: { el: Element; at: number } | null = null;
    let clicked: { el: Element; at: number } | null = null;
    const recent = (last: { el: Element; at: number } | null, el: Element) =>
      last !== null && last.el === el && performance.now() - last.at < SAME_TAP_MS;

    const onScrollTap = (e: Event) => {
      const { x, y } = (e as CustomEvent<{ x?: number; y?: number }>).detail ?? {};
      if (typeof x !== "number" || typeof y !== "number") return;
      const el = document.elementFromPoint(x, y)?.closest<HTMLElement>(selector);
      if (!el || recent(clicked, el)) return;
      pressed = { el, at: performance.now() };
      el.click();
    };
    const onClick = (e: MouseEvent) => {
      if (!e.isTrusted) return;
      const el = (e.target as Element | null)?.closest?.(selector);
      if (!el) return;
      if (recent(pressed, el)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      clicked = { el, at: performance.now() };
    };

    window.addEventListener("slovko:scroll-tap", onScrollTap);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("slovko:scroll-tap", onScrollTap);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
