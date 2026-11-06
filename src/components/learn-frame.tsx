"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import { UnlockButtons } from "@/components/checkout";
import { Dictionary } from "@/components/dictionary";
import { ClipboardIcon, CloseIcon, MortarboardIcon } from "@/components/icons";
import { useInApp } from "@/lib/app-screens";
import { ReviewCard } from "@/components/review/review-card";
import { courseOpen, courses, type CourseId } from "@/lib/course/courses";
import { GetTheAppCard } from "@/components/get-the-app";
import type { Translate } from "@/lib/i18n";
import { createStore } from "@/lib/store";

/**
 * The course tabs' frame on /learn: the tab beside a column with word review, extra
 * practice and the dictionary (and on a course path with locked units, the ways to unlock
 * them: the course on its own, or Premium). The daily goal is in the header. Resources has the page to itself.
 */
export function LearnFrame({
  reviewOpensAfter,
  grammarLessons,
  sampleTests,
  path,
  children,
}: {
  /** The page it frames, if not the one open: a course beside it, for a sideways swipe (course-swipe.tsx). */
  path?: string;
  /** Word review opens once one of these sets of lessons is done. */
  reviewOpensAfter: string[][];
  /** Each course's grammar lessons, in order. */
  grammarLessons: Record<CourseId, string[]>;
  /** The courses whose path ends with a free test (A1's), open to everyone. */
  sampleTests: CourseId[];
  children: React.ReactNode;
}) {
  const open = usePathname();
  const pathname = path ?? open;
  const { ready, progress, hasCourse, premiumKnown, dev, staff, t } = useApp();
  const inApp = useInApp();
  if (pathname === "/learn/resources") return children;

  // A course's path, as this viewer sees it (not a course's "coming soon" page).
  const course = courses.find((c) => c.path === pathname && courseOpen(c, { dev, staff }));
  // Whoever has paid for nothing (signed out, or without Premium or a course) is pointed at
  // the free test at the end of the path, first thing.
  const paidNothing = ready && premiumKnown && !courses.some((c) => hasCourse(c.id));
  const sampleHint = course && paidNothing && sampleTests.includes(course.id) && (
    <SampleTestHint level={course.level} t={t} />
  );
  // They read the device's storage (review cards, the search text), so they wait for the app.
  // The review page is the card at length, so it goes without the card.
  const reviewCard = ready && pathname !== "/learn/review" && <ReviewCard opensAfter={reviewOpensAfter} />;
  const dictionaryCard = ready && <Dictionary />;
  // Every way back to /learn from a practice page (close, finish, back) navigates with
  // `scroll: false`, as the lesson player's exits do, so the path reopens where the
  // learner left it (useKeptScroll in course-path) instead of at the top.
  // Grammar review opens at the course's latest finished grammar lesson (on another tab, or
  // a course with none yet, A1's).
  const own = course ? grammarLessons[course.id] : [];
  const grammar = own.length ? own : grammarLessons[courses[0].id];
  const grammarAt = grammar.findLast((id) => progress.completed[id]) ?? grammar[0];
  const practiceCard = ready && (
    <div className="card overflow-hidden p-5">
      <h2 className="text-lg">{t("practice.title")}</h2>
      {/* Rows run the card's full width, so a link's whole row lights up like the review card. */}
      <ul className="-mx-5 mt-2">
        {(
          [
            ["practice.grammar", `/grammar/${grammarAt}`],
            ["practice.writing", "/practice/writing"],
            ["practice.speaking", "/practice/pronunciation"],
          ] as const
        ).map(([key, href]) => (
          <li key={key}>
            <Link
              href={href}
              className="flex items-center gap-3 px-5 py-1.5 font-semibold text-text transition-colors hover:bg-surface"
            >
              <span className="size-1.5 shrink-0 rounded-full bg-current" />
              {t(key)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
  // The app gives review, practice and the dictionary tabs of their own (app-tab-bar): a
  // path stands alone, and the Practice tab is the practice card and the dictionary.
  if (inApp) {
    return pathname === "/learn/practice" ? (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-6">
        {practiceCard}
        {dictionaryCard}
      </div>
    ) : (
      <div className="mx-auto max-w-5xl px-4 py-8">
        {sampleHint}
        {children}
      </div>
    );
  }

  // Narrow screens have no side column: review, practice and the dictionary lead a course path
  // (long) and follow the other tabs' short text.
  const inline = (className: string) =>
    ready && (
      <div className={`mx-auto max-w-xl space-y-4 lg:hidden ${className}`}>
        {reviewCard}
        {practiceCard}
        {dictionaryCard}
      </div>
    );

  return (
    <div className="mx-auto flex max-w-5xl gap-10 px-4 py-8">
      <div className="min-w-0 flex-1">
        {sampleHint}
        {course && inline("mb-10")}
        {children}
        {!course && inline("mt-10")}
      </div>

      {/* Stays in view; when it's taller than the screen (a long dictionary search), it
          scrolls on its own under the cursor, then hands the scroll on to the page. Its
          cap fits the screen from where it starts, below the course tabs, before it sticks.
          The padding keeps the cards' focus rings clear of its edge. */}
      <aside className="sticky top-24 -m-1 hidden h-fit max-h-[calc(100dvh-9.5rem)] w-82 shrink-0 space-y-4 overflow-y-auto p-1 [scrollbar-width:thin] lg:block">
        {reviewCard}
        {practiceCard}
        {dictionaryCard}
        {/* `course` is open to this viewer, so it's on sale to them too (lib/plans). */}
        {course && premiumKnown && !hasCourse(course.id) && (
          <div className="card p-5">
            <h2 className="flex items-center gap-2">
              <MortarboardIcon className="text-gold" /> {t("unlock.title", { level: course.level })}
            </h2>
            <p className="mt-2 text-muted">
              {t("unlock.path", { from: course.freeUnits + 1, level: course.level })}
            </p>
            <div className="mt-4">
              <UnlockButtons course={course.id} />
            </div>
          </div>
        )}
        <GetTheAppCard />
      </aside>
    </div>
  );
}

const SAMPLE_HINT_CLOSED = "slovko:sample-test-hint-closed";

const sampleHintClosed = createStore<boolean>(
  false,
  () => {
    try {
      return localStorage.getItem(SAMPLE_HINT_CLOSED) === "1";
    } catch {
      return false;
    }
  },
  (closed) => {
    try {
      if (closed) localStorage.setItem(SAMPLE_HINT_CLOSED, "1");
    } catch {}
  },
);

/**
 * The top of a course path: there's a free test at its end (course-path's exam section,
 * which "Show me" scrolls to). Closed once, gone on this device.
 */
function SampleTestHint({ level, t }: { level: string; t: Translate }) {
  const closed = useSyncExternalStore(sampleHintClosed.subscribe, sampleHintClosed.get, () => true);
  if (closed) return null;
  return (
    <div className="card mx-auto mb-6 flex max-w-xl items-center gap-3 py-3 pr-2 pl-4">
      <ClipboardIcon size={22} className="shrink-0 text-lichen" />
      <p className="min-w-0 flex-1">
        {t("path.sample.body", { level })}{" "}
        <button
          type="button"
          onClick={() => document.getElementById("path-exams")?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="font-semibold whitespace-nowrap text-brand hover:underline"
        >
          {t("path.sample.go")} ↓
        </button>
      </p>
      <button
        type="button"
        onClick={() => sampleHintClosed.set(true)}
        aria-label={t("common.dismiss")}
        className="shrink-0 self-start rounded-full p-1.5 text-muted hover:bg-surface hover:text-text"
      >
        <CloseIcon size={16} />
      </button>
    </div>
  );
}
