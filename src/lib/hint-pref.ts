"use client";

// Whether writing exercises show their hint (the answer's word shapes): the learner's
// last choice, kept on this device, so every writing exercise starts as the last one was
// left. Not synced to the account (a display preference, like the volume).
import { useSyncExternalStore } from "react";
import { createStore } from "@/lib/store";

const KEY = "slovko:hint";

const hintStore = createStore<boolean>(
  false,
  () => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  },
  (on) => {
    try {
      localStorage.setItem(KEY, on ? "1" : "0");
    } catch {}
  },
);

/** Whether the hint is on now, outside React. */
export const hintOn = (): boolean => hintStore.get();

/** The hint's on/off state and its setter, remembered across exercises and visits. */
export function useHint(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(hintStore.subscribe, hintStore.get, () => false);
  return [on, hintStore.set];
}
