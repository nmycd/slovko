"use client";

import { useRef } from "react";
import type { PointerEvent } from "react";
import { holdAutoplay, releaseAutoplay } from "@/lib/audio";
import { selectionHaptic } from "@/lib/haptics";
import { onScreen } from "@/lib/on-screen";

// The exercise bars of the lesson shown (StepNav, marked data-step-nav), as buttons in order.
const bars = () => onScreen<HTMLButtonElement>("[data-step-nav] li > button");

/**
 * Sliding a finger (or a pressed mouse) along a lesson's exercise bars opens each bar it
 * passes, as a tap on it does, to flip back through the lesson. Bars a tap can't open
 * (exercises still ahead) stop it at the last one that opens. Clips wait until the finger
 * lifts, so only the exercise it stops on plays; in the app, iOS's picker tick marks each bar.
 *
 * The handlers go on an element that stays while exercises change: opening one remounts
 * the exercise and the bars with it, so once the finger moves, that element captures it.
 */
export function useBarSwipe() {
  const swipe = useRef<{ id: number; x: number; on: number; moving: boolean; held: boolean } | null>(null);

  const end = (e: PointerEvent<HTMLElement>) => {
    const done = swipe.current;
    if (!done || e.pointerId !== done.id) return;
    swipe.current = null;
    if (done.held) releaseAutoplay();
    if (done.moving) selectionHaptic("end");
  };

  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (!e.isPrimary || e.button !== 0) return;
      if (!(e.target as Element | null)?.closest?.("[data-step-nav]")) return;
      const on = bars().findIndex((bar) => bar.getAttribute("aria-current") === "step");
      swipe.current = { id: e.pointerId, x: e.clientX, on, moving: false, held: false };
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const s = swipe.current;
      if (!s || e.pointerId !== s.id) return;
      if (!s.moving) {
        // A tap stays a tap until the finger has moved along the bars.
        if (Math.abs(e.clientX - s.x) < 6) return;
        s.moving = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Not a live pointer (a synthetic event): follow it as long as it stays over the bars.
        }
        selectionHaptic("start");
      }
      // The nearest bar to the finger that a tap could open.
      const all = bars();
      let nearest = -1;
      let distance = Infinity;
      all.forEach((bar, i) => {
        if (bar.disabled) return;
        const box = bar.getBoundingClientRect();
        const d = Math.abs(box.left + box.width / 2 - e.clientX);
        if (d < distance) {
          distance = d;
          nearest = i;
        }
      });
      if (nearest < 0 || nearest === s.on) return;
      if (!s.held) {
        s.held = true;
        holdAutoplay();
      }
      s.on = nearest;
      all[nearest].click();
      selectionHaptic("change");
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  };
}
