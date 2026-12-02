"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import {
  BookIcon,
  CheckIcon,
  EarIcon,
  ChevronDownIcon,
  ClipboardIcon,
  LockIcon,
  MortarboardIcon,
  PencilIcon,
  RepeatIcon,
  RewindIcon,
  StarIcon,
  TextIcon,
} from "@/components/icons";
import { courseById, openToGuests, type Course, type CourseId } from "@/lib/course/courses";
import { isRequiredLesson } from "@/lib/course/helpers";
import type { LessonKind, UnitOutline } from "@/lib/course/types";
import { useStore } from "@/components/checkout";
import { unlockAllLessons } from "@/lib/env";
import { guestsPlay } from "@/lib/platform";
import { clockStore } from "@/lib/progress-store";
import { isNew } from "@/lib/review/schedule";
import { reviewCounts, reviewWaiting } from "@/lib/review/session";
import { useReviewCards } from "@/lib/review/store";
import { setUnitFold, useUnitFolds } from "@/lib/unit-folds";
import type { Locale, MessageKey, Translate } from "@/lib/i18n";
import type { ExamSummary } from "@/lib/model-test/types";

// Unit banner colours cycle through a family of deep greens (all keep ivory
// text readable).
const unitColors = ["#3e5a3e", "#4b6858", "#5b6b33", "#3d5852", "#56693f"];

// Horizontal offsets (px) for the zig-zag path.
const zigzag = [0, 44, 66, 44, 0, -44, -66, -44];

/**
 * "open": playable but not next in line (only with the unlock-all testing switch).
 * "ahead": a lesson further on that a Premium learner (or a guest, in A1's unit 1) may still play: grey, but not locked.
 */
type NodeState = "done" | "current" | "open" | "ahead" | "locked";

/** Where a course's path keeps its scroll position (A1's key is from before there were more). */
const scrollKey = (course: Course) => (course.id === "a1" ? "slovko:learn-scroll" : `slovko:learn-scroll:${course.id}`);

/** Where a course's path was left in this tab: the page's scroll, 0 before any. */
export function keptPathScroll(course: Course): number {
  try {
    return Math.max(0, Number(sessionStorage.getItem(scrollKey(course))) || 0);
  } catch {
    return 0;
  }
}

/**
 * The path keeps its place in the tab: however the learner comes back (a lesson's or a
 * mock exam's ×, a review, a word looked up, the app's Learn tab, a course's tab, Back),
 * it opens where they left it rather than at the top. The position is saved as they
 * scroll and put back before the page paints, once the cards above the path are in.
 */
function useKeptScroll(ready: boolean, course: Course) {
  useLayoutEffect(() => {
    if (!ready) return;
    let frame = 0;
    try {
      const saved = Number(sessionStorage.getItem(scrollKey(course)));
      const restore = () => window.scrollTo({ top: saved, behavior: "instant" });
      if (saved > 0) {
        restore();
        // A link without `scroll={false}` has Next scroll the page it opens to the top, after
        // this (its own layout effect runs later): put the place back once more, before paint.
        frame = requestAnimationFrame(() => {
          if (Math.abs(window.scrollY - saved) > 1) restore();
        });
      }
    } catch {}
    // At most once a frame (scroll events come no faster), and cheap: a short string in
    // the tab's own storage. Not the next page's scroll once the address has moved on.
    const save = () => {
      if (window.location.pathname !== course.path) return;
      try {
        sessionStorage.setItem(scrollKey(course), String(Math.round(window.scrollY)));
      } catch {}
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", save);
    };
  }, [ready, course]);
}

/**
 * Scrolls the page to `top`, eased in and out, as Chrome's smooth scroll does (√distance
 * frames at 60 fps, at most 0.7 s) but 20 % quicker, and the same in every browser.
 * The learner's own wheel or touch stops it.
 */
function glideTo(top: number) {
  const from = window.scrollY;
  const distance = top - from;
  const ms = (Math.min(Math.sqrt(Math.abs(distance)), 42) / 60) * 1000 * 0.8;
  const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  let stopped = false;
  const stop = () => {
    stopped = true;
  };
  window.addEventListener("wheel", stop, { once: true, passive: true });
  window.addEventListener("touchstart", stop, { once: true, passive: true });
  const start = performance.now();
  const frame = (now: number) => {
    const x = ms > 0 ? Math.min(1, (now - start) / ms) : 1;
    if (!stopped) window.scrollTo({ top: from + distance * ease(x), behavior: "instant" });
    if (x < 1 && !stopped) return requestAnimationFrame(frame);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
  };
  requestAnimationFrame(frame);
}

/**
 * A course's path. `outlines` holds it in each native language (titleEn = the translated
 * title); `exams`, the course's mock exams, end it.
 */
export function CoursePath({
  course: courseId,
  outlines,
  exams = [],
}: {
  course: CourseId;
  outlines: Record<Locale, UnitOutline[]>;
  exams?: ExamSummary[];
}) {
  const { ready, progress, hasCourse, premiumKnown, authEnabled, authKnown, user, locale, dev, t } = useApp();
  const course = courseById(courseId);
  // Which units are open depends on Premium (or the course bought on its own): show the
  // path once that's settled, not a free version first.
  const unlocked = hasCourse(courseId);
  const shown = ready && premiumKnown;
  useKeptScroll(shown, course);
  // A lesson further on, picked by a Premium learner: the notice about order asks first.
  const [ahead, setAhead] = useState<string | null>(null);
  // Draft lessons (not approved yet) are on dev mode's path only, and so is a unit whose
  // lessons are all drafts (A2's unit 11 while it's written).
  const outline = dev
    ? outlines[locale]
    : outlines[locale]
        .filter((u) => !(u.lessons.length > 0 && u.lessons.every((l) => l.draft)))
        .map((u) => ({ ...u, lessons: u.lessons.filter((l) => !l.draft) }));
  const signedOut = authEnabled && authKnown && !user;
  // Lessons need an account, but for A1's unit 1 in browsers (lib/course/courses): a guest
  // plays those in any order. Signed-out visitors go through sign-in for the rest, and come back.
  const guestOpen = (lessonId: string) => signedOut && openToGuests(lessonId) && guestsPlay();
  const hrefFor = (lessonId: string) =>
    signedOut && !guestOpen(lessonId) ? `/login?next=${encodeURIComponent(`/lesson/${lessonId}`)}` : `/lesson/${lessonId}`;
  const reviewCards = useReviewCards();
  const now = useSyncExternalStore(clockStore.subscribe, clockStore.get, () => 0);

  // The first lesson not yet completed is "current"; everything after it is locked, or for
  // Premium learners (and owners of the course) greyed but open. Writing lessons are
  // optional, like review stops: never current, they open once reached and hold up nothing
  // after them. So are drafts. A guest's lessons are greyed but open too (the notice about
  // order asks first), as a Premium learner's are.
  const allLessons = outline.flatMap((u) => u.lessons);
  const firstOpen = allLessons.findIndex((l) => isRequiredLesson(l) && !progress.completed[l.id]);
  const laterState: NodeState = unlockAllLessons ? "open" : unlocked ? "ahead" : "locked";
  const later = (lessonId: string): NodeState => (laterState === "locked" && guestOpen(lessonId) ? "ahead" : laterState);
  const stateOf = (lessonId: string): NodeState => {
    const i = allLessons.findIndex((l) => l.id === lessonId);
    if (progress.completed[lessonId]) return "done";
    if (allLessons[i] && !isRequiredLesson(allLessons[i])) return firstOpen < 0 || i < firstOpen || unlockAllLessons ? "open" : later(lessonId);
    if (i === firstOpen) return "current";
    return later(lessonId);
  };

  // Each unit's share of lessons done (the optional writing lessons left out).
  const units = outline.map((unit) => {
    const required = unit.lessons.filter(isRequiredLesson);
    const done = required.filter((l) => progress.completed[l.id]).length;
    return {
      unit,
      premiumLocked: unit.premium && !unlocked && !unlockAllLessons,
      pct: required.length ? Math.round((done / required.length) * 100) : 0,
      completed: required.length > 0 && done === required.length,
    };
  });

  // Word review stops. One follows every third lesson (`hasReviewStop`): locked until the
  // learner gets to it, then the words waiting (lib/review/session: the due ones and the
  // new ones, within the day's limit), or a tick when none are. And while words are
  // waiting, one stands right before the current lesson where no regular stop already
  // does, so review is in the learner's way whichever lesson they're on. When the current
  // lesson can't be played (its unit is behind Premium, or the course is finished) that
  // one follows the last lesson that can. None before the course's `reviewFromUnit`: A1's
  // unit 1 words are all minutes old, with nothing to forget yet. A stop starts a session,
  // except for a learner who has never reviewed, whom it takes to the review page, which
  // says what word review is. (For a day in November 2026 the one before the current
  // lesson was the only stop, and the path looked as if word review had gone.)
  const waiting = reviewWaiting(reviewCards, now);
  const { due, fresh } = reviewCounts(reviewCards, now);
  const current = allLessons[firstOpen];
  const currentIn = current && units.find(({ unit }) => unit.lessons.includes(current));
  const lastOpen = units.filter((u) => !u.premiumLocked && u.unit.lessons.length > 0).at(-1)?.unit;
  const stopAt: { id: string; where: "before" | "after" } | null =
    waiting === 0
      ? null
      : currentIn && !currentIn.premiumLocked
        ? currentIn.unit.number >= course.reviewFromUnit
          ? { id: current.id, where: "before" }
          : null
        : lastOpen && lastOpen.number >= course.reviewFromUnit
          ? { id: lastOpen.lessons.at(-1)!.id, where: "after" }
          : null;
  const reviewPath = Object.values(reviewCards).some((c) => !isNew(c)) ? "/review" : "/learn/review";
  const review = {
    waiting,
    // Nothing due and nothing new, not only the day's reviews done.
    clear: due + fresh === 0,
    // A stop is open once the learner has got to it: the lesson before it is done, or is
    // behind the current one (an optional lesson passed by).
    reached: (lessonId: string) =>
      Boolean(progress.completed[lessonId]) || firstOpen < 0 || allLessons.findIndex((l) => l.id === lessonId) < firstOpen,
    at: stopAt,
    href: signedOut ? `/login?next=${encodeURIComponent(reviewPath)}` : reviewPath,
  };
  // Folding: finished units start folded, the next two unfinished ones open (not those
  // behind Premium), the rest folded. A unit the learner opened or folded themselves in
  // the last hour stays as they left it.
  const folds = useUnitFolds();
  let slots = 2;
  const openByDefault = new Set(
    units
      .filter((u) => !u.completed && !u.premiumLocked && u.unit.lessons.length > 0 && slots-- > 0)
      .map((u) => u.unit.id),
  );

  return (
    <div className={`mx-auto w-full max-w-xl ${shown ? "" : "invisible"}`}>
      {signedOut && (
        <div className="card mb-10 flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex-1">
            <h2 className="text-lg">{t("path.signup.title")}</h2>
            {/* A1's path says its unit 1 is open without an account; the other courses' don't have one. */}
            <p className="text-muted">{t(allLessons.some((l) => guestOpen(l.id)) ? "path.signup.tryBody" : "path.signup.body")}</p>
          </div>
          <Link href="/login?mode=signup" className="btn shrink-0">
            {t("path.signup.button")}
          </Link>
        </div>
      )}
      {units.map(({ unit, premiumLocked, pct, completed }, ui) => (
        <UnitSection
          key={unit.id}
          unit={unit}
          color={unitColors[ui % unitColors.length]}
          premiumLocked={premiumLocked}
          completed={completed}
          pct={pct}
          open={folds[unit.id] ?? openByDefault.has(unit.id)}
          onToggle={(open) => setUnitFold(unit.id, open)}
          stateOf={stateOf}
          hrefFor={hrefFor}
          onAhead={setAhead}
          review={review}
          reviewStops={course}
          t={t}
        />
      ))}
      <ExamsSection course={courseId} exams={exams} unlocked={unlocked} dev={dev} t={t} />
      {ahead && <AheadNotice href={ahead} onClose={() => setAhead(null)} t={t} />}
    </div>
  );
}

/**
 * The end of the path: the course's mock exams, in the exams' format. Drafts, and the older
 * one-page model test, are in dev mode only (as their pages are). One the learner can't open
 * yet shows locked: on the web a link to its page, which says how to get it; in the app,
 * which sells nothing yet (lib/app-screens), only marked. A free one (A1's) is open to all,
 * and the top of the path points at it (learn-frame's SampleTestHint, which scrolls here).
 */
/** The id of a course's mock exams heading: one per course, since a page keeps the others' paths too (course-stack.tsx). */
export const examsId = (course: CourseId) => `path-exams-${course}`;

function ExamsSection({
  course,
  exams,
  unlocked,
  dev,
  t,
}: {
  course: CourseId;
  exams: ExamSummary[];
  unlocked: boolean;
  dev: boolean;
  t: Translate;
}) {
  // Whether this page sells: Stripe, or the App Store in the app (components/checkout).
  const selling = useStore() !== null;
  const shown = exams.filter((e) => dev || (!e.draft && !e.experiment));
  if (!shown.length) return null;
  const closed = !dev && !unlocked;
  return (
    <section aria-labelledby={examsId(course)} className="mt-16 mb-12 scroll-mt-24 max-lg:scroll-mt-[calc(var(--safe-top,0px)+var(--site-header,4rem)+var(--course-tabs,0px)+1rem)]">
      <div className="flex items-center gap-4 rounded-2xl border-2 border-border-strong p-5">
        <ClipboardIcon size={34} className="shrink-0 text-brand" />
        <div>
          <h2 id={examsId(course)} className="text-2xl">
            {t("path.exams.title")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("path.exams.body")}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-3">
        {shown.map((e) => {
          const locked = closed && !e.free;
          const row = (
            <>
              {locked ? (
                <LockIcon className="shrink-0 text-muted" />
              ) : (
                <ClipboardIcon size={22} className="shrink-0 text-lichen" />
              )}
              <span className="min-w-0 flex-1">
                <span lang="sk" className="block font-serif text-lg leading-snug">
                  {e.title}
                </span>
                <span className="block text-sm text-muted">
                  {locked && !selling
                    ? t("app.purchase.soon")
                    : e.parts
                      ? t("path.exams.meta", { parts: e.parts, minutes: e.minutes, points: e.points })
                      : t("path.exams.metaOne", { minutes: e.minutes, points: e.points })}
                </span>
              </span>
              {(e.draft || e.experiment) && (
                <span className="shrink-0 rounded-full bg-gold/25 px-2 py-0.5 text-[0.65rem] tracking-wide text-[var(--gold-dark)] uppercase">
                  {e.experiment ? "Experiment" : "Draft"}
                </span>
              )}
              {e.free && closed && (
                <span className="shrink-0 rounded-full bg-ok-soft px-2 py-0.5 text-xs font-semibold text-ok-dark">
                  {t("path.exams.free")}
                </span>
              )}
            </>
          );
          return (
            <li key={e.id}>
              {locked && !selling ? (
                <div className="card flex items-center gap-4 p-4">{row}</div>
              ) : (
                <Link href={`/test/${e.id}`} className="card flex items-center gap-4 p-4 transition-colors hover:bg-surface">
                  {row}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const SKIP_AHEAD_NOTICE = "slovko:skip-ahead-notice";

/** The learner said not to show the notice about lesson order again (on this device). */
function skipsAheadNotice(): boolean {
  try {
    return localStorage.getItem(SKIP_AHEAD_NOTICE) === "1";
  } catch {
    return false;
  }
}

/**
 * Before a lesson further on than the current one (Premium learners may play ahead):
 * lessons build on each other, and finishing this one adds its words to word review.
 * "Don't show this again" starts ticked.
 */
function AheadNotice({ href, onClose, t }: { href: string; onClose: () => void; t: Translate }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [skip, setSkip] = useState(true);
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  const start = () => {
    if (skip) {
      try {
        localStorage.setItem(SKIP_AHEAD_NOTICE, "1");
      } catch {}
    }
    onClose();
    router.push(href);
  };
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      // A click on the backdrop (the dialog itself, outside its card) closes it.
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-labelledby="ahead-title"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl bg-transparent p-0 backdrop:bg-text/30"
    >
      <div className="card space-y-4 p-6">
        <h2 id="ahead-title" className="text-xl">
          {t("path.ahead.title")}
        </h2>
        <p className="text-muted">{t("path.ahead.body")}</p>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={skip}
            onChange={(e) => setSkip(e.target.checked)}
            className="size-4 accent-[var(--brand)]"
          />
          {t("path.ahead.skip")}
        </label>
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn btn-ghost">
            {t("path.ahead.cancel")}
          </button>
          <button type="button" onClick={start} className="btn" autoFocus>
            {t("path.ahead.start")}
          </button>
        </div>
      </div>
    </dialog>
  );
}

function UnitSection({
  unit,
  color,
  premiumLocked,
  completed,
  pct,
  open,
  onToggle,
  stateOf,
  hrefFor,
  onAhead,
  review,
  reviewStops,
  t,
}: {
  unit: UnitOutline;
  color: string;
  premiumLocked: boolean;
  /** Every lesson done (writing lessons aside): the banner says so instead of a percentage. */
  completed: boolean;
  /** Share of the unit's lessons done. */
  pct: number;
  /** Showing its lessons, or folded to its banner. */
  open: boolean;
  onToggle: (open: boolean) => void;
  stateOf: (lessonId: string) => NodeState;
  hrefFor: (lessonId: string) => string;
  /** A lesson further on was picked: ask about the order first. */
  onAhead: (href: string) => void;
  /**
   * Word review on the path: the cards waiting (`clear`: none due or new at all), whether
   * the learner has got to the stop after a lesson, the lesson the extra stop goes before or
   * after (if there is one), and where a stop leads.
   */
  review: {
    waiting: number;
    clear: boolean;
    reached: (lessonId: string) => boolean;
    at: { id: string; where: "before" | "after" } | null;
    href: string;
  };
  /** The unit's course, which says where its review stops start. */
  reviewStops: Course;
  t: Translate;
}) {
  const folded = !open;
  const listId = `${unit.id}-lessons`;
  const section = useRef<HTMLElement>(null);
  // Whether this page sells: Stripe, or the App Store in the app (components/checkout).
  const selling = useStore() !== null;
  // A unit opened in full can run long: the rail along its left edge goes back to its banner.
  const toTop = () => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(el).scrollMarginTop);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) window.scrollTo({ top, behavior: "instant" });
    else glideTo(Math.max(0, top));
  };

  return (
    <section ref={section} className={`scroll-mt-24 max-lg:scroll-mt-[calc(var(--safe-top,0px)+var(--site-header,4rem)+var(--course-tabs,0px)+1rem)] ${folded ? "mb-6" : "mb-12"}`}>
      <div
        className="relative flex items-center gap-4 rounded-2xl p-5 text-bg"
        style={{ background: color }}
      >
        <div className="flex-1">
          <p className="text-sm font-semibold opacity-80">
            {t("path.unit", { n: unit.number })} · {unit.titleEn}
          </p>
          <h2 className="mt-1 text-2xl">{unit.title}</h2>
          <ul className="mt-2 space-y-0.5 text-sm opacity-90">
            {unit.grammar.map((topic) => (
              <li key={topic} className="flex gap-2">
                <span aria-hidden className="mt-[0.5lh] size-1.5 shrink-0 -translate-y-1/2 rounded-full bg-lichen" />
                {topic}
              </li>
            ))}
          </ul>
        </div>
        <span aria-hidden className="flex shrink-0 items-center gap-2 self-start">
          {completed ? (
            <span className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">
              <CheckIcon size={16} /> {t("path.completed")}
            </span>
          ) : (
            unit.lessons.length > 0 && <span className="text-lg font-semibold tabular-nums">{pct}%</span>
          )}
          <ChevronDownIcon size={26} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
        {/* Covers the whole banner so any click opens or folds the unit. */}
        <button
          type="button"
          onClick={() => onToggle(!open)}
          aria-expanded={open}
          aria-controls={listId}
          aria-label={t(open ? "path.hideLessons" : "path.showLessons", {
            n: unit.number,
            title: unit.titleEn,
          })}
          className="absolute inset-0 cursor-pointer rounded-2xl focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-brand"
        />
      </div>

      {folded ? null : unit.lessons.length === 0 ? (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-border-strong p-5 text-muted">
          <LockIcon className="shrink-0" />
          <div>
            <p className="font-semibold">{t("path.comingSoon")}</p>
            <p className="text-sm">{t("path.topics", { topics: unit.topics.join(", ") })}</p>
          </div>
        </div>
      ) : premiumLocked && !selling ? (
        // An app that can't sell yet (an older shell, or the App Store not set up): only marked locked.
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-border p-5">
          <MortarboardIcon className="shrink-0 text-gold" />
          <div>
            <p className="font-semibold">{t("lesson.paywall.title")}</p>
            <p className="text-sm text-muted">{t("app.purchase.soon")}</p>
          </div>
        </div>
      ) : premiumLocked ? (
        <Link
          href="/pricing"
          className="mt-6 flex items-center gap-3 rounded-2xl border border-border p-5 hover:bg-surface"
        >
          <MortarboardIcon className="shrink-0 text-gold" />
          <div>
            {/* The path shows only to those who can open its course, so the course is on sale to them (lib/plans). */}
            <p className="font-semibold">{t("path.unlockCourse", { level: reviewStops.level })}</p>
            <p className="text-sm text-muted">
              {t("path.unlockDetail", { n: unit.lessons.length, topics: unit.topics.join(", ") })}
            </p>
          </div>
        </Link>
      ) : (
        <div className="relative mt-14">
          {/* The rail and everything left of it, out to the screen's edge, is the button: a faint
              line down the unit's edge and a caret that stays at the bottom of the screen while
              the unit scrolls past. (Overflow to the left never scrolls the page.) In the app it
              works even while the page still glides after a flick (data-scroll-tap, scroll-taps.tsx). */}
          <button
            type="button"
            onClick={toTop}
            data-scroll-tap
            aria-label={t("path.unitTop", { n: unit.number })}
            title={t("path.unitTop", { n: unit.number })}
            className="group absolute inset-y-0 -left-[100vw] right-[calc(100%-2.5rem)] flex cursor-pointer flex-col items-end justify-end focus-visible:outline-2 focus-visible:outline-brand"
          >
            <span
              aria-hidden
              className="absolute inset-y-0 right-5 w-0.5 translate-x-1/2 rounded-full bg-border transition-colors group-hover:bg-lichen"
            />
            <span
              aria-hidden
              className="sticky bottom-[calc(var(--app-tabs,0px)+1rem)] mr-1 grid size-8 place-items-center rounded-full border border-border bg-bg text-muted transition-colors group-hover:border-lichen group-hover:text-brand"
            >
              <ChevronDownIcon size={18} className="rotate-180" />
            </span>
          </button>
          <ol id={listId} className="flex flex-col items-center gap-12">
            {unit.lessons.flatMap((lesson, i) => {
              const shift = zigzag[i % zigzag.length];
              const node = (
                <li key={lesson.id} style={{ transform: `translateX(${shift}px)` }}>
                  <LessonNode
                    shift={shift}
                    href={hrefFor(lesson.id)}
                    title={lesson.title}
                    subtitle={lesson.titleEn}
                    kind={lesson.kind ?? "vocab"}
                    state={stateOf(lesson.id)}
                    color={color}
                    onAhead={onAhead}
                    t={t}
                  />
                </li>
              );
              // A stop sits halfway between the lessons on either side of it (the unit's first
              // lesson has none before it).
              const stop = (key: string, towards: number, locked: boolean) => (
                <li key={key} style={{ transform: `translateX(${(shift + towards) / 2}px)` }}>
                  <ReviewStop href={review.href} waiting={review.waiting} clear={review.clear} locked={locked} t={t} />
                </li>
              );
              const next = zigzag[(i + 1) % zigzag.length];
              const extra = review.at?.id === lesson.id ? review.at.where : null;
              return [
                // The extra stop, unless the regular one after the lesson before stands here already.
                extra === "before" &&
                  !(i > 0 && hasReviewStop(reviewStops, unit, i - 1)) &&
                  stop("review-stop", i > 0 ? zigzag[(i - 1) % zigzag.length] : shift, false),
                node,
                hasReviewStop(reviewStops, unit, i)
                  ? stop(`${lesson.id}-review`, next, !review.reached(lesson.id))
                  : extra === "after" && stop("review-stop", next, false),
              ];
            })}
          </ol>
        </div>
      )}
    </section>
  );
}

const kindIcon = {
  vocab: StarIcon,
  grammar: BookIcon,
  review: RepeatIcon,
  writing: PencilIcon,
  reading: TextIcon,
  listening: EarIcon,
};
const kindLabel: Record<LessonKind, MessageKey | null> = {
  vocab: null,
  grammar: "path.kind.grammar",
  review: "path.kind.review",
  writing: "path.kind.writing",
  reading: "path.kind.reading",
  listening: "path.kind.listening",
};

/**
 * Whether a word review stop follows a unit's lesson `i`: after every third lesson,
 * unless the unit's own review lesson is next anyway. Optional: a stop never locks what
 * follows. None before the course's `reviewFromUnit`: A1's unit 1 words are all minutes
 * old, with nothing to forget yet.
 */
function hasReviewStop(course: Course, unit: UnitOutline, i: number): boolean {
  return unit.number >= course.reviewFromUnit && i % 3 === 2 && i < unit.lessons.length - 2;
}

/**
 * A word review stop on the path: a lock until the learner gets to it, then the cards
 * waiting and the way into a session, or a tick when none are waiting (`clear`: nothing
 * due or new at all; otherwise the day's reviews are done, and the tick says no more).
 */
function ReviewStop({
  href,
  waiting,
  clear,
  locked,
  t,
}: {
  href: string;
  waiting: number;
  clear: boolean;
  locked: boolean;
  t: Translate;
}) {
  const node = (
    <span
      className="grid size-[4.5rem] place-items-center rounded-full"
      style={
        locked
          ? { background: "var(--locked)", color: "var(--locked-dark)" }
          : waiting
            ? { background: "var(--lichen-soft)", color: "var(--brand)", boxShadow: "inset 0 0 0 2px var(--lichen)" }
            : { background: "var(--ok-soft)", color: "var(--ok)" }
      }
    >
      {locked ? <LockIcon size={28} /> : waiting ? <RewindIcon size={34} /> : <CheckIcon size={34} />}
    </span>
  );
  const status = locked ? null : waiting ? t("path.reviewDue", { n: waiting }) : clear ? t("path.reviewClear") : null;
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      {locked ? (
        <span aria-label={t("path.review")}>{node}</span>
      ) : (
        <Link href={href} aria-label={status ? `${t("path.review")}: ${status}` : t("path.review")}>
          {node}
        </Link>
      )}
      <span className="leading-tight">
        <span className="block text-sm font-semibold">{t("path.review")}</span>
        {status && <span className="block text-xs text-muted">{status}</span>}
      </span>
    </div>
  );
}

function LessonNode({
  shift,
  href,
  title,
  subtitle,
  kind,
  state,
  color,
  onAhead,
  t,
}: {
  /** The node's zigzag offset (px): where the "Start" bubble has room. */
  shift: number;
  href: string;
  title: string;
  subtitle: string;
  kind: LessonKind;
  state: NodeState;
  color: string;
  onAhead: (href: string) => void;
  t: Translate;
}) {
  const label = kindLabel[kind];
  const look = {
    done: { background: "var(--ok)", color: "var(--bg)" },
    current: {
      background: "var(--lichen)",
      color: "var(--text)",
      boxShadow: "0 0 0 6px var(--bg), 0 0 0 7.5px var(--lichen)",
    },
    open: { background: color, color: "var(--bg)" },
    ahead: { background: "var(--locked)", color: "var(--locked-dark)" },
    locked: { background: "var(--locked)", color: "var(--locked-dark)" },
  }[state];
  const KindIcon = kindIcon[kind];
  const node = (
    <span
      className="relative grid size-[4.5rem] place-items-center rounded-full transition-transform active:translate-y-px"
      style={look}
    >
      {/* A finished lesson keeps its kind's icon, on green; a locked one shows the lock. */}
      {state === "locked" ? <LockIcon size={28} /> : <KindIcon size={34} />}
      {state === "current" && (
        // Beside the node, on its right; on a phone a node right of centre has no room
        // there, so its bubble goes on the left.
        <span
          className={`animate-bob absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg border border-border-strong bg-bg px-3 py-1 text-sm font-semibold text-brand ${
            shift > 0 ? "max-sm:right-full max-sm:mr-4 sm:left-full sm:ml-4" : "left-full ml-4"
          }`}
        >
          {t("path.start")}
        </span>
      )}
    </span>
  );

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      {state === "locked" ? (
        <span aria-label={t("path.locked", { title })}>{node}</span>
      ) : (
        <Link
          href={href}
          aria-label={`${title}: ${subtitle}`}
          onClick={(e) => {
            if (state !== "ahead" || skipsAheadNotice()) return;
            e.preventDefault();
            onAhead(href);
          }}
        >
          {node}
        </Link>
      )}
      <span className="leading-tight">
        {label && (
          <span className="block text-xs font-semibold text-muted">{t(label)}</span>
        )}
        <span className="block font-serif text-lg">{title}</span>
        <span className="block text-sm text-muted">{subtitle}</span>
      </span>
    </div>
  );
}
