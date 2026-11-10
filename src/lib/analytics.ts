"use client";

// Tester analytics (ANALYTICS.md): every answer, lessons and sessions started, finished
// or left, and problems reported on an exercise, stored as the learner's own rows
// (migration 0008), which only the owner reads. Events wait in an outbox on the device
// and go a batch at a time, like review cards (lib/review/store): nothing in the app
// waits for them, and what can't be sent now (offline, say) goes on a later visit.
import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";
import type { Answer, Resolution } from "@/components/lesson/exercises";
import { courseOf } from "@/lib/course/courses";
import type { Exercise } from "@/lib/course/types";
import { isSupabaseConfigured } from "@/lib/env";
import { hintOn } from "@/lib/hint-pref";
import { localeStore } from "@/lib/i18n/locale-store";
import { reviewCounts } from "@/lib/review/session";
import { getReviewCards } from "@/lib/review/store";

type Table = "answer_events" | "lesson_events" | "problem_reports";
const TABLES: Table[] = ["answer_events", "lesson_events", "problem_reports"];
/** `id` is made here, so a batch sent twice is stored once; `user_id` once known. */
type Row = Record<string, unknown> & { id: string; user_id?: string };
type Queued = { table: Table; row: Row };

const STORAGE_KEY = "slovko:log:v1";
const BACKLOG_KEY = "slovko:log:backlog";
/** Events kept waiting at most (a device offline for weeks): beyond that the oldest go. */
const MAX_WAITING = 500;
const BATCH = 100;

let account: { supabase: SupabaseClient; userId: string } | null = null;
let outbox: Queued[] | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let sending = false;

function waiting(): Queued[] {
  if (!outbox) {
    try {
      outbox = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as Queued[];
    } catch {
      outbox = [];
    }
  }
  return outbox;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(waiting()));
  } catch {}
}

function enqueue(table: Table, row: Record<string, unknown>, now = false) {
  if (!isSupabaseConfigured || typeof window === "undefined") return;
  const box = waiting();
  box.push({ table, row: { id: newId(), ...(account && { user_id: account.userId }), ...row } });
  if (box.length > MAX_WAITING) box.splice(0, box.length - MAX_WAITING);
  save();
  // A page being left (or put away) may not get another chance.
  if (now || box.length >= 20 || document.visibilityState === "hidden") void flush();
  else timer ??= setTimeout(() => void flush(), 3000);
}

/** Network trouble, an expired session, the server busy: worth sending again later. */
const passing = (status: number) => status === 0 || status === 401 || status === 408 || status === 429 || status >= 500;

async function flush() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (!account || sending || !waiting().length) return;
  const { supabase, userId } = account;
  sending = true;
  // Ids sent (or refused for good), and whether anything should be tried again later.
  const done = new Set<string>();
  let later = false;
  try {
    for (const table of TABLES) {
      const batch = waiting().filter((e) => e.table === table).slice(0, BATCH);
      if (!batch.length) continue;
      const rows = batch.map((e) => ({ ...e.row, user_id: e.row.user_id ?? userId }));
      const { error, status } = await supabase.from(table).insert(rows);
      if (!error) {
        rows.forEach((r) => done.add(r.id));
      } else if (error.code === "23505") {
        // Some were stored already (a reply lost on the way, another tab): one at a time.
        for (const row of rows) {
          const one = await supabase.from(table).insert(row);
          if (!one.error || one.error.code === "23505" || !passing(one.status)) done.add(row.id);
          else later = true;
        }
      } else if (passing(status)) {
        later = true;
      } else {
        // Refused (another account's events, a value out of range): sending again won't help.
        console.error(`Logging to ${table} failed:`, error.message);
        rows.forEach((r) => done.add(r.id));
      }
    }
  } finally {
    sending = false;
    outbox = waiting().filter((e) => !done.has(e.row.id));
    save();
  }
  if (outbox.length) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void flush(), later ? 30_000 : 0);
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => void flush());
  window.addEventListener("online", () => void flush());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void flush();
  });
}

/** On sign-in: events go to this account, starting with any left from an earlier visit. */
export function connectAnalytics(supabase: SupabaseClient, userId: string) {
  account = { supabase, userId };
  void flush();
}

/** On sign-out: what's still waiting can't be sent any more. */
export function disconnectAnalytics() {
  account = null;
  outbox = [];
  save();
}

/** Once a day per account: the word-review backlog (cards due and new), to see it grow. */
export function logBacklog() {
  if (!account) return;
  const key = `${account.userId}:${new Date().toLocaleDateString("sv")}`;
  try {
    if (localStorage.getItem(BACKLOG_KEY) === key) return;
    localStorage.setItem(BACKLOG_KEY, key);
  } catch {
    return;
  }
  const cards = getReviewCards();
  const total = Object.keys(cards).length;
  if (!total) return;
  enqueue("lesson_events", {
    at: new Date().toISOString(),
    session_id: newId(),
    event: "backlog",
    kind: "review",
    detail: { ...reviewCounts(cards, Date.now()), cards: total },
    locale: localeStore.get(),
  });
}

// Runs: a lesson played through, or a review or practice session.

export type RunKind = "lesson" | "review" | "writing" | "pronunciation";
export type Source = "lesson" | "review" | "practice";
const sourceOf = (kind: RunKind): Source => (kind === "lesson" || kind === "review" ? kind : "practice");

export type RunInfo = {
  kind: RunKind;
  /** Lessons: vocab, grammar, review, writing or reading. */
  lessonKind?: string;
  course?: string;
  unit?: number;
  lessonId?: string;
  /** Exercises in the lesson, cards in the session. */
  total: number;
  detail?: Record<string, unknown>;
};

/** The exercise on screen: its number in the lesson (or session), and whether it's a second try. */
export type Place = { position: number; exercise: Exercise; retry: boolean } | null;

export type AnswerLog = {
  exercise: Exercise;
  /** Null when skipped ("Can't speak now", "Can't listen now"). */
  result: Resolution | null;
  answer?: Answer;
  tiles?: string[];
  position: number;
  retry: boolean;
  /** Since the exercise appeared. */
  ms: number;
  /**
   * Review and practice: the lesson the word or sentence comes from. In a lesson: the
   * earlier lesson an exercise was brought back from (course/earlier).
   */
  lessonId?: string;
  /**
   * Word review: the drill asked, and the FSRS rating the answer gave the card. In a
   * lesson, the drill marks an exercise brought back from an earlier lesson: "back", or
   * "back-missed" when it came back because the learner had missed it.
   */
  drill?: string;
  rating?: number;
  /** A fill played typed (lesson-player's `typesForm`): logged as the type "fill-typed". */
  typed?: boolean;
  /** A reading heard first (`ReadExercise.heard`): logged as "read-heard", `hint` saying the text was shown before checking. */
  heard?: { shown: boolean };
  /**
   * Played by ear (course/by-ear): logged as "choice-heard", "build-heard" (the meaning
   * built from the Slovak heard) or "build-dictated" (the Slovak built as it's heard).
   */
  byEar?: "choice" | "build-en" | "build-sk";
};

export type Run = ReturnType<typeof createRun>;

function createRun(info: RunInfo) {
  const id = newId();
  const startedAt = Date.now();
  let answered = 0;
  let started = false;
  let ended = false;
  let left = false;
  let leaving: ReturnType<typeof setTimeout> | undefined;

  const event = (event: string, fields: Record<string, unknown> = {}) =>
    enqueue("lesson_events", {
      at: new Date().toISOString(),
      session_id: id,
      event,
      kind: info.kind,
      lesson_kind: info.lessonKind ?? null,
      course: info.course ?? null,
      unit: info.unit ?? null,
      lesson_id: info.lessonId ?? null,
      total: info.total,
      locale: localeStore.get(),
      ...fields,
    });

  const quit = (place: Place) => {
    if (!started || ended || left) return;
    left = true;
    event("quit", {
      position: place?.position ?? null,
      exercise_id: place?.exercise.id ?? null,
      exercise_type: place ? (tiledListen(place.exercise) ? "listen-tiles" : place.exercise.type) : null,
      answered,
      ms: Date.now() - startedAt,
      detail: place?.retry ? { retry: true } : null,
    });
  };

  return {
    id,
    /** The screen is up (again, after being left with Back): logged once. */
    start() {
      clearTimeout(leaving);
      left = false;
      if (started) return;
      started = true;
      event("start", { detail: info.detail ?? null });
    },
    answer(a: AnswerLog) {
      const r = a.result;
      if (r) answered++;
      const from = a.lessonId ? placeOf(a.lessonId) : { course: info.course, unit: info.unit };
      enqueue("answer_events", {
        answered_at: new Date().toISOString(),
        session_id: id,
        source: sourceOf(info.kind),
        course: from.course ?? null,
        unit: from.unit ?? null,
        lesson_id: a.lessonId ?? info.lessonId ?? null,
        exercise_id: a.exercise.id,
        exercise_type: a.typed
          ? `${a.exercise.type}-typed`
          : a.byEar
            ? a.byEar === "build-sk"
              ? "build-dictated"
              : `${a.exercise.type}-heard`
            : a.heard
              ? `${a.exercise.type}-heard`
              : tiledListen(a.exercise)
                ? "listen-tiles"
                : a.exercise.type,
        position: a.position,
        retry: a.retry,
        skipped: !r,
        correct: r ? r.correct : null,
        mark: r ? markOf(r) : null,
        score: r?.score ?? (r?.tally ? Math.round((r.tally.right / Math.max(r.tally.total, 1)) * 100) : null),
        answer: r && a.answer !== undefined ? answerText(a.exercise, a.answer, a.tiles ?? []) : null,
        ms: Math.max(0, Math.round(a.ms)),
        hint: (TYPED.has(a.exercise.type) && !tiledListen(a.exercise)) || a.typed ? hintOn() : a.heard ? a.heard.shown : null,
        drill: a.drill ?? null,
        rating: a.rating ?? null,
        locale: localeStore.get(),
      });
    },
    finish(score: number) {
      if (ended) return;
      ended = true;
      clearTimeout(leaving);
      event("finish", { answered, ms: Date.now() - startedAt, score });
    },
    quit,
    /** Left, unless the screen comes straight back (React's trial unmount in development). */
    leaveSoon(place: { current: () => Place }) {
      leaving = setTimeout(() => quit(place.current()), 0);
    },
  };
}

/**
 * A run for a screen: logged as started when it mounts, and as left if it goes away (or
 * the page closes) before `finish`. `where` says what's on screen; no run if `info` gives
 * none. Coming back with Back continues the run (a quit, then maybe a finish).
 */
export function useRun(info: () => RunInfo | null, where: () => Place): Run | null {
  const [run] = useState(() => {
    const i = info();
    return i && createRun(i);
  });
  const place = useRef(where);
  useEffect(() => {
    place.current = where;
  });
  useEffect(() => {
    if (!run) return;
    run.start();
    const leave = () => run.quit(place.current());
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      run.leaveSoon(place);
    };
  }, [run]);
  return run;
}

/** Milliseconds since `key` (the exercise on screen) last changed, read when needed. */
export function useShownClock(key: string): () => number {
  const at = useRef(0);
  useEffect(() => {
    at.current = Date.now();
  }, [key]);
  return () => Date.now() - at.current;
}

/** A grammar lesson opened in the grammar reference: one start, nothing to finish. */
export function logGrammarOpened(lessonId: string) {
  const { course, unit } = placeOf(lessonId);
  enqueue("lesson_events", {
    at: new Date().toISOString(),
    session_id: newId(),
    event: "start",
    kind: "grammar",
    lesson_kind: "grammar",
    course,
    unit,
    lesson_id: lessonId,
    locale: localeStore.get(),
  });
}

// "Report a problem".

export type ProblemReason = "wrong_answer" | "bad_audio" | "confusing" | "other";
/** Where an exercise is reported from: lesson, review or practice, and the lesson it's in. */
export type ReportFrom = { source: Source; lessonId?: string };

export function reportProblem(
  from: ReportFrom,
  r: { exercise: Exercise; reason: ProblemReason; note: string; answer: Answer; tiles: string[]; result: Resolution | null },
) {
  enqueue(
    "problem_reports",
    {
      source: from.source,
      course: from.lessonId ? courseOf(from.lessonId).id : null,
      lesson_id: from.lessonId ?? null,
      exercise_id: r.exercise.id,
      exercise_type: r.exercise.type,
      reason: r.reason,
      note: r.note.trim().slice(0, 1000) || null,
      answer: answerText(r.exercise, r.answer, r.tiles),
      correct: r.result && !r.result.skipped ? r.result.correct : null,
      locale: localeStore.get(),
    },
    true,
  );
}

// Helpers.

/** Exercises with the typing hint (see hint-pref). */
const TYPED = new Set<string>(["listen", "spell", "memorize"]);

/** A dictation built from tiles, not typed (A1's first units, course/typing): logged as "listen-tiles". */
function tiledListen(ex: Exercise): boolean {
  return ex.type === "listen" && !!ex.distractors;
}

/** How the grader took an answer: a forgiven slip of any kind (see `CheckResult.note`) is a typo. */
function markOf(r: Resolution): "right" | "accents" | "typo" | "wrong" {
  if (!r.correct) return "wrong";
  if (r.note === "answer.accents") return "accents";
  return r.note ? "typo" : "right";
}

/** The answer as given: the text typed, the option picked, the sentence built. */
function answerText(ex: Exercise, answer: Answer, tiles: string[]): string | null {
  let text: string | null = null;
  if (typeof answer === "string") text = answer;
  else if (typeof answer === "number") {
    text = ex.type === "choice" || ex.type === "fill" ? (ex.options[answer] ?? null) : String(answer);
  } else if (Array.isArray(answer)) {
    text =
      ex.type === "build" || ex.type === "listen"
        ? (answer as number[]).map((i) => tiles[i]).join(" ")
        : answer.join(ex.type === "memorize" ? " | " : ",");
  }
  return text?.slice(0, 500) || null;
}

/** A lesson's course and unit, from its id ("u3-l2", "a2-u3-l2"). */
function placeOf(lessonId: string): { course: string; unit: number | null } {
  const unit = /(?:^|-)u(\d+)-/.exec(lessonId);
  return { course: courseOf(lessonId).id, unit: unit ? Number(unit[1]) : null };
}

function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
