"use client";

// The exercises a learner got wrong, kept so they come back (November 2026; REWORK.md,
// part 4d). A miss used to return once, at the end of its lesson, and was then forgotten.
// Now it's also noted here, and a later lesson that is offered the exercise among its
// earlier ones (course/earlier) brings it back before any other. A first try that gets it
// right, there or in its own lesson played again, takes it off the list.
//
// On the device only, for now: an account's misses don't follow it to another device
// (that needs a table of their own). They do leave with the account: signing out, or
// another account signing in, clears them (components/app-provider), as it does progress.
import { createStore } from "@/lib/store";

const STORAGE_KEY = "slovko:misses:v1";
/** The most misses kept: past it the oldest go. */
const KEEP = 300;

/** By exercise ("lessonId#exerciseId", course/earlier's `earlierKey`): when it was last missed, and how many times. */
export type Misses = Record<string, { at: number; n: number }>;

const store = createStore<Misses>(
  {},
  () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Misses) : {};
    } catch {
      return {}; // private mode or corrupt data
    }
  },
  (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {}
  },
);

/** The misses as they are now. */
export const getMisses = (): Misses => store.get();

/** A first try at an exercise that can come back: a wrong one is noted, a right one clears its note. */
export function noteFirstTry(key: string, correct: boolean, now = Date.now()) {
  const misses = store.get();
  if (correct) {
    if (!(key in misses)) return;
    const rest = { ...misses };
    delete rest[key];
    store.set(rest);
    return;
  }
  const next = { ...misses, [key]: { at: now, n: (misses[key]?.n ?? 0) + 1 } };
  const keys = Object.keys(next);
  if (keys.length > KEEP) {
    keys.sort((a, b) => next[a].at - next[b].at);
    for (const old of keys.slice(0, keys.length - KEEP)) delete next[old];
  }
  store.set(next);
}

/** The device forgets them: a sign-out, another account, or the dev tools' reset. */
export function forgetMisses() {
  store.set({});
}
