"use client";

// Learner progress, persisted in localStorage and read by components via
// useSyncExternalStore (server snapshot = empty progress, so prerendering
// never touches localStorage or the clock).

import { createStore, type Listener } from "@/lib/store";

const STORAGE_KEY = "slovko:progress:v1";

export type Progress = {
  xp: number;
  streak: number;
  streakLastDay: string | null;
  dailyXp: { day: string; xp: number };
  dailyGoal: number;
  /** Finished lessons: best score, times finished, and when last finished (`at`, epoch ms; missing on older records). */
  completed: Record<string, { best: number; count: number; at?: number }>;
};

export const EMPTY_PROGRESS: Progress = {
  xp: 0,
  streak: 0,
  streakLastDay: null,
  dailyXp: { day: "", xp: 0 },
  dailyGoal: 20,
  completed: {},
};

export const progressStore = createStore<Progress>(
  EMPTY_PROGRESS,
  () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...EMPTY_PROGRESS, ...JSON.parse(saved) } : EMPTY_PROGRESS;
    } catch {
      return EMPTY_PROGRESS; // private mode or corrupt data
    }
  },
  (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {}
  },
);

/** Wall clock that ticks every 30 s (so the streak rolls over at midnight) and on demand. */
export const clockStore = (() => {
  const store = createStore(0, () => Date.now());
  let timer: ReturnType<typeof setInterval> | null = null;
  return {
    subscribe(listener: Listener) {
      const unsubscribe = store.subscribe(listener);
      timer ??= setInterval(() => store.set(Date.now()), 30_000);
      return unsubscribe;
    },
    get: store.get,
    tick: () => store.set(Date.now()),
  };
})();

/** Local calendar day (YYYY-MM-DD) of `now`, shifted by `offsetDays`. */
export function dayOf(now: number, offsetDays = 0): string {
  const d = new Date(now);
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString("sv-SE");
}

/** Streak as displayed: broken if the last active day was before yesterday. */
export function liveStreak(p: Progress, now: number): number {
  return p.streakLastDay === dayOf(now) || p.streakLastDay === dayOf(now, -1) ? p.streak : 0;
}

/** Progress after earning XP: today counts for the streak and the daily goal. */
export function withXp(p: Progress, xp: number, now: number): Progress {
  const today = dayOf(now);
  const streak =
    p.streakLastDay === today ? p.streak : p.streakLastDay === dayOf(now, -1) ? p.streak + 1 : 1;
  return {
    ...p,
    xp: p.xp + xp,
    streak,
    streakLastDay: today,
    dailyXp: { day: today, xp: (p.dailyXp.day === today ? p.dailyXp.xp : 0) + xp },
  };
}

/** Progress after finishing a lesson. */
export function withCompletedLesson(
  p: Progress,
  lessonId: string,
  score: number,
  xp: number,
  now: number,
): Progress {
  const prev = p.completed[lessonId];
  return {
    ...withXp(p, xp, now),
    completed: {
      ...p.completed,
      [lessonId]: { best: Math.max(prev?.best ?? 0, score), count: (prev?.count ?? 0) + 1, at: now },
    },
  };
}

/**
 * What a guest has earned, as sent with a sign-up: the new account keeps it in its user
 * metadata (`GUEST_PROGRESS_KEY`) until its first sign-in merges it, so a confirmation link
 * opened in another browser still finds it (components/app-provider). Everything else a
 * guest has (review cards, misses) follows from it or stays on the device, as an account's does.
 */
export type CarriedProgress = Pick<Progress, "xp" | "streak" | "streakLastDay" | "dailyXp" | "completed">;

/** The user metadata key a sign-up carries a guest's progress under. */
export const GUEST_PROGRESS_KEY = "guest_progress";

/** The device's progress to carry into a new account, or null when there's nothing to carry. */
export function carriedProgress(p: Progress): CarriedProgress | null {
  if (p.xp <= 0 && Object.keys(p.completed).length === 0) return null;
  const { xp, streak, streakLastDay, dailyXp, completed } = p;
  return { xp, streak, streakLastDay, dailyXp, completed };
}

const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const count = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

/** Carried progress read back from an account's metadata (anyone may write theirs), or null if it isn't any. */
export function readCarried(value: unknown): CarriedProgress | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const completed: Progress["completed"] = {};
  if (v.completed && typeof v.completed === "object") {
    for (const [id, c] of Object.entries(v.completed as Record<string, unknown>)) {
      if (!c || typeof c !== "object") continue;
      const { best, count: times, at } = c as Record<string, unknown>;
      if (!count(times)) continue;
      completed[id] = { best: Math.min(count(best), 100), count: count(times), ...(count(at) && { at: count(at) }) };
    }
  }
  const daily = v.dailyXp as Record<string, unknown> | undefined;
  return {
    xp: count(v.xp),
    streak: count(v.streak),
    streakLastDay: isDay(v.streakLastDay) ? v.streakLastDay : null,
    dailyXp: daily && isDay(daily.day) ? { day: daily.day, xp: count(daily.xp) } : { day: "", xp: 0 },
    completed,
  };
}

/**
 * Progress with a carried copy merged in: each lesson's best and most, the most XP, the
 * later streak and day. Safe to repeat: merging the same copy twice changes nothing.
 */
export function withCarried(p: Progress, c: CarriedProgress): Progress {
  const completed = { ...p.completed };
  for (const [id, theirs] of Object.entries(c.completed)) {
    const mine = completed[id];
    const at = Math.max(mine?.at ?? 0, theirs.at ?? 0);
    completed[id] = {
      best: Math.max(mine?.best ?? 0, theirs.best),
      count: Math.max(mine?.count ?? 0, theirs.count),
      ...(at > 0 && { at }),
    };
  }
  const later = (c.streakLastDay ?? "") > (p.streakLastDay ?? "");
  const sameDay = (c.streakLastDay ?? "") === (p.streakLastDay ?? "");
  const dailyXp =
    c.dailyXp.day > p.dailyXp.day
      ? c.dailyXp
      : c.dailyXp.day === p.dailyXp.day
        ? { day: p.dailyXp.day, xp: Math.max(p.dailyXp.xp, c.dailyXp.xp) }
        : p.dailyXp;
  return {
    ...p,
    xp: Math.max(p.xp, c.xp),
    streak: later ? c.streak : sameDay ? Math.max(p.streak, c.streak) : p.streak,
    streakLastDay: later ? c.streakLastDay : p.streakLastDay,
    dailyXp,
    completed,
  };
}

/** Dev tools: back to no progress on this device (the daily goal stays). */
export function resetProgress() {
  progressStore.set((p) => ({ ...EMPTY_PROGRESS, dailyGoal: p.dailyGoal }));
}
