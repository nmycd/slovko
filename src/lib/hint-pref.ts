"use client";

// Whether writing exercises show their hint (the answer's word shapes): the learner's
// last choice, kept on this device, so every writing exercise starts as the last one was
// left. Not synced to the account (a display preference, like the volume). Graded
// reading's hint (every word pointing at its card) is a setting of its own, kept apart.
import { createContext, useContext, useSyncExternalStore } from "react";
import { createStore } from "@/lib/store";

/** A remembered on/off, kept on this device under `key`. */
function hintStore(key: string) {
  return createStore<boolean>(
    false,
    () => {
      try {
        return localStorage.getItem(key) === "1";
      } catch {
        return false;
      }
    },
    (on) => {
      try {
        localStorage.setItem(key, on ? "1" : "0");
      } catch {}
    },
  );
}

const writingHint = hintStore("slovko:hint");
const readingHint = hintStore("slovko:reading-hint");

/** Whether the writing hint is on now, outside React. */
export const hintOn = (): boolean => writingHint.get();

const Scope = createContext<[boolean, (on: boolean) => void] | null>(null);

/**
 * Inside it, the hint is on or off by the given state instead of the learner's remembered
 * choice: an exercise shown on a page (the landing page) mustn't change their lessons.
 */
export const HintScope = Scope.Provider;

/** The writing hint's on/off state and its setter, remembered across exercises and visits. */
export function useHint(): [boolean, (on: boolean) => void] {
  const scoped = useContext(Scope);
  const on = useSyncExternalStore(writingHint.subscribe, writingHint.get, () => false);
  return scoped ?? [on, writingHint.set];
}

/** Graded reading's hint, remembered like the writing one but apart from it. */
export function useReadingHint(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(readingHint.subscribe, readingHint.get, () => false);
  return [on, readingHint.set];
}
