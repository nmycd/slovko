"use client";

// The swipe tip under exercises on touch screens (a swipe from right to left checks, then
// continues): shown until the learner swipes once or taps it away, then never again on
// this device.
import { useSyncExternalStore } from "react";
import { createStore } from "@/lib/store";

const KEY = "slovko:swipe-tip-done";

const doneStore = createStore<boolean>(
  false,
  () => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  },
  (done) => {
    try {
      if (done) localStorage.setItem(KEY, "1");
    } catch {}
  },
);

const COARSE = "(pointer: coarse)";
const subscribeCoarse = (onChange: () => void) => {
  const query = window.matchMedia(COARSE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Whether to show the tip: a touch screen, and the learner hasn't swiped yet. */
export function useSwipeTip(): boolean {
  const done = useSyncExternalStore(doneStore.subscribe, doneStore.get, () => true);
  const coarse = useSyncExternalStore(subscribeCoarse, () => window.matchMedia(COARSE).matches, () => false);
  return coarse && !done;
}

/** The learner has swiped (or dismissed the tip): never show it again. */
export function swipeTipDone() {
  if (!doneStore.get()) doneStore.set(true);
}
