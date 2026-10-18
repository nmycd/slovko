"use client";

// Whether writing exercises show their hint (the answer's word shapes): the learner's
// last choice, kept on this device, so every writing exercise starts as the last one was
// left. Not synced to the account (a display preference, like the volume).
import { createContext, useContext, useSyncExternalStore } from "react";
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

const Scope = createContext<[boolean, (on: boolean) => void] | null>(null);

/**
 * Inside it, the hint is on or off by the given state instead of the learner's remembered
 * choice: an exercise shown on a page (the landing page) mustn't change their lessons.
 */
export const HintScope = Scope.Provider;

/** The hint's on/off state and its setter, remembered across exercises and visits. */
export function useHint(): [boolean, (on: boolean) => void] {
  const scoped = useContext(Scope);
  const on = useSyncExternalStore(hintStore.subscribe, hintStore.get, () => false);
  return scoped ?? [on, hintStore.set];
}
