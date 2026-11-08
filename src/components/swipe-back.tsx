"use client";

import { useEffect } from "react";
import { courses } from "@/lib/course/courses";
import { isApp } from "@/lib/platform";

// The screens the tabs open, a course's path among them: nothing behind them to go back to.
const ROOTS = new Set(["/learn/review", "/learn/practice", "/account", ...courses.map((c) => c.path)]);
// Going back from these would undo signing in.
const NO_BACK = new Set(["/", "/login", "/auth/confirm"]);

/** Whether a touch began where a sideways drag is something else's: typing, a slider, a strip that scrolls. */
function claimed(target: Element | null): boolean {
  if (!target?.closest) return true;
  if (target.closest("input, textarea, select, [contenteditable='true'], [data-no-swipe]")) return true;
  for (let el: Element | null = target; el && el !== document.documentElement; el = el.parentElement) {
    if (el.scrollWidth <= el.clientWidth + 1) continue;
    const { overflowX } = getComputedStyle(el);
    if (overflowX === "auto" || overflowX === "scroll") return true;
  }
  return false;
}

const shown = (el: Element) => el.getClientRects().length > 0;

/**
 * One step back: the overlay on top, if any (a word's card, a rule, a dialog), as Escape
 * closes it; else a step within the screen, marked `data-back-step` (in a lesson, the bar of
 * the exercise before the one open); else the screen's own close, marked `data-back` (a
 * lesson's ×, from its first exercise, which asks first once the lesson is under way);
 * `data-back="off"`, a close the swipe leaves alone (a mock exam under way); else back in the
 * history, except from a tab's own screen.
 */
function goBack() {
  const overlay = [...document.querySelectorAll<HTMLElement>("dialog[open], [aria-modal='true']")].filter(shown).at(-1);
  if (overlay) {
    if (overlay instanceof HTMLDialogElement) overlay.close();
    else window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    return;
  }
  const step = [...document.querySelectorAll<HTMLElement>("[data-back-step]")].filter(shown).at(-1);
  if (step) {
    step.click();
    return;
  }
  const close = [...document.querySelectorAll<HTMLElement>("[data-back]")].filter(shown).at(-1);
  if (close) {
    if (close.dataset.back !== "off") close.click();
    return;
  }
  const path = location.pathname.replace(/(.)\/$/, "$1");
  if (!ROOTS.has(path) && !NO_BACK.has(path)) history.back();
}

/**
 * In the app, a quick swipe to the right goes back or closes, anywhere (MOBILE.md, "Swiping
 * back"): iOS gives a web view no back gesture of its own, and the app has no back button.
 * As quick and as straight as a lesson's swipe to go on, which runs the other way, but from
 * the edge too. Not from a text box, a slider, the exercise bars (`data-no-swipe`) or a strip
 * that scrolls sideways. A word's meaning open on a reading text (`data-swipe-dismiss`) just
 * closes, as the touch itself closes it, and nothing else happens.
 */
export function SwipeBack() {
  useEffect(() => {
    if (!isApp()) return;
    let from: { x: number; y: number; at: number } | null = null;
    // Seen before the touch takes the focus away (GlossWord closes on any pointerdown).
    let dismissing = false;
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") dismissing = !!document.activeElement?.closest?.("[data-swipe-dismiss]");
    };
    const onStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      from = e.touches.length === 1 && !claimed(e.target as Element | null) ? { x: touch.clientX, y: touch.clientY, at: Date.now() } : null;
    };
    const onEnd = (e: TouchEvent) => {
      const start = from;
      from = null;
      if (!start) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Date.now() - start.at > 600 || dx < 60 || Math.abs(dy) > dx / 2) return;
      if (dismissing) return;
      goBack();
    };
    window.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, { capture: true });
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, []);
  return null;
}
