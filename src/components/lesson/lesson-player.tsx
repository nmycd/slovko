"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useFitPicture } from "@/components/lesson/fit-picture";
import { noteTyping, TurnArrows, turnOnTap, type Turn } from "@/components/lesson/turn-halves";
import { createPortal } from "react-dom";
import { useApp } from "@/components/app-provider";
import { UnlockButtons, useStore } from "@/components/checkout";
import { CourseComingSoon } from "@/components/course-coming-soon";
import { BoltIcon, CheckIcon, ChevronDownIcon, CloseIcon, MortarboardIcon, StarIcon } from "@/components/icons";
import { answerHaptic } from "@/lib/haptics";
import {
  BuildView,
  ChoiceView,
  FillTypedView,
  FillView,
  GrammarView,
  IntroView,
  ListenView,
  MarkedSentence,
  MatchView,
  MemorizeView,
  ReadView,
  SpeakView,
  SpellView,
  textShownEarly,
  type Answer,
  type Resolution,
} from "@/components/lesson/exercises";
import { ReportButton, ReportDialog } from "@/components/lesson/report-problem";
import { RichText } from "@/components/lesson/rich-text";
import { VolumeSlider } from "@/components/lesson/volume-slider";
import { reportProblem, useRun, useShownClock, type ReportFrom } from "@/lib/analytics";
import { checkBuiltAnswer, checkForm, checkMemorized, checkSpelled, checkTyped, shuffle, toTiles } from "@/lib/answers";
import { playSlovak, preloadLesson, stopSlovak, type Clip } from "@/lib/audio";
import { playedByEar, type EarKind } from "@/lib/course/by-ear";
import { readingLines } from "@/lib/course/cast";
import { courseById, courseOpen, openToGuests, type Course, type CourseId } from "@/lib/course/courses";
import { comesBack, earlierKey, pickEarlier, placeEarlier, takes, withEarlier, type Earlier } from "@/lib/course/earlier";
import {
  buildableAnswers,
  fillSentence,
  LESSON_TILE_STYLE,
  readAnswer,
  speakableTexts,
  stripMarkup,
  tileWords,
} from "@/lib/course/helpers";
import { usePlace, WordPointersContext } from "@/components/lesson/word-pointers";
import { useBarSwipe } from "@/components/lesson/bar-swipe";
import type { Ref, TestCourseData } from "@/lib/model-test/types";
import type { Illustration } from "@/lib/course/illustrations";
import { properNames } from "@/lib/course/names";
import type { Exercise, ExerciseId, Lesson, RuleCard } from "@/lib/course/types";
import { setDictionaryQuery } from "@/lib/dictionary-store";
import { taughtItemIds } from "@/lib/review/items";
import { markSeen } from "@/lib/review/store";
import { unlockAllLessons } from "@/lib/env";
import { dealWords, roundLetters, weightedOrder } from "@/lib/memorize-deal";
import { getMisses, noteFirstTry } from "@/lib/misses";
import { guestsPlay } from "@/lib/platform";
import { forSale } from "@/lib/plans";
import { swipeTipDone, useSwipeTip } from "@/lib/swipe-tip";
import type { Locale, MessageKey } from "@/lib/i18n";

/** A queued exercise: its index in the lesson (so a language switch updates the text). */
type Item = { index: number; key: string; retry: boolean };
type Phase = "playing" | "done" | "paywall";
type Summary = { xp: number; score: number; seconds: number };

const praise = ["Výborne!", "Super!", "Skvelé!", "Presne tak!", "Správne!"];

/** Grades exercises that use the Check button. `tiles` is the build exercise's word bank; `typed`, a fill played typed. */
function grade(ex: Exercise, answer: Answer, tiles: string[], typed = false, byEar: EarKind | null = null): Resolution {
  switch (ex.type) {
    case "choice":
      return { correct: answer === ex.answer, solution: ex.options[ex.answer], why: ex.why, rule: ex.rule };
    case "fill":
      if (typed && ex.form) {
        const result = checkForm(typeof answer === "string" ? answer : "", ex.options[ex.answer], ex.form.stem);
        return {
          ...result,
          // Right but for an accent: the word as it's written, marked.
          ...(result.note && { words: [{ text: ex.options[ex.answer], mark: "soft" as const }] }),
          solution: fillSentence(ex.before, ex.options[ex.answer], ex.after),
          why: ex.why,
          rule: ex.rule,
        };
      }
      return {
        correct: answer === ex.answer,
        solution: fillSentence(ex.before, ex.options[ex.answer], ex.after),
        why: ex.why,
        rule: ex.rule,
      };
    case "build": {
      const words = Array.isArray(answer) ? (answer as number[]).map((i) => tiles[i]) : [];
      // Only answers the tiles can build: a wrong one is shown the nearest of those, and said.
      // Built as it's heard (course/by-ear): only the sentence that was said.
      const accepted = byEar === "build-sk" ? [ex.answers[0]] : ex.promptLang === "en" ? buildableAnswers(ex) : ex.answers;
      const { whys, ...result } = checkBuiltAnswer(words, accepted, ex.traps);
      return { ...result, why: whys.length ? whys.join(" ") : undefined };
    }
    case "listen":
      // Built from tiles as it's heard (A1's first units, see course/typing).
      if (ex.distractors) {
        const words = Array.isArray(answer) ? (answer as number[]).map((i) => tiles[i]) : [];
        return checkBuiltAnswer(words, [ex.sk]);
      }
      return {
        ...checkTyped(typeof answer === "string" ? answer : "", [ex.sk], (word) => properNames.has(word)),
        solution: ex.sk,
      };
    case "spell":
      return { ...checkSpelled(typeof answer === "string" ? answer : "", ex.sk), solution: ex.sk };
    case "memorize": {
      const words = (ex.words ?? []).map((w) => w.sk);
      const marks = checkMemorized(words, Array.isArray(answer) ? (answer as string[]) : []);
      const right = marks.filter((m) => m === "exact").length;
      return { correct: right === words.length, score: Math.round((right / Math.max(words.length, 1)) * 100) };
    }
    case "read": {
      const picked = Array.isArray(answer) ? (answer as number[]) : [];
      const right = ex.questions.filter((q, i) => picked[i] === readAnswer(q)).length;
      return { correct: right === ex.questions.length, tally: { right, total: ex.questions.length } };
    }
    default:
      return { correct: true };
  }
}

/**
 * Whether a fill is played typed, the form typed from its word in brackets (November 2026;
 * research/test-prep/course-for-exams.md). Its options must be forms of one word (`form`);
 * the learner must have met the form: its grammar card is in an earlier lesson, or
 * it's in a review lesson, or among the later half of a grammar lesson's forms, or it's
 * the second try of one missed; and its coin, flipped as the lesson starts (`coin`, 0–1),
 * must fall under its `chance` (0 in A1's units 1–2, 0.4 from unit 3, rising to 1 by the
 * end of A2: course/typing). Otherwise it's picked from the options, as before.
 */
function typesForm(lesson: Lesson, index: number, retry: boolean, coin: number): boolean {
  const ex = lesson.exercises[index];
  if (ex?.type !== "fill" || !ex.form || coin >= ex.form.chance) return false;
  if (retry || ex.form.recycled || lesson.kind === "review") return true;
  if (lesson.kind !== "grammar") return false;
  const forms = lesson.exercises.flatMap((e, i) => (e.type === "fill" && e.form ? [i] : []));
  return forms.indexOf(index) >= forms.length / 2;
}

/**
 * Every clip a lesson may play, in order: word tiles as cut from their own sentence, when
 * they play those (an exercise brought back from an earlier lesson: that lesson's, `origins`).
 */
function lessonClips(lesson: Lesson, origins: (Earlier | undefined)[]): Clip[] {
  return lesson.exercises.flatMap((ex, i): Clip[] => {
    // A reading text's lines, each in its speaker's voice.
    if (ex.type === "read") return readingLines(ex);
    const tiles = LESSON_TILE_STYLE ? tileWords(ex) : [];
    const key = earlierKey(origins[i]?.lessonId ?? lesson.id, ex.id);
    return [
      ...speakableTexts(ex).filter((text) => !tiles.includes(text)),
      ...tiles.map((text) => ({ text, in: key })),
    ];
  });
}

/**
 * The Slovak text to read aloud after an answer is checked (`result`), if any: for a
 * sentence built, the one built when it's right, else the one shown.
 */
function solutionAudio(ex: Exercise, result: Resolution): string | null {
  switch (ex.type) {
    case "choice":
      return ex.optionsLang === "sk" ? ex.options[ex.answer] : null;
    case "fill":
      return fillSentence(ex.before, ex.options[ex.answer], ex.after);
    case "build":
      return ex.promptLang === "en" ? (result.solution ?? ex.answers[0]) : null;
    default:
      return null;
  }
}

function hasAnswer(answer: Answer): boolean {
  if (answer === null) return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "string") return answer.trim().length > 0;
  return true;
}

type PlayerProps = {
  /** The lesson's course: its path is where the lesson returns to. */
  course: CourseId;
  /** The lesson in each native language (same exercises, translated). */
  lessons: Record<Locale, Lesson>;
  /** The lesson's unit needs Premium. */
  premiumUnit: boolean;
  /** The following lesson, for the "Next lesson" button. */
  nextId: string | null;
  /** The lesson's pictures by exercise id. */
  pictures: Record<ExerciseId, Illustration>;
  /** Exercises of earlier lessons it may bring back (course/earlier), in each native language. */
  earlier?: Record<Locale, Earlier[]>;
  /** Unit number and the lesson's number within it, for the header. */
  place: { unit: number; lesson: number };
  /** Every lesson in the course, for the course progress in the header. */
  courseLessonIds: string[];
  /** A reading lesson's words and the cards they point at (the reading hint), if any. */
  pointers?: TestCourseData;
  /**
   * For a lesson open to guests (A1's unit 1): the unit's lessons before it, so a guest who
   * skipped ahead is pointed back to the first one left at the end (the optional ones left out).
   */
  before?: LessonBefore[];
};

/** A lesson earlier in the unit: where it is, its Slovak title and its title in each language. */
export type LessonBefore = {
  id: string;
  place: { unit: number; lesson: number };
  title: string;
  subtitle: Record<Locale, string>;
};

/** An exercise already played: what was answered, so it can be shown again (`order`: its options as shown). */
type Visit = { answer: Answer; tiles: string[]; order: number[]; result: Resolution | null };

export function LessonPlayer(props: PlayerProps) {
  const lessonId = props.lessons.en.id;
  const router = useRouter();
  const search = useSearchParams();
  const { ready, authEnabled, authKnown, user, profile, dev, staff } = useApp();
  // Signed out, A1's unit 1 plays in browsers (lib/course/courses); anything else asks to sign in.
  const signedOut = authEnabled && authKnown && !user && !(openToGuests(lessonId) && guestsPlay());

  // The proxy already redirects signed-out visitors; this covers client-side navigation.
  useEffect(() => {
    if (signedOut) {
      const next = `/lesson/${lessonId}${window.location.search}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [signedOut, router, lessonId]);

  // A draft (a reading text not approved yet) is for dev mode only: back to the path.
  const hidden = Boolean(props.lessons.en.draft) && ready && authKnown && !dev;
  useEffect(() => {
    if (hidden) router.replace(courseById(props.course).path);
  }, [hidden, router, props.course]);

  // Wait for hydration (progress lives in localStorage, exercises shuffle on
  // mount) and for the profile, which decides whether premium units are open.
  const profileLoading = user !== null && profile === null;
  if (!ready || !authKnown || signedOut || profileLoading || hidden) return <div className="min-h-dvh" />;
  // A course not launched yet is for its early access only (see `Course.earlyAccess`).
  const course = courseById(props.course);
  if (!courseOpen(course, { dev, staff })) {
    return (
      <div className="min-h-dvh px-4 py-16">
        {course.soon && <CourseComingSoon title={course.soon.title} body={course.soon.body} />}
      </div>
    );
  }
  // Next keeps recently visited pages alive and shows them as they were left. A lesson
  // should instead start afresh on every visit (a link, not Back): keyed by the visit
  // (bfcacheId) and by the card a dictionary result asks for.
  const card = search.get("card");
  return (
    <Player
      key={`${lessonId}:${router.bfcacheId}:${card}`}
      {...props}
      card={card}
      from={search.get("from")}
      step={search.get("step")}
      ear={search.get("ear")}
    />
  );
}

/**
 * Testing only (unlock-all switch, or dev mode): `?step=N` opens the lesson at exercise
 * N as played (counting from 0, spelling cards and brought-back exercises included),
 * `?step=<exercise id>` at the lesson's own exercise of that name.
 */
function startStep(exercises: Exercise[], origins: unknown[], param: string | null, dev: boolean): number {
  if (!(unlockAllLessons || dev) || param === null) return 0;
  const step = /^\d+$/.test(param) ? Number(param) : exercises.findIndex((ex, i) => !origins[i] && ex.id === param);
  return step > 0 && step < exercises.length ? step : 0;
}

/**
 * Testing only (the unlock-all switch): `?ear=1` plays by ear every exercise that may be,
 * wherever the lesson's place allows, whatever its coin (in a lesson with no chance at
 * all, A1's unit 1, still none).
 */
function earTest(ear: string | null): boolean {
  return unlockAllLessons && ear === "1";
}

/**
 * `?card=<exercise id>`, from the dictionary: just that teaching card, then back to the
 * page the dictionary was on (`?from=`: a course's path, or the app's Practice tab). Its
 * place in the lesson; null for a normal run (or if that exercise isn't a teaching card).
 */
function lookUpCard(exercises: Exercise[], param: string | null): number | null {
  const card = exercises.findIndex((ex) => ex.id === param);
  const ex = exercises[card];
  return ex?.type === "intro" || ex?.type === "grammar" ? card : null;
}

/** An exercise a run brought back: where it's from, and whether it's back because the learner missed it. */
type Origin = Earlier & { missed: boolean };

/**
 * The earlier exercises a run brings back (course/earlier): which of the lesson page's
 * candidates, and where they go, settled once as the lesson starts. Only from lessons the
 * learner has finished (with the unlock-all switch, any), the ones they missed first.
 */
function bringBack(lesson: Lesson, candidates: Earlier[], completed: Record<string, unknown>) {
  const misses = getMisses();
  const picks = pickEarlier(
    candidates,
    takes(lesson),
    (key) => misses[key],
    (id) => unlockAllLessons || id in completed,
  );
  const places = placeEarlier(lesson.exercises, picks.length);
  const kept = picks.slice(0, places.length);
  return {
    picks: kept,
    places,
    missed: kept.map((i) => earlierKey(candidates[i].lessonId, candidates[i].exercise.id) in misses),
  };
}

function Player({
  course: courseId,
  lessons,
  premiumUnit,
  nextId,
  pictures,
  earlier,
  place,
  courseLessonIds,
  pointers,
  before,
  card,
  from,
  step,
  ear,
}: PlayerProps & { card: string | null; from: string | null; step: string | null; ear: string | null }) {
  // A card a reading text's word points at, open over the lesson.
  const [openCard, setOpenCard] = useState<Ref | null>(null);
  const wordPointers = useMemo(() => (pointers ? { data: pointers, openCard: setOpenCard } : null), [pointers]);
  const router = useRouter();
  const { hasCourse, dev, completeLesson, t, locale, progress, authEnabled, user } = useApp();
  // Playing without an account (A1's unit 1; LessonPlayer sent anyone else to sign in).
  const guest = authEnabled && !user;
  // Sliding along the exercise bars flips through them: followed here, on an element that
  // stays while the exercise (and the bars with it) remounts.
  const barSwipe = useBarSwipe();
  const course = courseById(courseId);
  // Writing practice: the memorize rounds' words are dealt afresh each time the lesson
  // starts, by weight (the same pool in every language, so a language switch keeps the deal).
  const [deal] = useState(() => weightedOrder((lessons.en.wordPool ?? []).map((w) => w.weight ?? 1)));
  // Earlier exercises brought back among the lesson's own (course/earlier): chosen once a
  // run (a looked-up card has none), the same ones in every language.
  const [back] = useState(() => bringBack(lessons.en, card === null ? (earlier?.en ?? []) : [], progress.completed));
  const { lesson, origins } = useMemo(() => {
    const brought: Origin[] = back.picks.map((i, k) => ({ ...earlier![locale][i], missed: back.missed[k] }));
    return withEarlier(dealWords(lessons[locale], deal, roundLetters(courseId)), brought, back.places);
  }, [lessons, earlier, locale, deal, courseId, back]);
  const lessonId = lesson.id;

  // Each exercise's coin for `typesForm`, flipped once a run: a retry keeps its coin.
  const [coins] = useState(() => lesson.exercises.map(() => Math.random()));
  const typed = (q: Item) => typesForm(lesson, q.index, q.retry, coins[q.index]);
  // And its coin for being played by ear (course/by-ear), a second one, so the two don't
  // go together. "Can't listen now" turns by ear off for the rest of the lesson.
  const [earCoins] = useState(() => lesson.exercises.map(() => Math.random()));
  const [audioOff, setAudioOff] = useState(false);
  const byEar = (q: Item): EarKind | null =>
    audioOff || typed(q)
      ? null
      : playedByEar(lesson, q.index, q.retry, earTest(ear) ? 0 : earCoins[q.index], Boolean(origins[q.index]));
  const [queue, setQueue] = useState<Item[]>(() =>
    lesson.exercises.map((_, index) => ({ index, key: String(index), retry: false })),
  );
  const [pos, setPos] = useState(() => startStep(lesson.exercises, origins, step, dev));
  // Looking a word up: one card, open in any unit (its word and meaning already show in the search).
  const lookUp = lookUpCard(lesson.exercises, card);
  // Where the lesson's exits lead: a looked-up card goes back to the dictionary's page (only
  // one of the site's own /learn pages); anything else, the course's path.
  const exit = lookUp !== null && from && /^\/learn(\/[a-z-]+)?$/.test(from) ? from : course.path;
  const [phase, setPhase] = useState<Phase>(() =>
    lookUp === null && premiumUnit && !hasCourse(courseId) && !unlockAllLessons ? "paywall" : "playing",
  );
  const stats = useRef({ right: 0, graded: 0, startedAt: 0 });
  // Played exercises by queue key, and the one being looked back at (a queue position).
  const [history, setHistory] = useState<Record<string, Visit>>({});
  const [viewing, setViewing] = useState<number | null>(null);

  // Fetch and decode the lesson's pictures up front, so each one is ready when its
  // exercise appears instead of loading in after it.
  useEffect(() => {
    const shown = [...Object.values(pictures), ...origins.flatMap((o) => (o?.picture ? [o.picture] : []))];
    for (const src of new Set(shown.map((p) => p.src))) {
      const img = new window.Image();
      img.src = src;
      img.decode().catch(() => {});
    }
  }, [pictures, origins]);

  // Same for its audio: every clip, fetched in the background from the start.
  useEffect(() => {
    if (phase !== "paywall" && lookUp === null) preloadLesson(lessonClips(lesson, origins));
  }, [lesson, origins, phase, lookUp]);
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    stats.current.startedAt = Date.now();
  }, []);

  const item = queue[pos];
  const exercise = lesson.exercises[item.index];
  // Where it's from, if it's one brought back from an earlier lesson.
  const origin = origins[item.index];

  // Tester analytics: the run through the lesson, and each answer with its time.
  const run = useRun(
    () =>
      lookUp === null && phase === "playing"
        ? {
            kind: "lesson",
            lessonKind: lesson.kind ?? "vocab",
            course: courseId,
            unit: place.unit,
            lessonId,
            total: lesson.exercises.length,
          }
        : null,
    () => ({ position: item.index + 1, exercise, retry: item.retry }),
  );
  const shownFor = useShownClock(item.key);
  const logAnswer = (result: Resolution | null, answer?: Answer, tiles?: string[]) =>
    run?.answer({
      exercise,
      result,
      answer,
      tiles,
      position: item.index + 1,
      retry: item.retry,
      ms: shownFor(),
      typed: typed(item),
      heard: exercise.type === "read" && exercise.heard ? { shown: textShownEarly(exercise.id) } : undefined,
      byEar: byEar(item) ?? undefined,
      // Brought back from an earlier lesson: logged under that lesson, and marked.
      lessonId: origin?.lessonId,
      drill: origin ? (origin.missed ? "back-missed" : "back") : undefined,
    });

  function onGraded(r: Resolution, answer: Answer, tiles: string[], order: number[]) {
    // Dev mode can answer an exercise again; only its first answer counts.
    const first = !history[item.key]?.result;
    setHistory((h) => ({ ...h, [item.key]: { answer, tiles, order, result: r } }));
    if (first) logAnswer(r, answer, tiles);
    if (r.skipped) return;
    // A first try at an exercise that can come back is remembered if it's wrong, and
    // cleared if it's right (lib/misses), under its own lesson's name.
    if (first && !item.retry && comesBack(exercise)) {
      noteFirstTry(earlierKey(origin?.lessonId ?? lessonId, exercise.id), r.correct);
    }
    if (!item.retry && first) {
      // A reading text counts each of its questions, not all-or-nothing.
      stats.current.graded += r.tally?.total ?? 1;
      stats.current.right += r.tally ? r.tally.right : r.correct ? 1 : 0;
    }
    // Mistakes come back once at the end of the lesson.
    if (!r.correct && !item.retry && !queue.some((q) => q.key === `${item.key}r`)) {
      setQueue((q) => [...q, { index: item.index, key: `${item.key}r`, retry: true }]);
    }
    const audio = solutionAudio(exercise, r);
    if (audio) void playSlovak(audio);
  }

  function next() {
    // Teaching cards have no answer; remember them as seen, and put what they
    // teach into the learner's review deck.
    setHistory((h) => (h[item.key] ? h : { ...h, [item.key]: { answer: null, tiles: [], order: [], result: null } }));
    markSeen(taughtItemIds(exercise));
    if (pos + 1 < queue.length) {
      setPos(pos + 1);
      return;
    }
    const { right, graded, startedAt } = stats.current;
    const score = graded ? Math.round((right / graded) * 100) : 100;
    const xp = 10 + (score === 100 ? 5 : 0);
    completeLesson(lessonId, score, xp);
    run?.finish(score);
    markSeen(lesson.exercises.flatMap(taughtItemIds)); // all of it, even cards skipped past
    setSummary({ xp, score, seconds: Math.round((Date.now() - startedAt) / 1000) });
    setPhase("done");
  }

  if (phase === "paywall") return <PaywallScreen course={course} />;
  if (phase === "done" && summary) {
    return (
      <DoneScreen
        {...summary}
        nextId={nextId}
        guest={guest ? { path: course.path, before: before ?? [] } : null}
        onContinue={() => router.push(course.path, { scroll: false })}
      />
    );
  }

  // Each exercise fills its share once settled: answered, or for a miss, once its
  // second try is answered. A mistake holds the bar still rather than pulling it back.
  const lastTry = new Map(queue.map((q, i) => [q.index, i]));
  const settled = queue.filter(
    (q, i) => lastTry.get(q.index) === i && (i < pos || (i === pos && history[q.key]?.result)),
  ).length;
  const progressPct = (settled / lesson.exercises.length) * 100;
  // Lessons with pictures get a wider frame: on wide screens a step with a
  // picture shows the exercise on the left and the picture on the right; steps
  // without one stay centred.
  const book = Object.keys(pictures).length > 0 || origins.some((o) => o?.picture);
  const frame = book ? PICTURE_FRAME : "max-w-3xl px-4";

  const done = courseLessonIds.filter((id) => progress.completed[id]).length;
  const coursePct = Math.round((done / courseLessonIds.length) * 100);

  // Looking back at a finished exercise, or playing the current one. Either way an
  // exercise that was already answered comes back with its answer and result.
  const reviewing = viewing !== null;
  const shown = reviewing ? queue[viewing] : item;
  const shownOrigin = origins[shown.index];

  return (
    <WordPointersContext.Provider value={wordPointers}>
    <div className="flex min-h-dvh flex-col" {...barSwipe}>
      <header className={`mx-auto w-full pt-3 sm:pt-5 ${frame}`}>
        <div className="flex items-center gap-3">
          {/* data-back: the app's swipe to the right presses it too (swipe-back.tsx). */}
          <Link
            href={exit}
            scroll={false}
            aria-label={t("lesson.quit")}
            data-back
            className="shrink-0 text-muted hover:text-text"
            onClick={(e) => {
              if (pos > 0 && !confirm(t("lesson.quitConfirm"))) e.preventDefault();
            }}
          >
            <CloseIcon size={28} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-muted">
              {t("lesson.place", place)}
              {/* Dev tools aren't translated. */}
              {dev && <span className="ml-2 rounded-sm bg-locked px-1.5 py-px text-text">Dev</span>}
            </p>
            <p className="hidden truncate font-serif text-lg leading-tight sm:block">{lesson.title}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs font-semibold text-muted">{t("lesson.course", { level: course.level })}</p>
            <p className="text-sm leading-tight font-semibold text-brand sm:text-lg">
              {t("lesson.coursePct", { pct: coursePct })}
            </p>
          </div>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-locked sm:mt-3">
          {lookUp === null ? (
            <div
              className="h-full rounded-full bg-lichen transition-[width] duration-300"
              style={{ width: `${Math.max(progressPct, 2)}%` }}
            />
          ) : (
            // Not a run through the lesson: grey, just marking where the card sits in it.
            <div
              className="h-full rounded-full bg-border-strong"
              style={{ width: `${((lookUp + 1) / lesson.exercises.length) * 100}%` }}
            />
          )}
        </div>
        <VolumeSlider className="mt-4.5 flex" />
      </header>

      {lookUp !== null ? (
        <Step
          key={`card-${lookUp}-${locale}`}
          exercise={lesson.exercises[lookUp]}
          illustration={pictures[lesson.exercises[lookUp].id]}
          frame={frame}
          nextLabel={t("lesson.return")}
          nav={null}
          onGraded={() => {}}
          onNext={() => {
            // Back to the dictionary with an empty search box.
            setDictionaryQuery("");
            router.push(exit, { scroll: false });
          }}
        />
      ) : (
        // Remounts on a language switch so word tiles are rebuilt in the new language.
        <Step
          key={`${shown.key}-${locale}${reviewing ? "-review" : ""}`}
          exercise={lesson.exercises[shown.index]}
          // One brought back from an earlier lesson keeps that lesson's name (its word tiles'
          // clips, a problem reported on it) and its picture there, and says where it's from.
          lessonId={shownOrigin?.lessonId ?? lesson.id}
          illustration={shownOrigin ? shownOrigin.picture : pictures[lesson.exercises[shown.index].id]}
          from={shownOrigin && t("lesson.earlier", { place: t("lesson.place", { unit: shownOrigin.unit, lesson: shownOrigin.lesson }) })}
          frame={frame}
          initial={history[shown.key]}
          review={reviewing}
          dev={dev}
          typedForm={typed(shown)}
          byEar={byEar(shown)}
          report={{ source: "lesson", lessonId: shownOrigin?.lessonId ?? lesson.id }}
          // Back one exercise, or on to the next: from a look back, the one after it (the current
          // one last); from the current one, once answered, its Continue.
          turn={{
            prev: (viewing ?? pos) > 0 ? () => setViewing((viewing ?? pos) - 1) : undefined,
            next: viewing !== null ? () => setViewing(viewing + 1 < pos ? viewing + 1 : null) : undefined,
          }}
          nextLabel={reviewing ? t("lesson.backTo", { n: item.index + 1 }) : undefined}
          skip={
            reviewing
              ? undefined
              : exercise.type === "speak"
                ? {
                    label: t("lesson.cantSpeak"),
                    onSkip: () => {
                      logAnswer(null);
                      next();
                    },
                  }
                : byEar(item) && !history[item.key]?.result
                  ? {
                      // The exercise comes back as it's written, and so does the rest of the lesson.
                      label: t("review.cantListen"),
                      onSkip: () => {
                        logAnswer(null);
                        setAudioOff(true);
                      },
                    }
                  : undefined
          }
          nav={
            <StepNav
              queue={queue}
              pos={pos}
              viewing={viewing}
              history={history}
              dev={dev}
              onPick={(i) => {
                // Dev mode: any exercise, ahead or behind, becomes the one being played.
                if (dev) {
                  setPos(i);
                  setViewing(null);
                } else setViewing(i < pos ? i : null);
              }}
            />
          }
          onGraded={onGraded}
          onNext={reviewing ? () => setViewing(null) : next}
        />
      )}
      {openCard && pointers && <PointedCardSheet data={pointers} cardRef={openCard} onClose={() => setOpenCard(null)} />}
    </div>
    </WordPointersContext.Provider>
  );
}

/**
 * A card a reading text's word points at, over the lesson: as a look-up shows it (where
 * it's taught, the card with its picture, Return), so the text keeps its place underneath.
 */
function PointedCardSheet({ data, cardRef, onClose }: { data: TestCourseData; cardRef: Ref; onClose: () => void }) {
  const { locale, t } = useApp();
  const place = usePlace(data, cardRef);
  const { card: cards, place: where, picture } = data.cards[cardRef];
  const card = cards[locale];
  const frame = picture ? PICTURE_FRAME : "max-w-3xl px-4";

  // Enter and Escape close it, not the lesson behind (where Enter continues).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" && e.key !== "Enter") return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={card.type === "grammar" ? card.title : stripMarkup(card.sk)}
      className="fixed inset-0 z-50 overflow-y-auto bg-bg pt-[var(--safe-top,0px)] pb-[var(--safe-bottom,0px)]"
    >
      <div className="flex min-h-dvh flex-col">
        <header className={`mx-auto w-full pt-3 sm:pt-5 ${frame}`}>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onClose} aria-label={t("lesson.closeRule")} className="shrink-0 text-muted hover:text-text">
              <CloseIcon size={28} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-muted">{place}</p>
              <p className="truncate font-serif text-lg leading-tight">{where.title}</p>
            </div>
          </div>
          {/* Grey, as in a look-up: where the card sits in its lesson, not a run through it. */}
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-locked sm:mt-3">
            <div className="h-full rounded-full bg-border-strong" style={{ width: `${((where.index + 1) / where.count) * 100}%` }} />
          </div>
        </header>
        <Step
          exercise={card}
          illustration={picture}
          frame={frame}
          nextLabel={t("lesson.return")}
          nav={null}
          onGraded={() => {}}
          onNext={onClose}
        />
      </div>
    </div>,
    document.body,
  );
}

/** The header's and footer's frame around steps with a picture: as wide as the step itself (Step). */
export const PICTURE_FRAME = "max-w-6xl px-4 lg:px-8";

/** One exercise: owns its answer, word tiles and result. Remounted per queue item. Also used by reviews. */
export function Step({
  exercise: ex,
  lessonId,
  illustration,
  pictureAfterAnswer = false,
  from,
  frame,
  initial,
  review = false,
  dev = false,
  typedForm = false,
  byEar = null,
  nextLabel,
  nav,
  skip,
  report,
  turn,
  onGraded,
  onNext,
}: {
  exercise: Exercise;
  /** The lesson the exercise is in, for its word tiles' clips. */
  lessonId?: string;
  illustration?: Illustration;
  /** Keep the picture back until the exercise is answered (where it would give the answer away); phones skip it. */
  pictureAfterAnswer?: boolean;
  /** An exercise brought back from an earlier lesson: a small label above it saying where it's from. */
  from?: string;
  /** Width classes shared with the top bar and footer. */
  frame: string;
  /** An earlier answer to restore (a finished exercise, or the current one after a look back). */
  initial?: Visit;
  /** Looking back at a finished exercise: read-only, and Continue returns to the current one. */
  review?: boolean;
  /** Dev mode: after Check, "Change answer" opens the exercise again. */
  dev?: boolean;
  /** A fill played typed (`typesForm`): the word's form typed from its base, not picked. */
  typedForm?: boolean;
  /** Played by ear (course/by-ear): its Slovak heard, not shown, until it's answered. */
  byEar?: EarKind | null;
  /** Label for the Continue button (e.g. "Back to exercise 5" when reviewing). */
  nextLabel?: string;
  /** The lesson's exercise navigation, shown in the footer (null when looking a word up). */
  nav: React.ReactNode;
  /** A way out of this exercise other than answering (default: "Can't speak now" on speaking). */
  skip?: { label: string; onSkip: () => void };
  /** Where the exercise is from, for "Report a problem" (none: no report button). */
  report?: ReportFrom;
  /**
   * In a lesson: where a tap on the screen's left or right half turns, with small arrows at
   * its edges (turn-halves.tsx; narrow screens). On a teaching card or an exercise once
   * answered (or looked back at), either way, `next` left out being the step's own Continue;
   * on the exercise still to answer, back only.
   */
  turn?: Turn;
  onGraded: (r: Resolution, answer: Answer, tiles: string[], order: number[]) => void;
  onNext: () => void;
}) {
  const { t } = useApp();
  // Narrow screens: the picture takes the room the exercise leaves (fit-picture.ts).
  const stage = useRef<HTMLDivElement>(null);
  const pictureBox = useRef<HTMLDivElement>(null);
  useFitPicture(stage, pictureBox, illustration ? illustration.height / illustration.width : null);
  const [answer, setAnswer] = useState<Answer>(initial?.answer ?? null);
  const [result, setResult] = useState<Resolution | null>(initial?.result ?? null);
  const [tiles] = useState(() =>
    initial?.tiles.length
      ? initial.tiles
      : ex.type === "build"
        ? shuffle([...toTiles(ex.answers[0]), ...ex.distractors])
        : ex.type === "listen" && ex.distractors
          ? shuffle([...toTiles(ex.sk), ...ex.distractors])
          : [],
  );
  // Choice and fill options in a new order (most are written with the answer first): one
  // permutation of the indexes, so it fits the options in any language. Answers stay
  // indexes into `ex.options`. A reading text's questions, one after another, each its
  // options shuffled (yes before no).
  const [order] = useState(() =>
    initial?.order.length
      ? initial.order
      : ex.type === "choice" || ex.type === "fill"
        ? shuffle(ex.options.map((_, i) => i))
        : ex.type === "read"
          ? ex.questions.flatMap((q) => (q.options ? shuffle(q.options.map((_, i) => i)) : [0, 1]))
          : [],
  );

  const [reporting, setReporting] = useState(false);

  // Teaching cards have no answer: just Continue.
  // Leaving an exercise silences its audio (e.g. the answer read out after Check).
  useEffect(() => stopSlovak, []);

  const isIntro = ex.type === "intro" || ex.type === "grammar";
  const selfGraded = ex.type === "match" || ex.type === "speak";
  const locked = result !== null || review;
  // A tap on either half turns to the step before or after (narrow screens): teaching cards and
  // finished exercises. The exercise still to answer turns back only, from its left half.
  const open = !locked && !isIntro;
  const turning: Turn | null = !turn
    ? null
    : !open
      ? { prev: turn.prev, next: turn.next ?? onNext }
      : turn.prev
        ? { prev: turn.prev }
        : null;
  // Memorize rounds start with studying the words; "I'm ready" hides them and shows the
  // boxes, and Check needs every box filled.
  const memorize = ex.type === "memorize";
  const [studied, setStudied] = useState(Boolean(initial?.result));
  const typed = Array.isArray(answer) ? (answer as string[]) : [];
  const ready = memorize
    ? studied && typed.length === (ex.words?.length ?? 0) && typed.every((w) => w.trim())
    : ex.type === "read"
      ? Array.isArray(answer) && (answer as number[]).every((i) => i >= 0)
      : hasAnswer(answer);

  const resolve = (r: Resolution) => {
    if (review) return;
    answerHaptic(r.correct);
    setResult(r);
    onGraded(r, answer, tiles, order);
  };
  const check = () => {
    if (!result && ready) resolve(grade(ex, answer, tiles, typedForm, byEar));
  };
  // Dev mode: answer again. The answer stays, to be changed; matching and speaking
  // keep their own state, so they start over.
  const [attempt, setAttempt] = useState(0);
  const answerAgain = () => {
    setResult(null);
    if (selfGraded) setAttempt((n) => n + 1);
  };

  // The footer's main action: check, or continue once checked (or on a teaching card).
  const primary = () => {
    if (result || isIntro || review) onNext();
    else if (memorize && !studied) setStudied(true);
    else if (!selfGraded) check();
  };

  // Enter checks or continues. Re-subscribed every render so it sees fresh state.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") primary();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Phones: a quick swipe from right to left does the same. Not from the screen's edges
  // (the system's back and forward gestures), not in a text box (typing, selecting), not
  // over an overlay (a rule sheet). Where it started is kept across renders.
  const swipe = useRef<{ x: number; y: number; at: number } | null>(null);
  const swipeTip = useSwipeTip();
  useEffect(() => {
    const onStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      const edge = 32;
      const inside = (e.target as Element | null)?.closest?.("input, textarea, [role='dialog'], [data-no-swipe]");
      swipe.current =
        e.touches.length === 1 && touch.clientX > edge && touch.clientX < window.innerWidth - edge && !inside
          ? { x: touch.clientX, y: touch.clientY, at: Date.now() }
          : null;
    };
    const onEnd = (e: TouchEvent) => {
      const from = swipe.current;
      swipe.current = null;
      if (!from) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - from.x;
      const dy = touch.clientY - from.y;
      if (Date.now() - from.at < 600 && dx < -60 && Math.abs(dy) < Math.abs(dx) / 2) {
        primary();
        swipeTipDone();
      }
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  });

  return (
    <>
      {/* Centred by a flex column, not by the grid's own content-center: WebKit (iPhone
          Safari, the app) centres a grid that is a flex item against the wrong height and
          pushes the exercise down into the footer. */}
      <div
        ref={stage}
        onPointerDownCapture={turning && open ? noteTyping : undefined}
        onClick={turning ? (e) => turnOnTap(e, turning, open) : undefined}
        className={`relative flex w-full flex-1 flex-col justify-center py-4 sm:py-8 ${
          turning && !open ? "max-lg:[&_button:disabled]:pointer-events-none" : ""
        }`}
      >
        {turning && (
          <TurnArrows
            turn={turning}
            open={open}
            labels={{ prev: t("lesson.turnPrev"), next: t("lesson.turnNext") }}
          />
        )}
        <div
          className={`mx-auto w-full ${
            illustration
              ? "grid max-w-6xl items-center gap-6 px-4 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:gap-x-16 lg:px-8"
              : "max-w-2xl px-4"
          }`}
        >
          {illustration && (
            // Decorative: the exercise's own text says what it shows. Narrow screens: above the
            // exercise, in all the room it leaves (useFitPicture; a quarter of the screen until
            // measured); wide screens: the right-hand page. Kept back (pictureAfterAnswer):
            // beside the exercise its place waits empty until the answer; above it a gap would
            // push the exercise down, so it isn't shown there.
            <div
              ref={pictureBox}
              className={`h-[calc(var(--app-dvh,100dvh)*0.24)] lg:order-last lg:h-auto ${
                pictureAfterAnswer ? "max-lg:hidden" : ""
              }`}
            >
              {/* Already sized and compressed for the web (render-plan.ts), so served as is:
                  the same URL the lesson preloads, straight from the cache. */}
              <Image
                src={illustration.src}
                width={illustration.width}
                height={illustration.height}
                alt=""
                unoptimized
                preload
                className={`illustration mx-auto size-full object-contain transition-opacity duration-500 lg:h-auto lg:max-h-[calc(100dvh-14rem)] lg:w-auto lg:max-w-full ${
                  pictureAfterAnswer && !result ? "opacity-0" : ""
                }`}
              />
            </div>
          )}
          <div className="min-w-0">
            {from && (
              <p className="mb-3 w-fit rounded-full bg-locked px-2.5 py-0.5 text-xs font-semibold text-muted">{from}</p>
            )}
            {ex.type === "intro" && <IntroView exercise={ex} />}
            {ex.type === "grammar" && <GrammarView exercise={ex} />}
            {ex.type === "choice" && (
              <ChoiceView
                exercise={byEar === "choice" ? { ...ex, audioOnly: true } : ex}
                order={order}
                answer={answer}
                setAnswer={setAnswer}
                locked={locked}
              />
            )}
            {ex.type === "fill" &&
              (typedForm && ex.form ? (
                <FillTypedView exercise={ex} answer={answer} setAnswer={setAnswer} locked={locked} />
              ) : (
                <FillView exercise={ex} order={order} answer={answer} setAnswer={setAnswer} locked={locked} />
              ))}
            {ex.type === "build" &&
              (byEar === "build-sk" ? (
                // The sentence heard and built from its own tiles, as a dictation from tiles is;
                // what it means (its prompt) once it's answered.
                <ListenView
                  exercise={{ id: ex.id, type: "listen", sk: ex.answers[0], en: ex.prompt, distractors: ex.distractors, keepCase: ex.keepCase }}
                  tiles={tiles}
                  answer={answer}
                  setAnswer={setAnswer}
                  locked={locked}
                  meaning
                />
              ) : (
                <BuildView
                  exercise={ex}
                  tiles={tiles}
                  clipsIn={lessonId && `${lessonId}#${ex.id}`}
                  heard={byEar === "build-en"}
                  answer={answer}
                  setAnswer={setAnswer}
                  locked={locked}
                />
              ))}
            {ex.type === "listen" && (
              <ListenView exercise={ex} tiles={tiles} answer={answer} setAnswer={setAnswer} locked={locked} />
            )}
            {ex.type === "spell" && (
              <SpellView exercise={ex} answer={answer} setAnswer={setAnswer} locked={locked} />
            )}
            {ex.type === "memorize" && (
              <MemorizeView exercise={ex} answer={answer} setAnswer={setAnswer} locked={locked} studied={studied} />
            )}
            {ex.type === "read" && (
              <ReadView exercise={ex} order={order} answer={answer} setAnswer={setAnswer} locked={locked} />
            )}
            {ex.type === "match" && <MatchView key={attempt} exercise={ex} onResolve={resolve} locked={locked} />}
            {ex.type === "speak" && <SpeakView key={attempt} exercise={ex} onResolve={resolve} locked={locked} />}
          </div>
        </div>
      </div>

      {/* Touch screens, until the first swipe: a flat line saying the swipe exists. A tap hides it for good. */}
      {swipeTip && (
        <button
          type="button"
          onClick={swipeTipDone}
          className="mx-auto mb-2 flex items-center gap-1.5 px-4 text-xs font-semibold text-muted"
        >
          <ChevronDownIcon size={14} className="rotate-90" />
          {t("lesson.swipeTip")}
        </button>
      )}

      <Footer
        frame={frame}
        result={result}
        canCheck={(memorize && !studied) || ready}
        mode={isIntro || review ? "continue" : selfGraded ? "self" : "check"}
        checkLabel={memorize && !studied ? "ex.memorize.ready" : undefined}
        nextLabel={nextLabel}
        nav={nav}
        onCheck={memorize && !studied ? () => setStudied(true) : check}
        onNext={onNext}
        onAnswerAgain={dev && !review ? answerAgain : undefined}
        onSkip={skip?.onSkip ?? (ex.type === "speak" && !review ? onNext : undefined)}
        skipLabel={skip?.label}
        onReport={report && (() => setReporting(true))}
      />
      {reporting && report && (
        <ReportDialog
          onSend={(reason, note) => reportProblem(report, { exercise: ex, reason, note, answer, tiles, result })}
          onClose={() => setReporting(false)}
        />
      )}
    </>
  );
}

function Footer({
  frame,
  result,
  canCheck,
  mode,
  checkLabel,
  nextLabel,
  nav,
  onCheck,
  onNext,
  onAnswerAgain,
  onSkip,
  skipLabel,
  onReport,
}: {
  frame: string;
  result: Resolution | null;
  canCheck: boolean;
  mode: "check" | "continue" | "self";
  /** The Check button's text, when it does something else first ("I'm ready"). */
  checkLabel?: MessageKey;
  nextLabel?: string;
  nav: React.ReactNode;
  onCheck: () => void;
  onNext: () => void;
  /** Dev mode: open the checked exercise again. */
  onAnswerAgain?: () => void;
  onSkip?: () => void;
  skipLabel?: string;
  /** Opens "Report a problem". */
  onReport?: () => void;
}) {
  const { t } = useApp();
  const [word] = useState(() => praise[Math.floor(Math.random() * praise.length)]);
  const [ruleOpen, setRuleOpen] = useState(false);
  // The exercise bars have a strip of their own below the footer, the same in every
  // state, so a long answer or explanation never moves or squeezes them. Nothing in it
  // selects: a long press before a slide along the bars (bar-swipe.ts) would otherwise
  // start iOS's text selection there.
  const navStrip = nav && (
    <div className="border-t border-border bg-bg select-none [-webkit-touch-callout:none]">
      <div className={`mx-auto py-1 sm:py-1.5 ${frame}`}>{nav}</div>
    </div>
  );

  if (result) {
    const ok = result.correct;
    return (
      <>
        <footer className={`animate-slide-up ${ok ? "bg-ok-soft" : "bg-bad-soft"}`}>
          <div className={`mx-auto flex flex-wrap items-center gap-x-6 gap-y-3 py-3 sm:gap-y-4 sm:py-6 ${frame}`}>
            <div className="flex basis-full items-center gap-4 sm:basis-auto">
              <span
                className={`grid size-14 shrink-0 place-items-center rounded-full bg-bg ${ok ? "text-ok" : "text-bad"}`}
              >
                {ok ? <CheckIcon size={30} /> : <CloseIcon size={30} />}
              </span>
              <div className={ok ? "text-ok-dark" : "text-bad-dark"}>
                <p className="text-2xl font-semibold">
                  {ok
                    ? word
                    : result.score !== undefined
                      ? t("ex.memorize.score", { score: result.score })
                      : result.tally
                        ? t("ex.read.score", result.tally)
                        : t("lesson.correctSolution")}
                </p>
                {result.words ? (
                  <MarkedSentence words={result.words} />
                ) : (
                  !ok && result.solution && <p className="text-lg font-semibold">{result.solution}</p>
                )}
                {result.heard !== undefined && (
                  <p className="text-sm font-semibold opacity-80">
                    {t("lesson.weHeard", { text: result.heard || "…" })}
                  </p>
                )}
                {result.note && <p className="text-sm font-semibold">{t(result.note)}</p>}
                {!ok && result.why && (
                  <p className="mt-1 max-w-xl text-sm text-text">
                    <RichText text={result.why} />
                    {result.rule && (
                      <>
                        {" "}
                        <button
                          type="button"
                          onClick={() => setRuleOpen(true)}
                          className="font-semibold whitespace-nowrap text-brand underline underline-offset-2"
                        >
                          {t("lesson.seeRule")}
                        </button>
                      </>
                    )}
                  </p>
                )}
                {ruleOpen && result.rule && <RuleSheet rule={result.rule} onClose={() => setRuleOpen(false)} />}
              </div>
              {onReport && <ReportButton onClick={onReport} className="-my-1 ml-auto self-start sm:ml-0" />}
            </div>
            {onAnswerAgain && (
              <button type="button" onClick={onAnswerAgain} className="btn btn-ghost w-full sm:ml-auto sm:w-auto">
                Change answer
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              className={`btn ${ok ? "btn-ok" : "btn-bad"} w-full sm:w-auto sm:min-w-40 ${onAnswerAgain ? "" : "sm:ml-auto"}`}
            >
              {nextLabel ?? t("lesson.continue")}
            </button>
          </div>
        </footer>
        {navStrip}
      </>
    );
  }

  return (
    <>
      <footer className="border-t border-border">
        <div className={`mx-auto flex flex-wrap items-center gap-x-6 gap-y-3 py-3 sm:py-6 ${frame}`}>
          {onReport && <ReportButton onClick={onReport} className="-mx-2" />}
          {onSkip && (
            <button type="button" onClick={onSkip} className="btn btn-ghost">
              {skipLabel ?? t("lesson.cantSpeak")}
            </button>
          )}
          {mode === "continue" ? (
            <button type="button" onClick={onNext} className="btn btn-ok ml-auto sm:min-w-40">
              {nextLabel ?? t("lesson.continue")}
            </button>
          ) : mode === "check" ? (
            <button type="button" onClick={onCheck} disabled={!canCheck} className="btn btn-ok ml-auto sm:min-w-40">
              {t(checkLabel ?? "lesson.check")}
            </button>
          ) : null}
        </div>
      </footer>
      {navStrip}
    </>
  );
}

/**
 * A grammar card opened from a wrong answer's explanation ("See the rule"): the
 * dictionary's look-up view (grey bar, the card, Return), drawn over the lesson so the
 * lesson underneath keeps its place, and Return just closes it. In the page body: the
 * footer it opens from moves in with a transform, which would hold it.
 */
function RuleSheet({ rule, onClose }: { rule: RuleCard; onClose: () => void }) {
  const { t } = useApp();
  const frame = "max-w-3xl px-4";

  // Enter and Escape are for this card only, not the lesson behind it (where Enter continues).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" && e.key !== "Enter") return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={rule.card.title}
      className="fixed inset-0 z-50 overflow-y-auto bg-bg pt-[var(--safe-top,0px)] pb-[var(--safe-bottom,0px)]"
    >
      <div className="flex min-h-dvh flex-col">
        <header className={`mx-auto w-full pt-3 sm:pt-5 ${frame}`}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label={t("lesson.closeRule")}
              className="shrink-0 text-muted hover:text-text"
            >
              <CloseIcon size={28} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-muted">
                {/* A card from an earlier course (A1, for an A2 lesson) says so. */}
                {rule.level && `${rule.level} · `}
                {t("lesson.place", { unit: rule.unit, lesson: rule.lesson })}
              </p>
              <p className="truncate font-serif text-lg leading-tight">{rule.title}</p>
            </div>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-locked sm:mt-3">
            <div
              className="h-full rounded-full bg-border-strong"
              style={{ width: `${((rule.index + 1) / rule.count) * 100}%` }}
            />
          </div>
        </header>
        <Step
          exercise={rule.card}
          frame={frame}
          nextLabel={t("lesson.return")}
          nav={null}
          onGraded={() => {}}
          onNext={onClose}
        />
      </div>
    </div>,
    document.body,
  );
}

/**
 * The lesson in the order it's played: one bar per exercise, then, after a gap, a
 * second try for each one missed (added as mistakes happen). Finished ones can be
 * opened again, by a tap or by sliding along the bars (bar-swipe.ts); the current one
 * returns to playing. In dev mode every bar opens.
 */
function StepNav({
  queue,
  pos,
  viewing,
  history,
  dev,
  onPick,
}: {
  queue: Item[];
  pos: number;
  viewing: number | null;
  history: Record<string, Visit>;
  dev: boolean;
  onPick: (index: number) => void;
}) {
  const { t } = useApp();
  const firstRetry = queue.findIndex((item) => item.retry);
  const exercises = firstRetry < 0 ? queue.length : firstRetry;
  // The exercise open (one looked back at, else the current one): the bar before it is where
  // the app's swipe to the right goes (data-back-step, swipe-back.tsx); from the first, it closes.
  const opened = viewing ?? pos;
  const list = useRef<HTMLOListElement>(null);

  // A long lesson with many second tries may not fit: keep the current bar in view,
  // scrolling the strip only (never the page).
  useEffect(() => {
    const strip = list.current;
    const current = strip?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!strip || !current) return;
    const bar = current.getBoundingClientRect();
    const view = strip.getBoundingClientRect();
    if (bar.left < view.left) strip.scrollLeft += bar.left - view.left - 8;
    else if (bar.right > view.right) strip.scrollLeft += bar.right - view.right + 8;
  }, [pos, viewing, queue.length]);

  return (
    // data-step-nav: sliding along the bars flips through them (bar-swipe.ts), which the
    // lesson's swipe to go on leaves alone (data-no-swipe); touch-pan-y keeps the page's own
    // vertical scrolling.
    <nav aria-label={t("lesson.nav")} className="w-full" data-step-nav data-no-swipe>
      {/* Bars have a fixed size (--bar; small enough on phones for the longest lesson,
          23), and the lesson's own bars stay centred: second tries extend to the right,
          so a wrong answer moves and squeezes nothing. Too many to fit, and it scrolls
          to keep the open bar in view. */}
      <ol
        ref={list}
        className="flex touch-pan-y gap-(--gap) overflow-x-auto [--bar:0.625rem] [--gap:0.25rem] [scrollbar-width:none] sm:[--bar:2rem] sm:[--gap:0.375rem]"
        style={{ paddingLeft: `max(0px, calc((100% - ${exercises} * (var(--bar) + var(--gap)) + var(--gap)) / 2))` }}
      >
        {queue.map((item, i) => {
          const result = history[item.key]?.result;
          const state = result ? (result.correct ? "right" : "wrong") : i === pos ? "current" : i > pos ? "upcoming" : "seen";
          const look = {
            current: "bg-brand",
            // A second try still ahead is an outline, so it doesn't read as a new exercise.
            upcoming: item.retry ? "border-[1.5px] border-muted/40" : "bg-border-strong",
            seen: "bg-lichen group-hover:bg-accent",
            right: "bg-ok group-hover:bg-ok-dark",
            wrong: "bg-bad group-hover:bg-bad-dark",
          }[state];
          const open = viewing === i || (viewing === null && i === pos);
          const label = t(item.retry ? "lesson.navRetry" : "lesson.navItem", { n: item.index + 1 });
          return (
            <li key={item.key} className={`w-(--bar) shrink-0 ${i === firstRetry ? "ml-3 sm:ml-5" : ""}`}>
              <button
                type="button"
                disabled={i > pos && !dev}
                onClick={() => onPick(i)}
                data-back-step={i === opened - 1 ? "" : undefined}
                aria-label={label}
                title={label}
                aria-current={open ? "step" : undefined}
                className="group block w-full py-2"
              >
                <span
                  className={`block h-2 rounded-xs transition-colors ${look} ${
                    open ? "outline-2 outline-offset-2 outline-lichen" : ""
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 px-4 text-center">
      {children}
    </div>
  );
}

/**
 * The end of a lesson. A guest (`guest`, playing A1's unit 1 without an account) is also
 * asked to sign up so the progress is kept, which they may pass by; and one who skipped
 * ahead is pointed back to the first lesson of the unit still left, as a suggestion: "Next
 * lesson" stays.
 */
function DoneScreen({
  xp,
  score,
  seconds,
  nextId,
  guest,
  onContinue,
}: {
  xp: number;
  score: number;
  seconds: number;
  nextId: string | null;
  /** Signed out: the course's path (where sign-up returns to) and the unit's lessons before this one. */
  guest: { path: string; before: LessonBefore[] } | null;
  onContinue: () => void;
}) {
  const { t, locale, progress } = useApp();
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const back = guest?.before.find((l) => !progress.completed[l.id]);
  const backTo = encodeURIComponent(guest?.path ?? "/learn");
  return (
    <Screen>
      <StarIcon size={guest ? 72 : 96} className="animate-pop text-gold" />
      <div>
        <h1 className="text-3xl">{t("lesson.done.title")}</h1>
        <p className="mt-1 text-muted">{t(score === 100 ? "lesson.done.perfect" : "lesson.done.keepUp")}</p>
      </div>
      <div className="grid w-full grid-cols-3 gap-3">
        <Stat label={t("lesson.stat.xp")} value={`+${xp}`} color="var(--gold)" icon={<BoltIcon size={20} />} />
        <Stat label={t("lesson.stat.accuracy")} value={`${score}%`} color="var(--ok)" icon={<CheckIcon size={20} />} />
        <Stat label={t("lesson.stat.time")} value={time} color="var(--brand)" icon={<StarIcon size={20} />} />
      </div>
      {guest && (
        <div className="card w-full p-5 text-left">
          <h2 className="text-lg">{t("lesson.guest.title")}</h2>
          <p className="mt-1 text-muted">{t("lesson.guest.body")}</p>
          <Link href={`/login?mode=signup&next=${backTo}`} className="btn mt-4 w-full">
            {t("lesson.guest.signUp")}
          </Link>
          <p className="mt-3 text-center text-sm text-muted">
            {t("login.haveAccount")}{" "}
            <Link href={`/login?next=${backTo}`} className="font-semibold text-brand">
              {t("login.toSignIn")}
            </Link>
          </p>
        </div>
      )}
      <div className="flex w-full flex-col gap-3">
        {back && (
          <div className="rounded-2xl bg-surface p-4 text-left">
            <p className="text-sm text-muted">{t("lesson.order.body")}</p>
            <p className="mt-2 font-serif text-lg leading-tight">{back.title}</p>
            <p className="text-sm text-muted">
              {t("lesson.place", back.place)} · {back.subtitle[locale]}
            </p>
          </div>
        )}
        {back && (
          <Link href={`/lesson/${back.id}`} className="btn btn-ok w-full">
            {t("lesson.order.go")}
          </Link>
        )}
        {nextId && (
          <Link href={`/lesson/${nextId}`} className={`btn w-full ${back ? "btn-ghost" : "btn-ok"}`}>
            {t("lesson.next")}
          </Link>
        )}
        <button type="button" onClick={onContinue} className="btn btn-ghost w-full">
          {t("lesson.backToPath")}
        </button>
      </div>
    </Screen>
  );
}

export function Stat({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: string;
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border-[1.5px]" style={{ borderColor: color }}>
      <p className="py-1 text-xs font-semibold text-bg" style={{ background: color }}>
        {label}
      </p>
      <p className="flex items-center justify-center gap-1 py-3 text-xl font-semibold" style={{ color }}>
        {icon}
        {value}
      </p>
    </div>
  );
}

/** `course`: the lesson's, which the course bought on its own or Premium unlocks. */
function PaywallScreen({ course }: { course: Course }) {
  const { dev, staff, t } = useApp();
  // Whether this page sells: Stripe, or the App Store in the app (components/checkout).
  const selling = useStore() !== null;
  return (
    <Screen>
      <MortarboardIcon size={96} className="text-gold" />
      <div>
        <h1 className="text-3xl">{t("lesson.paywall.title")}</h1>
        {selling && (
          <p className="mt-2 text-muted">
            {t(forSale(course, { dev, staff }) ? "unlock.paywall" : "lesson.paywall.body", { level: course.level })}
          </p>
        )}
      </div>
      <div className="flex w-full flex-col gap-3">
        <UnlockButtons course={course.id} />
        <Link href={course.path} scroll={false} className="btn btn-ghost w-full">
          {t("lesson.backToPath")}
        </Link>
      </div>
    </Screen>
  );
}
