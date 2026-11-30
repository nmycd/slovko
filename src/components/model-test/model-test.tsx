"use client";

import Link from "next/link";
import { createContext, Fragment, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/components/app-provider";
import { BookIcon, CheckIcon, ChevronDownIcon, CloseIcon, EyeIcon, EyeOffIcon } from "@/components/icons";
import { useStore } from "@/components/checkout";
import { byIdOnScreen, firstOnScreen, onScreen } from "@/lib/on-screen";
import { Ghost, GlossWord, glossRuns } from "@/components/lesson/exercises";
import { PICTURE_FRAME, Step } from "@/components/lesson/lesson-player";
import { playSlovak, stopSlovak, useSlovakPlaying, type Clip } from "@/lib/audio";
import { stripMarkup } from "@/lib/course/helpers";
import { courses, isCourseId } from "@/lib/course/courses";
import {
  clipItems,
  criterionKey,
  gradeGap,
  sectionRules,
  sectionScore,
  sectionUnits,
  textKey,
  wordCount,
  type Answers,
  type Verdict,
} from "@/lib/model-test/grade";
import { instruction, withoutExample } from "@/lib/model-test/instructions";
import type {
  ChoiceItem,
  Gap,
  GapItem,
  Gloss,
  Line,
  LocaleCard,
  ModelTest,
  Part,
  Recording,
  Ref,
  Section,
  TestPageData,
} from "@/lib/model-test/types";

// A model test (an experiment, dev mode only; see DEBT.md): an exam's written part, task by
// task. A test in parts (the mock exams) shows a part at a time, in one of two modes:
// practice, where each task is checked on its own and hints, word links and rules help;
// or exam, where each part runs against its clock with none of that (glosses stay, and a
// recording plays twice at most) until it's handed in, and then shows like a checked
// practice part. Hints: a typed answer's word blocks (the writing exercises' Ghost), an
// option ruled out, the sentence that answers, a nudge. Grammar cards open over the page
// from a task's rules and from a checked item; a word the course teaches opens the card
// that teaches it (fetched when opened); a word it doesn't is highlighted with its
// meaning (as in graded reading). A writing task is marked by the learner, criterion by
// criterion, against a model answer.

type Mode = "practice" | "exam";

type TestState = {
  answers: Answers;
  /** Tasks checked, by section id. */
  checked: Record<string, boolean>;
  /** Hints shown, by item key (false once hidden again: it still counts as used). */
  hints: Record<string, boolean>;
  /** A test in parts: practice or exam, once chosen. */
  mode?: Mode;
  /** The part on screen, by id. */
  part?: string;
  /** When each part's time started (exam mode), in ms since 1970. */
  started?: Record<string, number>;
  /** How often each recording was played, by its item key. */
  plays?: Record<string, number>;
};

const EMPTY: TestState = { answers: {}, checked: {}, hints: {} };

/** A text box with the focus, for the accent keys. */
type Focused = { key: string; input: HTMLInputElement | HTMLTextAreaElement };

type Ctx = {
  course: TestPageData;
  /** What each card teaches, in the learner's language ("ochutnať · to taste"), once loaded. */
  labels: Record<Ref, string>;
  glosses: Gloss[];
  state: TestState;
  /** An exam part not handed in yet: no hints, links or rules, and recordings play twice at most. */
  exam: boolean;
  /** A mock exam (a test in parts): its hints never rule out an option. */
  mock: boolean;
  /** Taken in exam mode: a wrong or missing accent in a typed answer is wrong (`gradeGap`). */
  strict: boolean;
  setAnswer: (key: string, value: string | number) => void;
  toggleHint: (key: string) => void;
  /** A hint that acts rather than shows (a text's sentence flashed): counted as used. */
  markHint: (key: string) => void;
  openCard: (ref: Ref) => void;
  /** A text box took the focus (or lost it: null), for the accent keys. */
  onGapFocus: (gap: Focused | null) => void;
  /** A recording started playing. */
  played: (key: string) => void;
};

const TestContext = createContext<Ctx | null>(null);

function useTest(): Ctx {
  const ctx = useContext(TestContext);
  if (!ctx) throw new Error("useTest must be used inside a model test");
  return ctx;
}

const storageKey = (id: string) => `slovko:test:${id}`;

/** The header and the test under it: one column, centred on the screen. */
const FRAME = "mx-auto max-w-3xl px-4";

/**
 * The test and the list of tasks. Narrow screens: the list beside the test, in the
 * column. From 52rem, where the space beside the column fits the slim list: three
 * columns, the test in the middle one (under the header) and the list centred in the
 * space on its left; the full list (names and scores) from xl, where that space is wide
 * enough for it.
 */
const BODY =
  "mx-auto flex max-w-3xl gap-3 px-4 min-[52rem]:grid min-[52rem]:max-w-none min-[52rem]:grid-cols-[1fr_minmax(0,48rem)_1fr] min-[52rem]:gap-0 min-[52rem]:px-0";

/** How many of a section's items have an answer (a set of three, its first; a writing task, its text). */
function answeredCount(section: Section, answers: Answers): number {
  if (section.kind === "write") return wordCount(String(answers[textKey(section)] ?? "")) > 0 ? 1 : 0;
  return sectionUnits(section).filter((u) => {
    const a = answers[u.key] ?? answers[`${u.key}:0`];
    return a !== undefined && a !== "";
  }).length;
}

/**
 * The test page. A draft only for dev-mode accounts (every tester during the tester
 * phase); a finished test also for whoever has its course (bought, or with Premium), and a
 * free one (A1's) for everyone, signed in or not.
 */
export function ModelTestPage({ test, course }: { test: ModelTest; course: TestPageData }) {
  const { ready, authKnown, dev, hasCourse, t } = useApp();
  // Whether this page sells: Stripe, or the App Store in the app (components/checkout).
  const selling = useStore() !== null;
  if (!ready || !authKnown) return <div className="min-h-dvh" />;
  const level = test.level.toLowerCase();
  const open = dev || (!test.draft && (!!test.free || (isCourseId(level) && hasCourse(level))));
  if (!open) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl">{t(test.draft ? "test.closed.title" : "test.locked.title")}</h1>
        <p className="mt-2 text-muted">
          {test.draft || selling
            ? t(test.draft ? "test.closed.body" : "test.locked.body", { level: test.level })
            : t("app.purchase.soon")}
        </p>
        {test.draft || !selling ? (
          <Link href={pathOf(test)} scroll={false} className="btn btn-ok mt-6">
            {t("test.closed.back")}
          </Link>
        ) : (
          <Link href="/pricing" className="btn btn-ok mt-6">
            {t("test.locked.cta")}
          </Link>
        )}
      </div>
    );
  }
  return <TestBody test={test} course={course} />;
}

/**
 * Back to the test's course path (A1's is /learn itself), where the test was opened from.
 * Every way back keeps the path's place (`scroll={false}`), as a lesson's exits do: the
 * path puts back where the learner left it, at its end (useKeptScroll in course-path).
 */
const pathOf = (test: ModelTest) => courses.find((c) => c.level === test.level)?.path ?? "/learn";

/** A part's tasks all checked: handed in (exam mode), or done (practice). */
const handedIn = (part: Part, state: TestState) => part.sections.every((id) => state.checked[id]);

function TestBody({ test, course }: { test: ModelTest; course: TestPageData }) {
  const { locale, t } = useApp();
  // Answers stay on this device, so a look at a card in a lesson loses nothing.
  const [state, setState] = useState<TestState>(() => {
    try {
      const saved = localStorage.getItem(storageKey(test.id));
      return saved ? { ...EMPTY, ...(JSON.parse(saved) as TestState) } : EMPTY;
    } catch {
      return EMPTY;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(storageKey(test.id), JSON.stringify(state));
    } catch {}
  }, [state, test.id]);

  // What each card teaches, in the learner's language: the words' labels on hover.
  const [labels, setLabels] = useState<Record<Ref, string>>({});
  useEffect(() => {
    let live = true;
    fetch(`/api/test-card?test=${encodeURIComponent(test.id)}&locale=${locale}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { labels?: Record<Ref, string> } | null) => live && body?.labels && setLabels(body.labels))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [test.id, locale]);

  const [card, setCard] = useState<Ref | null>(null);
  const [gap, setGap] = useState<Focused | null>(null);
  const glosses = useMemo(() => test.sections.flatMap((s) => s.glosses ?? []), [test]);

  const parts = test.parts;
  const part = parts ? (parts.find((p) => p.id === state.part) ?? parts[0]) : undefined;
  const mode: Mode | undefined = parts ? state.mode : "practice";
  // The part whose clock runs: started in exam mode, not handed in.
  const running = mode === "exam" ? parts?.find((p) => state.started?.[p.id] && !handedIn(p, state)) : undefined;
  const exam = mode === "exam" && !!part && !handedIn(part, state);

  const check = (ids: string[]) =>
    setState((s) => ({ ...s, checked: { ...s.checked, ...Object.fromEntries(ids.map((id) => [id, true])) } }));
  const retry = (section: Section) =>
    setState((s) => {
      const mine = (key: string) => key.startsWith(`${section.id}:`);
      const keep = <T,>(record: Record<string, T>) => Object.fromEntries(Object.entries(record).filter(([k]) => !mine(k)));
      return { ...s, answers: keep(s.answers), hints: keep(s.hints), checked: { ...s.checked, [section.id]: false } };
    });
  const showPart = (id: string) => {
    setState((s) => ({ ...s, part: id }));
    window.scrollTo({ top: 0 });
  };

  // Time's up: the running part is handed in as it stands.
  const runningId = running?.id;
  const runningEnd = running && state.started![running.id] + running.minutes * 60_000;
  useEffect(() => {
    if (!runningId || !runningEnd) return;
    const ids = parts!.find((p) => p.id === runningId)!.sections;
    const timer = setTimeout(() => check(ids), Math.max(0, runningEnd - Date.now()));
    return () => clearTimeout(timer);
  }, [runningId, runningEnd, parts]);

  const ctx: Ctx = {
    course,
    labels,
    glosses,
    state,
    exam,
    mock: !!parts,
    strict: state.mode === "exam",
    setAnswer: (key, value) => setState((s) => ({ ...s, answers: { ...s.answers, [key]: value } })),
    toggleHint: (key) => setState((s) => ({ ...s, hints: { ...s.hints, [key]: !s.hints[key] } })),
    markHint: (key) => setState((s) => ({ ...s, hints: { ...s.hints, [key]: true } })),
    openCard: setCard,
    onGapFocus: setGap,
    played: (key) => setState((s) => ({ ...s, plays: { ...s.plays, [key]: (s.plays?.[key] ?? 0) + 1 } })),
  };

  const shown = part ? test.sections.filter((s) => part.sections.includes(s.id)) : test.sections;
  const score = (sections: Section[]) =>
    sections.map((s) => ({
      section: s,
      ...sectionScore(s, state.answers, state.mode === "exam"),
      checked: !!state.checked[s.id],
    }));
  const scores = score(shown);
  const all = score(test.sections);
  const right = all.filter((s) => s.checked).reduce((n, s) => n + s.right, 0);
  const total = all.reduce((n, s) => n + s.total, 0);
  const hintsUsed = Object.keys(state.hints).length;
  const started = !part || mode === "practice" || !!state.started?.[part.id];
  const next = part && parts![parts!.indexOf(part) + 1];

  return (
    <TestContext.Provider value={ctx}>
      <div className="min-h-dvh pb-28">
        <header data-test-header className="sticky top-[var(--safe-top,0px)] z-30 border-b border-border bg-bg">
          <div className={`flex items-center gap-3 pt-3 pb-2 ${FRAME}`}>
            {/* The app's swipe to the right (swipe-back.tsx) closes a test from its first screen
                only: under way, it leaves the test alone. */}
            <Link
              href={pathOf(test)}
              scroll={false}
              aria-label={t("test.close")}
              data-back={parts && !mode ? "" : "off"}
              className="shrink-0 text-muted hover:text-text"
            >
              <CloseIcon size={28} />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-xs font-semibold text-muted">
                {t(parts ? "test.kicker.mock" : "test.kicker", { level: test.level })}
                {(test.draft || !parts) && (
                  <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[0.7rem] tracking-wide text-[var(--gold-dark)] uppercase">
                    {t(test.draft ? "test.draft" : "test.experiment")}
                  </span>
                )}
              </p>
              <p className="truncate font-serif text-lg leading-tight">{test.title}</p>
            </div>
            {runningEnd && <Countdown end={runningEnd} />}
          </div>
          {parts && mode ? (
            <PartTabs parts={parts} current={part!} state={state} locked={running} onPick={showPart} />
          ) : (
            // Full, as at the end of a lesson: the test's own progress is in the list of tasks.
            <div className={`pb-3 ${FRAME}`}>
              <div className="h-2.5 overflow-hidden rounded-full bg-locked">
                <div className="h-full w-full rounded-full bg-lichen" />
              </div>
            </div>
          )}
        </header>

        {parts && !mode ? (
          <div className={FRAME}>
            <ModeChooser test={test} onPick={(m) => setState((s) => ({ ...s, mode: m, part: parts[0].id }))} />
          </div>
        ) : !started ? (
          <div className={FRAME}>
            <PartStart
              part={part!}
              onStart={() => setState((s) => ({ ...s, started: { ...s.started, [part!.id]: Date.now() } }))}
            />
          </div>
        ) : (
          <div className={BODY}>
            <aside className="w-11 shrink-0 min-[52rem]:col-start-1 min-[52rem]:row-start-1 min-[52rem]:justify-self-center xl:w-52">
              <TaskRail scores={scores} answers={state.answers} right={right} total={total} />
            </aside>
            <main className="min-w-0 flex-1 min-[52rem]:col-start-2 min-[52rem]:row-start-1 min-[52rem]:px-4">
              {part ? <PartIntro part={part} mode={mode!} hintsUsed={hintsUsed} /> : <Intro test={test} hintsUsed={hintsUsed} />}
              {shown.map((section) => (
                <SectionCard
                  key={section.id}
                  section={section}
                  checked={!!state.checked[section.id]}
                  onCheck={() => check([section.id])}
                  onRetry={() => retry(section)}
                />
              ))}
              {part && exam && <HandIn part={part} scores={scores} onHandIn={() => check(part.sections)} />}
              {part && next && !exam && (
                <div className="mt-10 flex justify-end">
                  <button type="button" onClick={() => showPart(next.id)} className="btn btn-ok" disabled={!!running && running !== next}>
                    {t("test.nextPart", { title: next.title })}
                  </button>
                </div>
              )}
              <Summary
                test={test}
                scores={all}
                right={right}
                total={total}
                hintsUsed={hintsUsed}
                onCheckAll={mode === "practice" ? () => check(shown.map((s) => s.id)) : undefined}
                onReset={() => {
                  if (window.confirm(t("test.resetConfirm"))) setState(EMPTY);
                }}
              />
            </main>
          </div>
        )}
      </div>
      {started && <JumpArrow sections={shown} answers={state.answers} hidden={!!gap} />}
      {gap && <AccentKeys gap={gap} />}
      {card && <CardSheet testId={test.id} cardRef={card} onClose={() => setCard(null)} />}
    </TestContext.Provider>
  );
}

/** The time a running part has left, counting down to `end` (ms since 1970). */
function Countdown({ end }: { end: number }) {
  const { t } = useApp();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <p
      role="timer"
      aria-label={t("test.timeLeft", { time: clock })}
      className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-lg font-semibold tabular-nums ${
        left < 300 ? "bg-bad-soft text-bad-dark" : "bg-surface text-text"
      }`}
    >
      {clock}
    </p>
  );
}

/** The parts as tabs under the header; while one runs (exam mode), the others wait. */
function PartTabs({
  parts,
  current,
  state,
  locked,
  onPick,
}: {
  parts: Part[];
  current: Part;
  state: TestState;
  locked?: Part;
  onPick: (id: string) => void;
}) {
  const { t, locale } = useApp();
  // On a phone the tabs scroll sideways: keep the current one in view.
  const shown = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    shown.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [current.id]);
  return (
    <nav aria-label={t("test.parts")} className={`flex gap-1 overflow-x-auto pb-2 [scrollbar-width:none] ${FRAME}`}>
      {parts.map((p, i) => {
        const done = handedIn(p, state);
        return (
          <button
            key={p.id}
            ref={p === current ? shown : undefined}
            type="button"
            aria-current={p === current ? "page" : undefined}
            disabled={!!locked && locked !== p}
            onClick={() => onPick(p.id)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-left text-sm transition-colors disabled:opacity-40 ${
              p === current ? "bg-brand-soft font-semibold text-brand" : "text-muted hover:bg-surface"
            }`}
          >
            <span className="mr-1.5 font-bold">{i + 1}</span>
            {instruction(p.titleEn, locale)}
            <span className="ml-1.5 text-xs">{done ? "✓" : t("test.minutes", { n: p.minutes })}</span>
          </button>
        );
      })}
    </nav>
  );
}

/** A test in parts, before it starts: what it is, and the two ways to take it. */
function ModeChooser({ test, onPick }: { test: ModelTest; onPick: (mode: Mode) => void }) {
  const { t, locale } = useApp();
  const parts = test.parts!;
  const points = (p: Part) =>
    test.sections.filter((s) => p.sections.includes(s.id)).reduce((n, s) => n + sectionScore(s, {}).total, 0);
  return (
    <section className="card mt-6 p-5 sm:p-6">
      <h1 className="text-2xl sm:text-3xl">{test.title}</h1>
      <p className="mt-2 text-muted">{t(test.levelCheck ? "test.check.about" : "test.mock.about", { level: test.level, minutes: test.minutes })}</p>
      <ol className="mt-4 space-y-1.5">
        {parts.map((p, i) => (
          <li key={p.id} className="flex items-baseline gap-3">
            <span className="w-5 shrink-0 text-right font-semibold text-muted">{i + 1}.</span>
            <span className="min-w-0 flex-1">
              <span lang="sk" className="font-serif text-lg">
                {p.title}
              </span>
              <span className="ml-2 text-sm text-muted">{instruction(p.titleEn, locale)}</span>
            </span>
            <span className="shrink-0 text-sm text-muted">
              {t("test.minutes", { n: p.minutes })} · {t("test.points", { n: points(p) })}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={() => onPick("practice")} className="tile flex flex-col items-start gap-1 p-4 text-left">
          <span className="font-semibold">{t("test.mode.practice")}</span>
          <span className="text-sm text-muted">{t("test.mode.practiceBody")}</span>
        </button>
        <button type="button" onClick={() => onPick("exam")} className="tile flex flex-col items-start gap-1 p-4 text-left">
          <span className="font-semibold">{t("test.mode.exam")}</span>
          <span className="text-sm text-muted">{t("test.mode.examBody")}</span>
        </button>
      </div>
      <p className="mt-4 text-xs text-muted">{test.levelCheck ? t("test.check.ours", { level: test.level }) : t("test.mock.ours")}</p>
    </section>
  );
}

/** An exam part before its clock starts. */
function PartStart({ part, onStart }: { part: Part; onStart: () => void }) {
  const { t, locale } = useApp();
  return (
    <section className="card mt-6 p-5 text-center sm:p-6">
      <p lang="sk" className="font-serif text-2xl">
        {part.title}
      </p>
      <p className="mt-1 text-muted">{instruction(part.titleEn, locale)}</p>
      <p className="mt-4">{t("test.part.startBody", { n: part.minutes })}</p>
      <button type="button" onClick={onStart} className="btn btn-ok mt-6">
        {t("test.part.start", { n: part.minutes })}
      </button>
    </section>
  );
}

/** A part's heading over its tasks, and in practice mode what the page's marks mean. */
function PartIntro({ part, mode, hintsUsed }: { part: Part; mode: Mode; hintsUsed: number }) {
  const { t, locale } = useApp();
  const { exam } = useTest();
  return (
    <section className="card mt-6 p-5 sm:p-6">
      <h1 lang="sk" className="font-serif text-2xl sm:text-3xl">
        {part.title}
      </h1>
      <p className="mt-1 text-muted">
        {instruction(part.titleEn, locale)} · {t("test.minutes", { n: part.minutes })} ·{" "}
        {t(mode === "exam" ? "test.mode.exam" : "test.mode.practice")}
      </p>
      {exam ? <p className="mt-3 text-sm">{t("test.examNote")}</p> : <Legend hintsUsed={hintsUsed} />}
    </section>
  );
}

/** The end of an exam part: how much is answered, and handing it in. */
function HandIn({ part, scores, onHandIn }: { part: Part; scores: Score[]; onHandIn: () => void }) {
  const { t } = useApp();
  const { state } = useTest();
  const answered = scores.reduce((n, s) => n + Math.min(answeredCount(s.section, state.answers), s.total), 0);
  const items = scores.reduce((n, s) => n + (s.section.kind === "write" ? 1 : s.total), 0);
  return (
    <section className="card mt-12 flex flex-wrap items-center gap-4 p-5 sm:p-6">
      <p className="text-muted">{t("test.answered", { n: answered, total: items })}</p>
      <button
        type="button"
        onClick={() => {
          if (answered >= items || window.confirm(t("test.handInConfirm"))) onHandIn();
        }}
        className="btn btn-ok ml-auto"
      >
        {t("test.handIn", { title: part.title })}
      </button>
    </section>
  );
}

type Score = { section: Section; right: number; total: number; checked: boolean };

/** How quickly the rail's dot catches up with the reading position, in ms (an exponential ease). */
const DOT_EASE_MS = 60;

/**
 * Moves the rail's dot (`dot`, inside the list `list`) with the scroll, and returns the
 * task being read (-1 above the first; the result after the last).
 *
 * The reading position is a line a third of the way down the page under the header,
 * which in the last screenful of scrolling runs on to the bottom, so the last tasks are
 * reached too and the page's end is the track's end. A task runs from its top to the
 * next one's (the gap between them is the first's), so the dot never waits in a gap, and
 * meets the next row just as the next task starts. The dot follows with a short ease:
 * tasks differ in length but their rows don't, so its speed changes where a task ends,
 * and the ease turns that step into a curve.
 *
 * Where the tasks and the rows are is measured once, and again when the page or the list
 * changes size; a scroll reads only scrollY. The dot moves by its transform, without a
 * render; the list renders only when the task being read changes.
 */
function useRailDot(
  ids: string[],
  list: React.RefObject<HTMLOListElement | null>,
  dot: React.RefObject<HTMLSpanElement | null>,
): number {
  const [index, setIndex] = useState(-1);
  useEffect(() => {
    const ol = list.current;
    const marker = dot.current;
    if (!ol || !marker) return;
    let starts: number[] = [];
    let end = 0;
    let head = 0;
    let rows: { top: number; height: number }[] = [];
    let y = Number.NaN;
    let shown = -1;
    let last = 0;
    let frame = 0;

    const reading = () => {
      const view = window.innerHeight - head;
      const max = Math.max(1, end - window.innerHeight);
      const third = head + view / 3;
      const runOn = Math.min(1, Math.max(0, (window.scrollY - (max - view)) / view));
      const line = window.scrollY + third + (window.innerHeight - third) * runOn;
      let i = -1;
      while (i + 1 < starts.length && starts[i + 1] <= line) i++;
      if (i < 0 || !rows[i]) return { i, y: rows[0]?.top ?? 0 };
      const to = starts[i + 1] ?? end;
      const fraction = Math.min(1, Math.max(0, (line - starts[i]) / Math.max(1, to - starts[i])));
      return { i, y: rows[i].top + fraction * rows[i].height };
    };
    const tick = (now: number) => {
      frame = 0;
      const goal = reading();
      if (goal.i !== shown) setIndex((shown = goal.i));
      const dt = last ? now - last : 16;
      last = now;
      y = Number.isNaN(y) ? goal.y : y + (goal.y - y) * (1 - Math.exp(-dt / DOT_EASE_MS));
      if (Math.abs(goal.y - y) < 0.25) y = goal.y;
      marker.style.transform = `translateY(${y}px)`;
      if (y !== goal.y) frame = requestAnimationFrame(tick);
      else last = 0;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      starts = ids.map((id) => (byIdOnScreen(`task-${id}`)?.getBoundingClientRect().top ?? 0) + window.scrollY);
      end = document.documentElement.scrollHeight;
      head = firstOnScreen("[data-test-header]")?.offsetHeight ?? 0;
      // Each row's place in the list's box (the dot's too: both are in the same positioned box).
      rows = [...ol.children].map((li) => ({ top: (li as HTMLElement).offsetTop, height: (li as HTMLElement).offsetHeight }));
      schedule();
    };

    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    sizes.observe(ol);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
    };
  }, [ids, list, dot]);
  return index;
}

/**
 * The test's progress and its tasks, beside the page: the score, then each task top to
 * bottom and the result. A task shows its score once checked (else how many items have
 * an answer) and has a slice of the track on the left, filled green for the points right
 * and red for the rest once checked. A dot on the track follows the scroll through the
 * tasks (useRailDot). Below xl it's slim: the score, the track and the task numbers.
 */
function TaskRail({ scores, answers, right, total }: { scores: Score[]; answers: Answers; right: number; total: number }) {
  const { t } = useApp();
  const sectionIds = scores.map((s) => s.section.id).join(" ");
  const ids = useMemo(() => [...sectionIds.split(" "), "result"], [sectionIds]);
  const list = useRef<HTMLOListElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const index = useRailDot(ids, list, dot);
  const row = (i: number, track: React.ReactNode, label: React.ReactNode, name: string, status: React.ReactNode) => (
    <li key={ids[i]}>
      <a
        href={`#task-${ids[i]}`}
        aria-current={i === index ? "location" : undefined}
        title={name}
        className={`relative flex items-baseline gap-2 rounded-r-lg py-2 pr-1 pl-4 transition-colors xl:py-1.5 xl:pr-2 xl:pl-6 ${
          i === index ? "bg-surface" : "hover:bg-surface/60"
        }`}
      >
        <span className="absolute inset-y-px left-1 flex w-1.5 flex-col overflow-hidden rounded-[1px] bg-locked xl:left-2">
          {track}
        </span>
        <span className="shrink-0 font-serif text-[0.7rem] font-semibold xl:w-10 xl:text-base">{label}</span>
        <span className="hidden min-w-0 flex-1 truncate text-sm xl:inline">{name}</span>
        <span className="hidden shrink-0 text-xs xl:inline">{status}</span>
      </a>
    </li>
  );
  return (
    <nav aria-label={t("test.tasks")} className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto py-4 [scrollbar-width:none] xl:py-6">
      <div className="mb-3 pl-4 xl:pl-6">
        <p className="hidden text-xs font-semibold tracking-wide text-muted uppercase xl:block">{t("test.score")}</p>
        <p className="leading-tight font-semibold text-brand xl:text-2xl">
          {right}
          <span className="block text-[0.65rem] font-normal text-muted xl:inline xl:text-base"> / {total}</span>
        </p>
      </div>
      <div className="relative">
        {/* The reading position: one dot for the whole track, moved by useRailDot. */}
        <span
          ref={dot}
          data-reading-dot
          aria-hidden
          className="pointer-events-none absolute top-0 left-[1px] z-10 -mt-1.5 size-3 rounded-full border-2 border-bg bg-brand will-change-transform xl:left-[5px]"
        />
        <ol ref={list}>
          {scores.map(({ section, checked, right, total }, i) => {
            const answered = answeredCount(section, answers);
            return row(
              i,
              checked && (
                <>
                  <span className="bg-lichen" style={{ flexGrow: right }} />
                  <span className="bg-bad/40" style={{ flexGrow: total - right }} />
                </>
              ),
              section.label ?? section.id,
              section.name,
              checked ? (
                <span className={`font-semibold ${right === total ? "text-ok-dark" : ""}`}>
                  {right}/{total}
                </span>
              ) : section.kind === "write" ? (
                <span className="text-muted">
                  {t("test.wordsShort", { n: wordCount(String(answers[textKey(section)] ?? "")) })}
                </span>
              ) : (
                <span className="text-muted">
                  {answered ? t("test.answeredShort", { n: answered, total }) : t("test.points", { n: total })}
                </span>
              ),
            );
          })}
          {row(
            scores.length,
            null,
            <span className="text-muted">=</span>,
            t("test.result"),
            <span className="font-semibold text-brand">
              {right}/{total}
            </span>,
          )}
        </ol>
      </div>
    </nav>
  );
}

function Intro({ test, hintsUsed }: { test: ModelTest; hintsUsed: number }) {
  const { t } = useApp();
  // XII.A and XII.B are one task.
  const tasks = new Set(test.sections.map((s) => s.id.split(".")[0])).size;
  const points = test.sections.reduce((n, s) => n + sectionScore(s, {}).total, 0);
  return (
    <section className="card mt-6 p-5 sm:p-6">
      <h1 className="text-2xl sm:text-3xl">{test.title}</h1>
      <p className="mt-2 text-muted">{t("test.about", { level: test.level, tasks, points, minutes: test.minutes })}</p>
      <Legend hintsUsed={hintsUsed} />
      <p className="mt-4 text-xs text-muted">{t("test.ours")}</p>
    </section>
  );
}

/** What the marks on the page mean: a glossed word, a linked word, a hint, a rule. */
function Legend({ hintsUsed }: { hintsUsed: number }) {
  const { t } = useApp();
  const { mock } = useTest();
  return (
    <ul className="mt-4 space-y-2 text-sm">
      <li className="flex items-baseline gap-3">
        <span className="shrink-0 rounded-sm bg-gold/25 px-1 font-serif text-base underline decoration-gold decoration-dotted decoration-2 underline-offset-4">
          slovo
        </span>
        {t("test.legend.gloss")}
      </li>
      <li className="flex items-baseline gap-3">
        <span className="shrink-0 font-serif text-base underline decoration-muted decoration-dotted underline-offset-4">slovo</span>
        {t("test.legend.link")}
      </li>
      <li className="flex items-baseline gap-3">
        <span className="inline-flex shrink-0 items-center gap-1 font-bold text-accent">
          <EyeIcon size={16} /> {t("ex.hint")}
        </span>
        {t(mock ? "test.legend.hintMock" : "test.legend.hint")}
        {hintsUsed > 0 && <span className="text-muted"> {t("test.legend.hintsUsed", { n: hintsUsed })}</span>}
      </li>
      <li className="flex items-baseline gap-3">
        <span className="inline-flex shrink-0 items-center gap-1 font-bold text-brand">
          <BookIcon size={16} /> {t("test.rule")}
        </span>
        {t("test.legend.rule")}
      </li>
    </ul>
  );
}

// ------------------------------------------------------------------ sections

function SectionCard({
  section,
  checked,
  onCheck,
  onRetry,
}: {
  section: Section;
  checked: boolean;
  onCheck: () => void;
  onRetry: () => void;
}) {
  const { state, course, exam, strict } = useTest();
  const { locale, t } = useApp();
  const { right, total } = sectionScore(section, state.answers, strict);
  const answered = answeredCount(section, state.answers);
  const rules = sectionRules(section).filter((r) => course.cards[r]);
  const label = section.label ?? section.id;
  const practice = state.mode !== "exam";
  const writing = section.kind === "write";
  return (
    // data-jump: a task the floating arrow moves within (JumpArrow), all but writing.
    <section id={`task-${section.id}`} data-jump={writing ? undefined : section.id} className="mt-12 scroll-mt-32">
      <div className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
        <h2 className="font-serif text-2xl">Úloha {label}</h2>
        <span className="text-sm font-semibold text-muted">
          {checked ? `${right} / ${total}` : t("test.points", { n: total })}
        </span>
      </div>
      <p className="mt-3 font-serif text-lg leading-snug">{section.task}</p>
      <p className="mt-1 text-muted">{instruction(section.taskEn, locale)}</p>
      {section.kind === "compare" && <p className="mt-1 text-sm text-muted">{instruction(section.note, locale)}</p>}
      {!exam && rules.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {rules.map((r) => (
            <RuleChip key={r} cardRef={r} />
          ))}
        </div>
      )}
      <div data-task-body className="mt-5">
        <SectionBody section={section} checked={checked} />
      </div>
      {/* In an exam part the whole part is handed in at its end; checked, it shows its score. */}
      {(practice || checked) && (
        <div className="mt-5 flex flex-wrap items-center gap-4">
          {checked ? (
            <>
              <p className={`text-lg font-semibold ${right === total ? "text-ok-dark" : "text-text"}`}>
                {writing
                  ? t("test.selfMarked", { n: right, total })
                  : `${right === total ? t("test.allRight") + " " : ""}${t("test.right", { n: right, total })}`}
              </p>
              {practice && (
                <button type="button" onClick={onRetry} className="btn btn-ghost ml-auto">
                  {t("test.again")}
                </button>
              )}
            </>
          ) : (
            <>
              <p className="text-sm text-muted">
                {writing
                  ? t("test.wordsShort", { n: wordCount(String(state.answers[textKey(section)] ?? "")) })
                  : t("test.answered", { n: answered, total })}
              </p>
              <button type="button" onClick={onCheck} className="btn btn-ok ml-auto sm:min-w-40">
                {t(writing ? "test.writeDone" : "test.check", { n: label })}
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}

function SectionBody({ section, checked }: { section: Section; checked: boolean }) {
  switch (section.kind) {
    case "notices":
      return <NoticesBody section={section} checked={checked} />;
    case "questions":
      return <QuestionsBody section={section} checked={checked} />;
    case "form":
      return <FormBody section={section} checked={checked} />;
    case "story":
    case "gaps":
      return <GapsBody section={section} checked={checked} />;
    case "odd":
      return <OddBody section={section} checked={checked} />;
    case "compare":
      return <CompareBody section={section} checked={checked} />;
    case "pick":
      return <PickBody section={section} checked={checked} />;
    case "truth":
      return <TruthBody section={section} checked={checked} />;
    case "choice":
      return <ChoiceBody section={section} checked={checked} />;
    case "read":
      return <ReadBody section={section} checked={checked} />;
    case "listen-match":
      return <ListenMatchBody section={section} checked={checked} />;
    case "listen-gaps":
      return <ListenGapsBody section={section} checked={checked} />;
    case "listen-choice":
      return <ListenChoiceBody section={section} checked={checked} />;
    case "listen-truth":
      return <ListenTruthBody section={section} checked={checked} />;
    case "listen-questions":
      return <ListenQuestionsBody section={section} checked={checked} />;
    case "write":
      return <WriteBody section={section} checked={checked} />;
  }
}

type Of<K extends Section["kind"]> = Extract<Section, { kind: K }>;

// ---- Jumping between a task and its questions (narrow screens)

/** Where a jump puts its target: just under the test's sticky header. */
function jumpTo(el: Element | null) {
  if (!el) return;
  const header = firstOnScreen("[data-test-header]")?.getBoundingClientRect().bottom ?? 0;
  const top = el.getBoundingClientRect().top + window.scrollY - header - 12;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(0, top), behavior: still ? "instant" : "smooth" });
}

/**
 * A task's material (the notices, the text, the recording and its options), or, for a task
 * of items only, its heading: where the arrow goes up to.
 */
function taskTop(section: Element): Element {
  const first = section.querySelector("[data-task-body]")?.firstElementChild;
  return first && !first.querySelector("[data-unit]") && !first.matches("[data-unit]") ? first : section;
}

/**
 * Narrow screens: the margin left of the test, below the list of tasks and out to the
 * screen's edge, is one button for the scrolling between a task's material and its
 * questions, as a unit's rail is on the course path: a faint line down it and an arrow at
 * its foot, which points the way. Reading a reading or listening task's material, it goes
 * down, to the first question not answered yet (the first one once all are); among its
 * questions, up, back to the material. Elsewhere (a writing task, the result), and while
 * the accent keys are up, it's away. In the app it also works while the page still glides
 * (data-scroll-tap).
 *
 * Where the reader is: the task under the middle of the screen below the header, measured
 * as the page scrolls (once a frame at most); it renders only when its direction or task
 * changes. Its top, just under the list of tasks (which sticks once scrolled to), is set
 * as it's measured.
 */
/** The margin's button from just under the list of tasks (or the header) to the screen's foot. */
function placeStrip(el: HTMLElement | null) {
  if (!el) return;
  const header = firstOnScreen("[data-test-header]")?.getBoundingClientRect().bottom ?? 0;
  const list = firstOnScreen("aside nav")?.getBoundingClientRect().bottom ?? header;
  el.style.top = `${Math.max(header, list) + 8}px`;
}

function JumpArrow({ sections, answers, hidden }: { sections: Section[]; answers: Answers; hidden: boolean }) {
  const { t } = useApp();
  const [at, setAt] = useState<{ id: string; up: boolean } | null>(null);
  const strip = useRef<HTMLButtonElement>(null);
  // Measured afresh when the part (its tasks) changes, not on every render.
  const ids = sections.map((s) => s.id).join(" ");
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const header = firstOnScreen("[data-test-header]")?.getBoundingClientRect().bottom ?? 0;
      const line = header + (window.innerHeight - header) / 2;
      placeStrip(strip.current);
      const tasks = onScreen("section[id^='task-']");
      // A task runs from its top to the next one's, so the gap between two is the first's.
      const i = tasks.findLastIndex((el) => el.getBoundingClientRect().top <= line);
      const task = tasks[i];
      const id = task?.dataset.jump;
      const next = (id && { id, up: (task.querySelector("[data-unit]")?.getBoundingClientRect().top ?? Infinity) <= line }) || null;
      setAt((now) => (now?.id === next?.id && now?.up === next?.up ? now : next));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ids]);

  // Shown (again): placed before it paints.
  const shownNow = !!at && !hidden;
  useLayoutEffect(() => {
    if (shownNow) placeStrip(strip.current);
  }, [shownNow]);

  const section = at && sections.find((s) => s.id === at.id);
  if (!at || !section || hidden) return null;
  const go = () => {
    const el = byIdOnScreen(`task-${section.id}`);
    if (!el) return;
    if (at.up) return jumpTo(taskTop(el));
    const units = sectionUnits(section);
    const open = units.find((u) => {
      const a = answers[u.key] ?? answers[`${u.key}:0`];
      return a === undefined || a === "";
    });
    jumpTo(el.querySelector(`[data-unit="${open?.key ?? units[0]?.key}"]`));
  };
  const label = t(at.up ? "test.toTask" : "test.toOpen");
  // From the screen's edge to the gap before the test: the page's padding (1rem), the list's
  // column (2.75rem) and half the gap (0.375rem); line and arrow down the column's middle.
  return (
    <button
      ref={strip}
      type="button"
      onClick={go}
      aria-label={label}
      title={label}
      data-scroll-tap
      className="group fixed bottom-0 left-0 z-20 w-[4.125rem] rounded-r-2xl transition-colors active:bg-surface min-[52rem]:hidden"
    >
      <span aria-hidden className="absolute top-0 bottom-[calc(var(--safe-bottom,0px)+2.75rem)] left-[2.375rem] w-0.5 -translate-x-1/2 rounded-full bg-border" />
      <span
        aria-hidden
        className="absolute bottom-[calc(var(--safe-bottom,0px)+1.25rem)] left-[2.375rem] grid size-9 -translate-x-1/2 place-items-center rounded-full border border-border-strong bg-bg text-brand group-active:bg-surface-2"
      >
        <ChevronDownIcon size={20} className={`transition-transform duration-200 ${at.up ? "rotate-180" : ""}`} />
      </span>
    </button>
  );
}

/** Items numbered as the exam numbers them: examples aren't. */
function numbering<T>(items: T[], isExample: (item: T) => boolean): (number | null)[] {
  let n = 0;
  return items.map((item) => (isExample(item) ? null : ++n));
}

/**
 * One item: its number (or "Example"), its content, a hint button until checked, and
 * once checked a mark and, when it was missed, the answer and the rule.
 */
function Item({
  n,
  unit,
  hintKey,
  checked,
  verdict,
  solution,
  rule,
  onHint,
  children,
}: {
  n: number | null;
  /** The item's answer key, for the jump down to the first unanswered one (default: `hintKey`). */
  unit?: string;
  /** The hint's key, when the item has one. */
  hintKey?: string;
  /** What the hint does instead of showing something (each press): counted as used under `hintKey`. */
  onHint?: () => void;
  checked: boolean;
  verdict?: Verdict;
  solution?: string;
  rule?: Ref;
  children: React.ReactNode;
}) {
  const { state, toggleHint, markHint, exam } = useTest();
  const { t } = useApp();
  const example = n === null;
  const key = unit ?? hintKey;
  return (
    <li
      data-unit={example ? undefined : key}
      className={`flex gap-3 border-t border-border py-4 first:border-t-0 ${example ? "opacity-70" : ""}`}
    >
      <span className="w-6 shrink-0 pt-1 text-right text-sm font-semibold text-muted sm:w-8">{example ? "" : `${n}.`}</span>
      <div className="min-w-0 flex-1">
        {example && (
          <p className="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">Príklad · {t("test.example")}</p>
        )}
        {children}
        {checked && !example && verdict && verdict !== "right" && (
          <p className={`mt-2 text-sm font-semibold ${verdict === "wrong" ? "text-bad-dark" : "text-[var(--gold-dark)]"}`}>
            {t(verdict === "wrong" ? "test.answer" : "test.accents")}{" "}
            <span lang="sk" className="font-serif text-base">
              {solution}
            </span>
          </p>
        )}
        {checked && !example && rule && <RuleLink cardRef={rule} strong={verdict === "wrong"} />}
      </div>
      <div className="w-8 shrink-0 pt-0.5 text-right sm:w-20">
        {checked && !example && verdict ? (
          <span
            className={`inline-grid size-8 place-items-center rounded-full ${
              verdict === "wrong" ? "bg-bad-soft text-bad" : "bg-ok-soft text-ok"
            }`}
          >
            {verdict === "wrong" ? <CloseIcon size={18} /> : <CheckIcon size={18} />}
          </span>
        ) : (
          hintKey &&
          !checked &&
          !example &&
          !exam && (
            <HintButton
              on={!onHint && !!state.hints[hintKey]}
              onToggle={() => {
                if (!onHint) return toggleHint(hintKey);
                markHint(hintKey);
                onHint();
              }}
            />
          )
        )}
      </div>
    </li>
  );
}

function HintButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const { t } = useApp();
  const Icon = on ? EyeOffIcon : EyeIcon;
  return (
    <button
      type="button"
      aria-pressed={on}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onToggle}
      aria-label={t(on ? "ex.hintHide" : "ex.hint")}
      className="inline-flex flex-col items-center gap-0.5 rounded-lg px-1 py-1 text-[0.7rem] leading-tight font-bold text-accent hover:bg-surface-2 sm:px-1.5"
    >
      <Icon size={18} />
      {/* Phones show the eye alone: the page's key says what it is. */}
      <span className="hidden sm:inline">{t(on ? "ex.hintHide" : "ex.hint")}</span>
    </button>
  );
}

// ---- I. Notices: match each sentence to a notice

function NoticesBody({ section, checked }: { section: Of<"notices">; checked: boolean }) {
  const { state, setAnswer } = useTest();
  const nums = numbering(section.items, (i) => !!i.example);
  const letters = section.notices.map((n) => n.letter);
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        {section.notices.map((notice) => (
          <div key={notice.letter} className="relative rounded-xl border-[1.5px] border-border-strong bg-surface/50 p-4 pl-12">
            <span className="absolute top-3.5 left-3.5 grid size-6 place-items-center rounded-md bg-text text-sm font-bold text-bg">
              {notice.letter}
            </span>
            <p lang="sk" className="font-serif font-semibold">
              <SlovakText text={notice.title} />
            </p>
            {notice.lines?.map((line) => (
              <p key={line} lang="sk" className="font-serif text-sm">
                <SlovakText text={line} />
              </p>
            ))}
            {notice.table && (
              <table lang="sk" className="mt-1 w-full font-serif text-sm">
                <thead>
                  <tr>
                    {notice.table.head.map((h) => (
                      <th key={h} className="pr-2 text-left font-semibold">
                        <SlovakText text={h} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {notice.table.rows.map((row) => (
                    <tr key={row.join()}>
                      {row.map((cell, i) => (
                        <td key={i} className="pr-2">
                          <SlovakText text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </div>
      <ol className="mt-4">
        {section.items.map((item, i) => {
          const key = `${section.id}:${i}`;
          const chosen = item.example ? item.answer : state.answers[key];
          const verdict = chosen === item.answer ? "right" : "wrong";
          return (
            <Item key={key} n={nums[i]} hintKey={key} checked={checked} verdict={verdict} solution={item.answer}>
              <p lang="sk" className="font-serif text-lg">
                <SlovakText text={item.sk} />
              </p>
              {state.hints[key] && !checked && <p className="mt-1 text-sm text-muted">{item.en}</p>}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {letters.map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    disabled={checked || !!item.example}
                    onClick={() => setAnswer(key, letter)}
                    data-state={choiceState(letter === chosen, letter === item.answer, checked && !item.example)}
                    className="tile size-9 text-sm font-bold"
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </Item>
          );
        })}
      </ol>
    </>
  );
}

/** A choice tile's look: picked, and once checked right (the answer) or wrong (picked, not the answer). */
function choiceState(picked: boolean, answer: boolean, checked: boolean, ruledOut = false) {
  if (checked) return answer ? "correct" : picked ? "wrong" : undefined;
  if (picked) return "selected";
  return ruledOut ? "done" : undefined;
}

// ---- II. Questions about the underlined words

function QuestionsBody({ section, checked }: { section: Of<"questions">; checked: boolean }) {
  const nums = numbering(section.items, (i) => !!i.example);
  const width = Math.max(...section.items.map((i) => i.answers[0].length)) + 1;
  return (
    <ol>
      {section.items.map((item, i) => {
        const key = `${section.id}:${i}`;
        return (
          <GapItemView key={key} item={item} itemKey={key} n={nums[i]} checked={checked} width={width}>
            {(gap) => (
              <>
                <p lang="sk" className="font-serif text-lg text-muted">
                  <SlovakText text={item.sentence ?? ""} />
                </p>
                <p lang="sk" className="mt-1 font-serif text-lg leading-loose">
                  {gap} <SlovakText text={item.after} />
                </p>
              </>
            )}
          </GapItemView>
        );
      })}
    </ol>
  );
}

/** An item with one typed gap: `children` lays out the item around the gap. */
function GapItemView({
  item,
  itemKey,
  n,
  checked,
  width,
  children,
}: {
  item: GapItem;
  itemKey: string;
  n: number | null;
  checked: boolean;
  width: number;
  children: (gap: React.ReactNode) => React.ReactNode;
}) {
  const { state, strict } = useTest();
  const verdict = gradeGap(state.answers[itemKey], item, strict);
  return (
    <Item n={n} hintKey={itemKey} checked={checked} verdict={verdict} solution={item.answers[0]} rule={item.rule}>
      {children(
        item.example ? (
          <Solved text={item.answers[0]} />
        ) : (
          <GapInput itemKey={itemKey} gap={item} width={width} checked={checked} verdict={verdict} hint={!!state.hints[itemKey]} />
        ),
      )}
    </Item>
  );
}

/** An example's answer, filled in. */
function Solved({ text }: { text: string }) {
  return (
    <span className="rounded-md border-b-2 border-border-strong px-2 py-0.5 font-mono text-lg whitespace-nowrap text-brand">
      {text}
    </span>
  );
}

/**
 * A gap to type in, in monospace so the hint's word blocks (`Ghost`, as the writing
 * exercises show them) line up with the letters; coloured once checked. Enter moves on
 * to the next gap.
 */
function GapInput({
  itemKey,
  gap,
  width,
  checked,
  verdict,
  hint,
  block = false,
  label,
}: {
  itemKey: string;
  gap: Gap;
  /** In letters; a `block` gap takes the line instead. */
  width?: number;
  checked: boolean;
  verdict: Verdict;
  hint: boolean;
  block?: boolean;
  label?: string;
}) {
  const { state, setAnswer, onGapFocus } = useTest();
  const text = String(state.answers[itemKey] ?? "");
  const tone = checked
    ? verdict === "wrong"
      ? "border-bad bg-bad-soft text-bad-dark"
      : "border-ok bg-ok-soft text-ok-dark"
    : "border-border-strong bg-bg focus-within:border-accent";
  return (
    <span
      className={`relative rounded-md border-b-2 font-mono text-lg align-baseline ${block ? "flex w-full" : "inline-flex max-w-full"} ${tone}`}
      style={block ? undefined : { width: `calc(${width}ch + 1rem)` }}
    >
      {hint && !checked && (
        <Ghost target={gap.answers[0]} typed={text} className="inset-0 overflow-hidden px-2 py-0.5 whitespace-pre" />
      )}
      <input
        data-gap
        value={text}
        aria-label={label}
        disabled={checked}
        onChange={(e) => setAnswer(itemKey, e.target.value.trimStart())}
        onFocus={(e) => onGapFocus({ key: itemKey, input: e.currentTarget })}
        onBlur={() => onGapFocus(null)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          const gaps = onScreen<HTMLInputElement>("input[data-gap]:not(:disabled)");
          gaps[gaps.indexOf(e.currentTarget) + 1]?.focus();
        }}
        lang="sk"
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        className="relative w-full min-w-0 bg-transparent px-2 py-0.5 outline-none"
      />
    </span>
  );
}

// ---- III. A text, and a form filled in from it

function FormBody({ section, checked }: { section: Of<"form">; checked: boolean }) {
  const { state, strict } = useTest();
  const nums = numbering(section.fields, (f) => !!f.given);
  // Sentences to point at: a field's whose hint is on, or that was missed.
  const marks = section.fields.flatMap((f, i) => {
    const key = `${section.id}:${i}`;
    const missed = checked && !f.given && gradeGap(state.answers[key], f, strict) === "wrong";
    return (state.hints[key] && !checked) || missed ? [{ sentence: f.sentence, n: nums[i] }] : [];
  });
  return (
    <>
      <MarkedText sentences={section.text} marks={marks} />
      <div className="mt-5 rounded-xl border-[1.5px] border-border-strong p-4 sm:p-5">
        <p className="text-center font-serif text-lg font-semibold tracking-wide">OSOBNÝ DOTAZNÍK</p>
        <ol className="mt-2">
          {section.fields.map((field, i) => {
            const key = `${section.id}:${i}`;
            const verdict = gradeGap(state.answers[key], field, strict);
            return (
              <Item
                key={key}
                n={nums[i]}
                hintKey={key}
                checked={checked}
                verdict={verdict}
                solution={field.answers[0]}
                rule={field.rule}
              >
                <label className="block">
                  <span lang="sk" className="mb-1 block font-serif">
                    <SlovakText text={field.label} />
                  </span>
                  {field.given ? (
                    <Solved text={field.answers[0]} />
                  ) : (
                    <GapInput
                      itemKey={key}
                      gap={field}
                      checked={checked}
                      verdict={verdict}
                      hint={!!state.hints[key]}
                      block
                    />
                  )}
                </label>
              </Item>
            );
          })}
        </ol>
      </div>
    </>
  );
}

/** A text, a sentence after another, the sentences to point at shaded with the numbers that point there. */
function MarkedText({
  sentences,
  marks,
  header,
  speakers,
  flash = [],
  signature = false,
}: {
  sentences: string[];
  marks: { sentence: number; n: number | null }[];
  /** Sentences lit up for a moment (a hint showing where the answer is). */
  flash?: number[];
  header?: [string, string][];
  /** A dialogue: who says each sentence (null: the narrator's); a new speaker starts a line. */
  speakers?: (string | null)[];
  /** The last sentence signs it off, on a line of its own. */
  signature?: boolean;
}) {
  const body = signature ? sentences.slice(0, -1) : sentences;
  const sentence = (text: string, i: number) => {
    const here = marks.filter((m) => m.sentence === i);
    return (
      <Fragment key={i}>
        <span
          data-sentence={i}
          className={`rounded-sm box-decoration-clone transition-colors duration-500 ${
            flash.includes(i) ? "bg-gold/50" : here.length ? "bg-gold/20" : ""
          }`}
        >
          <SlovakText text={text} />
          {here.length > 0 && (
            <sup className="ml-0.5 font-sans text-xs font-bold text-[var(--gold-dark)]">{here.map((m) => m.n).join(", ")}</sup>
          )}
        </span>{" "}
      </Fragment>
    );
  };
  return (
    <div lang="sk" className="rounded-xl bg-surface p-4 font-serif text-lg leading-relaxed sm:p-5">
      {header && (
        <dl className="mb-3 grid grid-cols-[auto_1fr] gap-x-3 border-b border-border-strong pb-3 font-sans text-sm">
          {header.map(([k, v]) => (
            <Fragment key={k}>
              <dt className="text-muted">{k}:</dt>
              <dd>{v}</dd>
            </Fragment>
          ))}
        </dl>
      )}
      {speakers ? (
        // A turn per change of speaker, the name before it.
        body
          .map((text, i) => ({ text, i }))
          .reduce<{ who: string | null; lines: { text: string; i: number }[] }[]>((turns, line) => {
            const who = speakers[line.i] ?? null;
            const last = turns[turns.length - 1];
            if (last && last.who === who) last.lines.push(line);
            else turns.push({ who, lines: [line] });
            return turns;
          }, [])
          .map((turn) => (
            <p key={turn.lines[0].i} className="mt-1 first:mt-0">
              {turn.who && <span className="mr-2 font-sans text-sm font-semibold text-muted">{turn.who}:</span>}
              {turn.lines.map((l) => sentence(l.text, l.i))}
            </p>
          ))
      ) : (
        <p>{body.map(sentence)}</p>
      )}
      {signature && <p className="mt-2">{sentence(sentences[sentences.length - 1], sentences.length - 1)}</p>}
    </div>
  );
}

// ---- IV, IX, XI. Sentences with a gap

function GapsBody({ section, checked }: { section: Of<"story"> | Of<"gaps">; checked: boolean }) {
  const nums = numbering(section.items, (i) => !!i.example);
  const width = Math.max(...section.items.map((i) => i.answers[0].length)) + 1;
  // A story names the verb after its gap, as the exam does; other gaps the word to change before it.
  const story = section.kind === "story";
  return (
    <ol>
      {section.items.map((item, i) => {
        const key = `${section.id}:${i}`;
        const base = item.base && <span className="font-sans text-base text-muted">({item.base})</span>;
        return (
          <GapItemView key={key} item={item} itemKey={key} n={nums[i]} checked={checked} width={width}>
            {(gap) => (
              <p lang="sk" className="font-serif text-lg leading-loose">
                {item.who && <span className="mr-2 font-sans text-sm font-semibold text-muted">{item.who}:</span>}
                {item.before && <SlovakText text={item.before} />}{" "}
                {item.cue && <span className="font-sans text-base text-muted">({item.cue}) </span>}
                {!story && base}
                {!story && base && " "}
                {gap}
                {story && base && " "}
                {story && base}
                {/^[.,!?]/.test(item.after) ? "" : " "}
                <SlovakText text={item.after} />
              </p>
            )}
          </GapItemView>
        );
      })}
    </ol>
  );
}

// ---- V. The odd one out

function OddBody({ section, checked }: { section: Of<"odd">; checked: boolean }) {
  const nums = numbering(section.items, (i) => !!i.example);
  return (
    <ol>
      {section.items.map((item, i) => (
        <ChoiceItemView key={i} sectionId={section.id} item={item} index={i} n={nums[i]} checked={checked} odd>
          <p lang="sk" className="font-serif text-lg font-semibold">
            <SlovakText text={item.group} />
          </p>
        </ChoiceItemView>
      ))}
    </ol>
  );
}

/**
 * Pick one option. The hint rules out a wrong option, or gives the item's nudge. `odd`:
 * the option picked is the one that doesn't belong, struck through.
 */
function ChoiceItemView({
  sectionId,
  item,
  index,
  n,
  checked,
  odd = false,
  labels = "ABCD",
  onHint,
  children,
}: {
  sectionId: string;
  item: ChoiceItem;
  index: number;
  n: number | null;
  checked: boolean;
  odd?: boolean;
  labels?: string;
  /** What the hint does (a text's sentence flashed), besides showing the nudge. */
  onHint?: () => void;
  children?: React.ReactNode;
}) {
  const { state, setAnswer, mock } = useTest();
  const key = `${sectionId}:${index}`;
  const chosen = item.example ? item.answer : state.answers[key];
  const hint = !!state.hints[key] && !checked;
  // The one-page test's hint without a nudge rules out an option (the first wrong one not
  // picked); a mock's never does, so it has a nudge or an `onHint`, or no hint at all.
  const ruleOut = !mock && !item.nudge && !onHint;
  const ruledOut = ruleOut ? item.options.findIndex((_, i) => i !== item.answer && i !== chosen) : -1;
  const graded = checked && !item.example;
  return (
    <Item
      n={n}
      unit={key}
      hintKey={ruleOut || item.nudge || onHint ? key : undefined}
      onHint={onHint}
      checked={checked}
      verdict={chosen === item.answer ? "right" : "wrong"}
      solution={item.options[item.answer]}
      rule={item.rule}
    >
      {children}
      {hint && item.nudge && <p className="mt-1 text-sm text-muted">{item.nudge}</p>}
      {/* Short options side by side; sentences one under another. */}
      <div
        className={`mt-2 grid gap-2 ${
          odd ? "grid-cols-2 sm:grid-cols-4" : item.options.every((o) => o.length <= 16) ? "sm:grid-cols-3" : ""
        }`}
      >
        {item.options.map((option, i) => (
          <button
            key={option}
            type="button"
            disabled={checked || !!item.example || (hint && i === ruledOut)}
            onClick={() => setAnswer(key, i)}
            data-state={choiceState(i === chosen, i === item.answer, graded, hint && i === ruledOut)}
            className="tile flex items-center gap-3 px-3 py-2 text-left"
          >
            <span className="text-sm font-bold opacity-60">{odd ? `${labels[i].toLowerCase()})` : labels[i]}</span>
            <span lang="sk" className={`font-serif text-lg ${odd && i === chosen ? "line-through decoration-2" : ""}`}>
              {option}
            </span>
          </button>
        ))}
      </div>
    </Item>
  );
}

// ---- VI. Plain, comparative, superlative

function CompareBody({ section, checked }: { section: Of<"compare">; checked: boolean }) {
  const { state, strict } = useTest();
  const nums = numbering(section.items, (i) => !!i.example);
  const width = Math.max(...section.items.flatMap((i) => i.things.map((t) => t.answers[0].length))) + 1;
  return (
    <ol>
      {section.items.map((item, i) => {
        const key = `${section.id}:${i}`;
        const verdicts = item.things.map((t, j) => gradeGap(state.answers[`${key}:${j}`], t, strict));
        const verdict = verdicts.includes("wrong") ? "wrong" : verdicts.includes("accents") ? "accents" : "right";
        return (
          <Item
            key={key}
            n={nums[i]}
            hintKey={key}
            checked={checked}
            verdict={verdict}
            solution={item.things.map((t) => t.answers[0]).join(" · ")}
            rule={item.rules[0]}
          >
            <p lang="sk" className="font-serif text-lg font-semibold tracking-wide uppercase">
              <SlovakText text={item.adjective} />
            </p>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {item.things.map((thing, j) => (
                <div key={thing.label}>
                  <p lang="sk" className="font-serif">
                    <SlovakText text={thing.label} />, <span className="text-muted">{thing.value}</span>
                  </p>
                  {item.example ? (
                    <Solved text={thing.answers[0]} />
                  ) : (
                    <GapInput
                      itemKey={`${key}:${j}`}
                      gap={thing}
                      width={width}
                      checked={checked}
                      verdict={verdicts[j]}
                      hint={!!state.hints[key]}
                    />
                  )}
                </div>
              ))}
            </div>
            {checked && !item.example && item.rules.slice(1).map((r) => <RuleLink key={r} cardRef={r} strong={verdict === "wrong"} />)}
          </Item>
        );
      })}
    </ol>
  );
}

// ---- VII. One word of two

function PickBody({ section, checked }: { section: Of<"pick">; checked: boolean }) {
  const { state, setAnswer } = useTest();
  const nums = numbering(section.items, (i) => !!i.example);
  return (
    <ol>
      {section.items.map((item, i) => {
        const key = `${section.id}:${i}`;
        const chosen = item.example ? item.answer : state.answers[key];
        const graded = checked && !item.example;
        return (
          <Item
            key={key}
            n={nums[i]}
            hintKey={key}
            checked={checked}
            verdict={chosen === item.answer ? "right" : "wrong"}
            solution={item.options[item.answer]}
            rule={item.rule}
          >
            <p lang="sk" className="font-serif text-lg leading-loose">
              {item.before && (
                <>
                  <SlovakText text={item.before} />{" "}
                </>
              )}
              <span className="inline-flex items-center gap-1 align-baseline">
                {item.options.map((option, j) => (
                  <Fragment key={option}>
                    {j > 0 && <span className="text-muted">/</span>}
                    <button
                      type="button"
                      disabled={checked || !!item.example}
                      onClick={() => setAnswer(key, j)}
                      data-state={choiceState(j === chosen, j === item.answer, graded)}
                      className="tile px-2.5 py-0.5"
                    >
                      {option}
                    </button>
                  </Fragment>
                ))}
              </span>
              {/^[.,!?]/.test(item.after) ? "" : " "}
              <SlovakText text={item.after} />
            </p>
            {state.hints[key] && !checked && item.nudge && <p className="mt-1 text-sm text-muted">{item.nudge}</p>}
          </Item>
        );
      })}
    </ol>
  );
}

// ---- VIII. Right, wrong, or not in the text

const TRUTH = ["Správne", "Nesprávne", "V texte nie je"];

function TruthBody({ section, checked }: { section: Of<"truth">; checked: boolean }) {
  const { state, setAnswer } = useTest();
  const marks = section.items.flatMap((item, i) => {
    const key = `${section.id}:${i}`;
    const missed = checked && state.answers[key] !== item.answer;
    return (state.hints[key] && !checked) || missed ? [{ sentence: item.sentence, n: i + 1 }] : [];
  });
  return (
    <>
      <MarkedText sentences={section.text} marks={marks} header={section.header} signature />
      <ol className="mt-4">
        {section.items.map((item, i) => {
          const key = `${section.id}:${i}`;
          const chosen = state.answers[key];
          return (
            <Item
              key={key}
              n={i + 1}
              hintKey={key}
              checked={checked}
              verdict={chosen === item.answer ? "right" : "wrong"}
              solution={`${"ABC"[item.answer]} ${TRUTH[item.answer]}`}
            >
              <p lang="sk" className="font-serif text-lg">
                <SlovakText text={item.sk} />
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {TRUTH.map((label, j) => (
                  <button
                    key={label}
                    type="button"
                    disabled={checked}
                    onClick={() => setAnswer(key, j)}
                    data-state={choiceState(j === chosen, j === item.answer, checked)}
                    className="tile px-3 py-1.5 text-sm"
                  >
                    <span className="mr-1.5 font-bold opacity-60">{"ABC"[j]}</span>
                    <span lang="sk">{label}</span>
                  </button>
                ))}
              </div>
            </Item>
          );
        })}
      </ol>
    </>
  );
}

// ---- X, XII. Pick the reply, the place, the meaning

function ChoiceBody({ section, checked }: { section: Of<"choice">; checked: boolean }) {
  const nums = numbering(section.items, (i) => !!i.example);
  return (
    <ol>
      {section.items.map((item, i) => (
        <ChoiceItemView key={i} sectionId={section.id} item={item} index={i} n={nums[i]} checked={checked}>
          {item.stem && (
            <p lang="sk" className="font-serif text-lg">
              <span className="mr-2 text-muted">—</span>
              <SlovakText text={item.stem} />
            </p>
          )}
          {item.sign && (
            <div
              lang="sk"
              className="inline-block rounded-md border-[3px] border-text bg-bg px-5 py-2 text-center font-sans text-lg leading-snug font-extrabold tracking-wide"
            >
              {item.sign.map((line) => (
                <p key={line}>
                  <SlovakText text={line} />
                </p>
              ))}
            </div>
          )}
          {item.symbol && (
            <span role="img" aria-label="symbol" className="grid size-16 place-items-center rounded-2xl bg-surface text-4xl">
              {item.symbol}
            </span>
          )}
        </ChoiceItemView>
      ))}
    </ol>
  );
}

// ---- A text and questions on it (an e-mail, a dialogue)

/** How long a hint lights up the sentence that answers, once it's in view. */
const FLASH_MS = 1200;

function ReadBody({ section, checked }: { section: Of<"read">; checked: boolean }) {
  const { state } = useTest();
  const nums = numbering(section.items, (i) => !!i.example);
  // Checked: the sentences that answer the questions missed, marked with their numbers.
  const marks = section.items.flatMap((item, i) =>
    checked && !item.example && state.answers[`${section.id}:${i}`] !== item.answer ? [{ sentence: item.sentence, n: nums[i] }] : [],
  );
  // A hint brings the answering sentence into view and lights it up for a moment.
  const text = useRef<HTMLDivElement>(null);
  const [flash, setFlash] = useState<number[]>([]);
  useEffect(() => {
    if (!flash.length) return;
    const timer = setTimeout(() => setFlash([]), FLASH_MS);
    return () => clearTimeout(timer);
  }, [flash]);
  const show = (sentence: number) => {
    const el = text.current?.querySelector<HTMLElement>(`[data-sentence="${sentence}"]`);
    if (!el) return;
    const head = firstOnScreen("[data-test-header]")?.offsetHeight ?? 0;
    const box = el.getBoundingClientRect();
    const inView = box.top >= head && box.bottom <= window.innerHeight;
    if (inView) return setFlash([sentence]);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
    // Lit once the scroll has brought it in.
    setTimeout(() => setFlash([sentence]), still ? 0 : 450);
  };
  return (
    <>
      <div ref={text}>
        <MarkedText
          sentences={section.text}
          marks={marks}
          flash={flash}
          header={section.header}
          speakers={section.speakers}
          signature={!!section.header}
        />
      </div>
      <ol className="mt-4">
        {section.items.map((item, i) => (
          <ChoiceItemView
            key={i}
            sectionId={section.id}
            item={item}
            index={i}
            n={nums[i]}
            checked={checked}
            onHint={() => show(item.sentence)}
          >
            {item.stem && (
              <p lang="sk" className="font-serif text-lg">
                <SlovakText text={item.stem} />
              </p>
            )}
          </ChoiceItemView>
        ))}
      </ol>
    </>
  );
}

// ---- Listening

/** The pause between a recording's lines, and the times an exam lets it play. */
const LINE_GAP_MS = 450;
const EXAM_PLAYS = 2;

/** Sent when a recording starts, so any other one playing stops. */
const RECORDING_EVENT = "slovko:recording";

const clipOf = (line: Line): Clip =>
  line.voice === "second" || line.voice === "third" ? { text: line.sk, voice: line.voice } : line.sk;

/**
 * A recording to play: its lines one after another, in their voices. In an exam part it
 * plays twice at most; its text shows once the task is checked, the lines that settle the
 * missed statements marked (`marks`).
 */
function RecordingPlayer({
  recording,
  playKey,
  checked,
  marks = [],
}: {
  recording: Recording;
  playKey: string;
  checked: boolean;
  marks?: { line: number; n: number | null }[];
}) {
  const { exam, state, played } = useTest();
  const { t } = useApp();
  const plays = state.plays?.[playKey] ?? 0;
  const left = exam ? Math.max(0, EXAM_PLAYS - plays) : Infinity;
  // The line playing, as in a reading text's "Listen".
  const [line, setLine] = useState<number | null>(null);
  const playing = useSlovakPlaying();
  const started = useRef(false);
  useEffect(() => {
    if (line === null) return;
    started.current = false;
    void playSlovak(clipOf(recording[line]));
  }, [line, recording]);
  useEffect(() => {
    if (line === null) return;
    if (playing) {
      started.current = true;
      return;
    }
    if (!started.current) return;
    const next = line + 1 < recording.length ? line + 1 : null;
    const timer = setTimeout(() => setLine(next), next === null ? 0 : LINE_GAP_MS);
    return () => clearTimeout(timer);
  }, [playing, line, recording.length]);
  // Another recording starting stops this one.
  useEffect(() => {
    const other = (e: Event) => (e as CustomEvent<string>).detail !== playKey && setLine(null);
    window.addEventListener(RECORDING_EVENT, other);
    return () => window.removeEventListener(RECORDING_EVENT, other);
  }, [playKey]);

  const toggle = () => {
    if (line !== null) {
      stopSlovak();
      setLine(null);
      return;
    }
    if (left <= 0) return;
    window.dispatchEvent(new CustomEvent(RECORDING_EVENT, { detail: playKey }));
    played(playKey);
    setLine(0);
  };
  return (
    <div className="rounded-xl bg-surface p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          disabled={line === null && left <= 0}
          aria-pressed={line !== null}
          className="btn btn-ok min-w-28"
        >
          {t(line !== null ? "test.listen.stop" : plays ? "test.listen.again" : "test.listen.play")}
        </button>
        <span className="text-sm text-muted">
          {exam
            ? t("test.listen.left", { n: left })
            : plays
              ? t("test.listen.played", { n: plays })
              : t("test.listen.twice")}
        </span>
      </div>
      {checked && (
        <div lang="sk" className="mt-3 space-y-1 border-t border-border pt-3 font-serif text-lg leading-relaxed">
          {recording.map((l, i) => {
            const here = marks.filter((m) => m.line === i);
            return (
              <p key={i} className={line === i ? "text-brand" : ""}>
                {l.who && <span className="mr-2 font-sans text-sm font-semibold text-muted">{l.who}:</span>}
                <span className={here.length ? "rounded-sm bg-gold/20 box-decoration-clone" : ""}>
                  <SlovakText text={l.sk} />
                </span>
                {here.length > 0 && (
                  <sup className="ml-0.5 font-sans text-xs font-bold text-[var(--gold-dark)]">{here.map((m) => m.n).join(", ")}</sup>
                )}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Recordings, each matched to a label. */
function ListenMatchBody({ section, checked }: { section: Of<"listen-match">; checked: boolean }) {
  const { state, setAnswer } = useTest();
  const nums = numbering(section.items, (i) => !!i.example);
  const letters = section.options.map((o) => o.letter);
  const option = (letter: string) => section.options.find((o) => o.letter === letter)?.text ?? "";
  return (
    <>
      <ul lang="sk" className="grid gap-x-6 gap-y-1.5 rounded-xl border-[1.5px] border-border-strong p-4 font-serif sm:grid-cols-2">
        {section.options.map((o) => (
          <li key={o.letter} className="flex gap-2">
            <span className="w-5 shrink-0 font-sans font-bold">{o.letter}</span>
            <span>
              <SlovakText text={o.text} />
            </span>
          </li>
        ))}
      </ul>
      <ol className="mt-4">
        {section.items.map((item, i) => {
          const key = `${section.id}:${i}`;
          const chosen = item.example ? item.answer : state.answers[key];
          return (
            <Item
              key={key}
              unit={key}
              n={nums[i]}
              checked={checked}
              verdict={chosen === item.answer ? "right" : "wrong"}
              solution={`${item.answer} · ${option(item.answer)}`}
            >
              <RecordingPlayer recording={item.recording} playKey={key} checked={checked || !!item.example} />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {letters.map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    disabled={checked || !!item.example}
                    onClick={() => setAnswer(key, letter)}
                    data-state={choiceState(letter === chosen, letter === item.answer, checked && !item.example)}
                    className="tile size-9 text-sm font-bold"
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </Item>
          );
        })}
      </ol>
    </>
  );
}

/** Recordings, and questions on each answered with a typed word or number. */
function ListenGapsBody({ section, checked }: { section: Of<"listen-gaps">; checked: boolean }) {
  const items = clipItems(section);
  const nums = numbering(items, (i) => !!i.example);
  const width = Math.max(...items.map((i) => i.answers[0].length)) + 1;
  // Where each clip's questions start in the section's list (their keys).
  const firsts = section.clips.map((_, c) => section.clips.slice(0, c).reduce((n, x) => n + x.items.length, 0));
  return (
    <div className="space-y-8">
      {section.clips.map((clip, c) => {
        const first = firsts[c];
        return (
          <div key={clip.letter}>
            <p lang="sk" className="mb-2 font-serif text-lg font-semibold">
              Nahrávka {clip.letter}
            </p>
            <RecordingPlayer recording={clip.recording} playKey={`${section.id}:clip-${clip.letter}`} checked={checked} />
            <ol className="mt-2">
              {clip.items.map((item, j) => {
                const i = first + j;
                const key = `${section.id}:${i}`;
                return (
                  <GapItemView key={key} item={item} itemKey={key} n={nums[i]} checked={checked} width={width}>
                    {(gap) => (
                      <>
                        {item.sentence && (
                          <p lang="sk" className="font-serif text-lg">
                            <SlovakText text={item.sentence} />
                          </p>
                        )}
                        <p lang="sk" className="mt-1 font-serif text-lg leading-loose">
                          {item.before && (
                            <>
                              <SlovakText text={item.before} />{" "}
                            </>
                          )}
                          {gap}
                          {/^[.,!?]/.test(item.after) ? "" : " "}
                          <SlovakText text={item.after} />
                        </p>
                      </>
                    )}
                  </GapItemView>
                );
              })}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

/** Short recordings, each with the line that fits after it. */
function ListenChoiceBody({ section, checked }: { section: Of<"listen-choice">; checked: boolean }) {
  const nums = numbering(section.items, (i) => !!i.example);
  return (
    <ol>
      {section.items.map((item, i) => (
        <ChoiceItemView key={i} sectionId={section.id} item={item} index={i} n={nums[i]} checked={checked} labels="ABC">
          <RecordingPlayer recording={item.recording} playKey={`${section.id}:${i}`} checked={checked || !!item.example} />
          {item.stem && (
            <p lang="sk" className="mt-2 font-serif text-lg">
              <SlovakText text={item.stem} />
            </p>
          )}
        </ChoiceItemView>
      ))}
    </ol>
  );
}

const HEARD = ["Správne", "Nesprávne"];

/** One recording, and statements on it, true or false. */
function ListenTruthBody({ section, checked }: { section: Of<"listen-truth">; checked: boolean }) {
  const { state, setAnswer } = useTest();
  const nums = numbering(section.items, (i) => !!i.example);
  // Once checked, the lines that settle the statements missed.
  const marks = section.items.flatMap((item, i) =>
    checked && !item.example && state.answers[`${section.id}:${i}`] !== item.answer ? [{ line: item.line, n: nums[i] }] : [],
  );
  return (
    <>
      <RecordingPlayer recording={section.recording} playKey={`${section.id}:play`} checked={checked} marks={marks} />
      <ol className="mt-4">
        {section.items.map((item, i) => {
          const key = `${section.id}:${i}`;
          const chosen = item.example ? item.answer : state.answers[key];
          return (
            <Item
              key={key}
              unit={key}
              n={nums[i]}
              checked={checked}
              verdict={chosen === item.answer ? "right" : "wrong"}
              solution={`${"AB"[item.answer]} ${HEARD[item.answer]}`}
            >
              <p lang="sk" className="font-serif text-lg">
                <SlovakText text={item.sk} />
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {HEARD.map((label, j) => (
                  <button
                    key={label}
                    type="button"
                    disabled={checked || !!item.example}
                    onClick={() => setAnswer(key, j)}
                    data-state={choiceState(j === chosen, j === item.answer, checked && !item.example)}
                    className="tile px-3 py-1.5 text-sm"
                  >
                    <span className="mr-1.5 font-bold opacity-60">{"AB"[j]}</span>
                    <span lang="sk">{label}</span>
                  </button>
                ))}
              </div>
            </Item>
          );
        })}
      </ol>
    </>
  );
}

/** One longer recording, and questions on it with one answer each. */
function ListenQuestionsBody({ section, checked }: { section: Of<"listen-questions">; checked: boolean }) {
  const { state } = useTest();
  const nums = numbering(section.items, (i) => !!i.example);
  // Once checked, the lines that answer the questions missed.
  const marks = section.items.flatMap((item, i) =>
    checked && !item.example && item.line !== undefined && state.answers[`${section.id}:${i}`] !== item.answer
      ? [{ line: item.line, n: nums[i] }]
      : [],
  );
  return (
    <>
      <RecordingPlayer recording={section.recording} playKey={`${section.id}:play`} checked={checked} marks={marks} />
      <ol className="mt-4">
        {section.items.map((item, i) => (
          <ChoiceItemView key={i} sectionId={section.id} item={item} index={i} n={nums[i]} checked={checked}>
            {item.stem && (
              <p lang="sk" className="font-serif text-lg">
                <SlovakText text={item.stem} />
              </p>
            )}
          </ChoiceItemView>
        ))}
      </ol>
    </>
  );
}

// ---- Writing

/**
 * Write a text: a picture to describe, or an e-mail to answer, the points to take up, a
 * box with a word counter. Checked (done, or handed in), the learner marks it against the
 * criteria, a model answer beside; in practice the criteria show from the start.
 */
function WriteBody({ section, checked }: { section: Of<"write">; checked: boolean }) {
  const { state, setAnswer, onGapFocus, course, exam } = useTest();
  const { t, locale } = useApp();
  const key = textKey(section);
  const saved = state.answers[key];
  const text = saved === undefined ? (section.start ? `${section.start} ` : "") : String(saved);
  const words = wordCount(text);
  // At least `min` words, and at most `max` when the task sets one.
  const [min, max] = section.words;
  const fits = words >= min && (max === undefined || words <= max);
  const picture = section.picture ? course.pictures[section.picture] : undefined;
  return (
    <>
      {picture && (
        // eslint-disable-next-line @next/next/no-img-element -- a course picture, as lessons show them
        <img
          src={picture.src}
          width={picture.width}
          height={picture.height}
          alt=""
          className="illustration mx-auto max-h-80 w-auto rounded-xl"
        />
      )}
      {section.mail && <MarkedText sentences={section.mail.text} marks={[]} header={section.mail.header} signature />}
      <ol lang="sk" className="mt-4 list-decimal space-y-1 pl-6 font-serif text-lg">
        {section.prompts.map((p) => (
          <li key={p}>
            <SlovakText text={p} />
          </li>
        ))}
      </ol>
      <textarea
        value={text}
        disabled={checked}
        rows={7}
        lang="sk"
        spellCheck={false}
        autoCapitalize="sentences"
        aria-label={t("test.write.label")}
        onChange={(e) => setAnswer(key, e.target.value)}
        onFocus={(e) => onGapFocus({ key, input: e.currentTarget })}
        onBlur={() => onGapFocus(null)}
        className="mt-4 w-full rounded-xl border-2 border-border-strong bg-bg p-3 font-serif text-lg leading-relaxed outline-none focus:border-accent disabled:opacity-80"
      />
      <p className={`mt-1 text-sm font-semibold ${fits ? "text-ok-dark" : words > 0 ? "text-[var(--gold-dark)]" : "text-muted"}`}>
        {max === undefined ? t("test.write.countMin", { n: words, min }) : t("test.write.count", { n: words, min, max })}
      </p>
      {(checked || !exam) && (
        <div className="mt-5 rounded-xl border-[1.5px] border-border-strong p-4 sm:p-5">
          <p className="font-semibold">{t(checked ? "test.write.mark" : "test.write.criteria")}</p>
          <ul className="mt-2 space-y-1.5">
            {section.criteria.map((c, i) => {
              const tick = criterionKey(section, i);
              return (
                <li key={c.en}>
                  <label className={`flex items-start gap-3 ${checked ? "cursor-pointer" : ""}`}>
                    <input
                      type="checkbox"
                      disabled={!checked}
                      checked={!!state.answers[tick]}
                      onChange={(e) => setAnswer(tick, e.target.checked ? 1 : "")}
                      className="mt-1 size-4 shrink-0 accent-[var(--brand)]"
                    />
                    <span className="min-w-0 flex-1">{instruction(c.en, locale)}</span>
                    <span className="shrink-0 text-sm text-muted">{t("test.points", { n: c.points })}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {checked && (
        <div className="mt-4">
          <p className="mb-2 font-semibold">{t("test.write.model")}</p>
          <div lang="sk" className="rounded-xl bg-surface p-4 font-serif text-lg leading-relaxed sm:p-5">
            {section.model.map((m, i) => (
              <Fragment key={i}>
                <SlovakText text={m} />{" "}
              </Fragment>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ------------------------------------------------------------------ the end

function Summary({
  test,
  scores,
  right,
  total,
  hintsUsed,
  onCheckAll,
  onReset,
}: {
  test: ModelTest;
  scores: Score[];
  right: number;
  total: number;
  hintsUsed: number;
  /** Check every task on the page (practice only). */
  onCheckAll?: () => void;
  onReset: () => void;
}) {
  const { locale, t } = useApp();
  const all = scores.every((s) => s.checked);
  // A test in parts: its tasks under each part's title, with the part's points.
  const groups = test.parts
    ? test.parts.map((p) => ({ part: p, rows: scores.filter((s) => p.sections.includes(s.section.id)) }))
    : [{ part: undefined, rows: scores }];
  const writing = scores.some((s) => s.section.kind === "write");
  return (
    <section id="task-result" className="card mt-14 scroll-mt-32 p-5 sm:p-6">
      <h2 className="text-2xl">Výsledok</h2>
      <p className="mt-1 text-muted">
        {all
          ? t(hintsUsed ? "test.summary.doneHints" : "test.summary.done", { n: right, total, hints: hintsUsed })
          : t("test.summary.sofar", { n: right, tasks: scores.filter((s) => s.checked).length })}
      </p>
      <table className="mt-4 w-full text-sm">
        {groups.map(({ part, rows }) => (
          <tbody key={part?.id ?? "all"}>
            {part && (
              <tr className="border-t-2 border-border-strong">
                <th colSpan={2} className="pt-3 pb-1 text-left font-semibold">
                  <span lang="sk" className="font-serif text-base">
                    {part.title}
                  </span>
                </th>
                <th className="pt-3 pb-1 text-right font-semibold whitespace-nowrap">
                  {rows.every((r) => r.checked)
                    ? `${rows.reduce((n, r) => n + r.right, 0)} / ${rows.reduce((n, r) => n + r.total, 0)}`
                    : `– / ${rows.reduce((n, r) => n + r.total, 0)}`}
                </th>
              </tr>
            )}
            {rows.map(({ section, right, total, checked }) => (
              <tr key={section.id} className="border-t border-border">
                <td className="py-1.5 pr-3 font-semibold">
                  <a href={`#task-${section.id}`} className="hover:underline">
                    {section.label ?? section.id}
                  </a>
                </td>
                <td className="py-1.5 pr-3 text-muted">
                  {withoutExample(instruction(section.taskEn, locale))}
                  {section.kind === "write" && <span className="ml-1">({t("test.selfMarkedShort")})</span>}
                </td>
                <td className="py-1.5 text-right whitespace-nowrap">{checked ? `${right} / ${total}` : `– / ${total}`}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      {test.parts && (
        <p className="mt-3 text-xs text-muted">
          {test.levelCheck
            ? t(writing ? "test.summary.checkWriting" : "test.summary.check", { level: test.level })
            : t(writing ? "test.summary.passWriting" : "test.summary.pass")}
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        {!all && onCheckAll && (
          <button type="button" onClick={onCheckAll} className="btn btn-ok">
            {t(test.parts ? "test.checkPart" : "test.checkAll")}
          </button>
        )}
        <button type="button" onClick={onReset} className="btn btn-ghost">
          {t("test.reset")}
        </button>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ words and cards

/**
 * Slovak as the test shows it: __underlined__ parts, words the course doesn't teach
 * highlighted with their meaning (GlossWord, as in graded reading), and every word it
 * teaches opening the card that teaches it.
 */
function SlovakText({ text }: { text: string }) {
  const { glosses, exam } = useTest();
  return text.split("__").map((part, i) => {
    // In an exam part words link nowhere until it's handed in; glosses stay.
    const runs = glossRuns(part, glosses).map((run, j) =>
      run.meaning ? (
        <GlossWord key={j} text={run.text} meaning={run.meaning} />
      ) : exam ? (
        <Fragment key={j}>{run.text}</Fragment>
      ) : (
        <Pointed key={j} text={run.text} />
      ),
    );
    return i % 2 ? (
      <u key={i} className="decoration-2 underline-offset-4">
        {runs}
      </u>
    ) : (
      <Fragment key={i}>{runs}</Fragment>
    );
  });
}

/** Text with each phrase the course teaches as one link ("Ako sa voláš?"), and each word it teaches as its own. */
function Pointed({ text }: { text: string }) {
  const { course } = useTest();
  const parts = text.split(/(\p{L}+)/u); // separators at even places, words at odd ones
  const out: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i++) {
    const at = (k: number) => parts[i + 2 * k]?.toLocaleLowerCase("sk");
    const phrase =
      i % 2 ? course.phrases.find((p) => p.words.every((w, k) => at(k) === w && (k === 0 || /^ +$/.test(parts[i + 2 * k - 1])))) : undefined;
    if (phrase) {
      const end = i + 2 * (phrase.words.length - 1);
      out.push(<PointerWord key={i} text={parts.slice(i, end + 1).join("")} cardRef={phrase.ref} />);
      i = end;
      continue;
    }
    const ref = i % 2 ? course.words[parts[i].toLocaleLowerCase("sk")] : undefined;
    out.push(ref ? <PointerWord key={i} text={parts[i]} cardRef={ref} /> : <Fragment key={i}>{parts[i]}</Fragment>);
  }
  return out;
}

/** Where a card is taught: "A1 · Unit 5 · Lesson 9". */
function usePlace(cardRef: Ref): string {
  const { course } = useTest();
  const { t } = useApp();
  const place = course.places[cardRef];
  return place ? `${place.level} · ${t("lesson.place", { unit: place.unit, lesson: place.lesson })}` : "";
}

/**
 * A word the course teaches: the card that teaches it opens over the page on a click or
 * tap; the mouse over it shows what the card teaches and where. Not in the Tab order (the
 * gaps are), so Tab goes from gap to gap.
 */
function PointerWord({ text, cardRef }: { text: string; cardRef: Ref }) {
  const { labels, openCard } = useTest();
  const place = usePlace(cardRef);
  const word = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState<"left" | "right" | null>(null);
  // Loaded after the page (/api/test-card); until then the place alone.
  const label = labels[cardRef];
  return (
    <span
      ref={word}
      role="button"
      tabIndex={-1}
      onClick={(e) => {
        e.stopPropagation();
        openCard(cardRef);
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        const box = word.current?.getBoundingClientRect();
        setHover(box && box.left + 260 > window.innerWidth ? "left" : "right");
      }}
      onPointerLeave={() => setHover(null)}
      className="relative cursor-pointer rounded-sm decoration-muted decoration-dotted underline-offset-4 hover:bg-surface-2 hover:underline"
    >
      {text}
      {hover && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute bottom-full z-20 mb-1.5 w-max max-w-64 rounded-lg bg-text px-2.5 py-1.5 font-sans text-sm leading-snug font-medium whitespace-normal text-bg no-underline shadow-lg ${
            hover === "left" ? "right-0" : "left-0"
          }`}
        >
          {label}
          <span className={`block text-xs font-normal opacity-75 ${label ? "mt-0.5" : ""}`}>{place}</span>
        </span>
      )}
    </span>
  );
}

/** A task's rule, as a chip under its instructions. */
function RuleChip({ cardRef }: { cardRef: Ref }) {
  const { course, openCard } = useTest();
  const { locale } = useApp();
  const card = course.cards[cardRef].card[locale];
  return (
    <button
      type="button"
      onClick={() => openCard(cardRef)}
      className="inline-flex items-center gap-1.5 rounded-full border border-border-strong px-3 py-1 text-left text-sm font-semibold text-brand transition-colors hover:bg-surface"
    >
      <BookIcon size={14} className="shrink-0" />
      {card.type === "grammar" ? card.title : stripMarkup(card.sk)}
    </button>
  );
}

/** A checked item's rule: "See the rule", louder when the item was missed. */
function RuleLink({ cardRef, strong }: { cardRef: Ref; strong: boolean }) {
  const { course, openCard } = useTest();
  const { locale, t } = useApp();
  const place = usePlace(cardRef);
  const card = course.cards[cardRef]?.card[locale];
  if (!card) return null;
  return (
    <p className="mt-1 text-sm">
      <button
        type="button"
        onClick={() => openCard(cardRef)}
        className={`inline-flex items-center gap-1.5 text-left font-semibold underline-offset-2 hover:underline ${
          strong ? "text-brand underline" : "text-muted"
        }`}
      >
        <BookIcon size={14} className="shrink-0" />
        {t("lesson.seeRule")}: {card.type === "grammar" ? card.title : stripMarkup(card.sk)}
      </button>
      <span className="ml-2 text-xs text-muted">{place}</span>
    </p>
  );
}

/**
 * A card opened from the test (a rule, or a word's intro card), over the page: the
 * lesson's look-up view (where it's taught, the card with its picture, Return), drawn
 * by the lesson's own Step, so the test keeps its place underneath.
 */
function CardSheet({ testId, cardRef, onClose }: { testId: string; cardRef: Ref; onClose: () => void }) {
  const { course } = useTest();
  const { locale, t } = useApp();
  const place = usePlace(cardRef);
  // A rule's card is on the page; any other comes from the server, in this language.
  const shipped = course.cards[cardRef];
  const [fetched, setFetched] = useState<LocaleCard | null | "failed">(null);
  useEffect(() => {
    if (shipped) return;
    let live = true;
    fetch(`/api/test-card?test=${encodeURIComponent(testId)}&locale=${locale}&ref=${encodeURIComponent(cardRef)}`)
      .then((res) => (res.ok ? (res.json() as Promise<LocaleCard>) : Promise.reject()))
      .then((body) => live && setFetched(body))
      .catch(() => live && setFetched("failed"));
    return () => {
      live = false;
    };
  }, [shipped, testId, locale, cardRef]);
  const found: LocaleCard | null = shipped
    ? { place: shipped.place, card: shipped.card[locale], picture: shipped.picture }
    : fetched && fetched !== "failed"
      ? fetched
      : null;

  // Enter and Escape close it, as they close a lesson's rule sheet.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" && e.key !== "Enter") return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [onClose]);

  if (!found) {
    return createPortal(
      <div role="dialog" aria-modal="true" aria-busy={fetched !== "failed"} className="fixed inset-0 z-50 grid place-items-center bg-bg">
        <div className="text-center">
          <p className="text-muted">{t(fetched === "failed" ? "test.cardFailed" : "test.cardLoading")}</p>
          <button type="button" onClick={onClose} className="btn btn-ghost mt-4">
            {t("lesson.return")}
          </button>
        </div>
      </div>,
      document.body,
    );
  }
  const { card, place: where, picture } = found;
  // As the lesson's own look-up: a card with a picture gets the wide frame, the picture beside it.
  const frame = picture ? PICTURE_FRAME : "max-w-3xl px-4";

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
            <div
              className="h-full rounded-full bg-border-strong"
              style={{ width: `${((where.index + 1) / where.count) * 100}%` }}
            />
          </div>
        </header>
        {/* The lesson's own step: the card, its picture, and Return. */}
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

/** Keys for the Slovak letters most keyboards lack, at the bottom while a gap has the focus; they type at the cursor. */
function AccentKeys({ gap }: { gap: Focused }) {
  const { t } = useApp();
  const { setAnswer } = useTest();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg pb-[var(--safe-bottom,0px)]">
      <div className="mx-auto max-w-3xl px-4 py-2">
        <p className="sr-only">{t("ex.accentKeys")}</p>
        <div className="flex flex-wrap justify-center gap-1">
          {["á", "ä", "č", "ď", "é", "í", "ľ", "ĺ", "ň", "ó", "ô", "ŕ", "š", "ť", "ú", "ý", "ž"].map((ch) => (
            <button
              key={ch}
              type="button"
              // Keep the gap focused so the letter goes in at the cursor.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const { input, key } = gap;
                const start = input.selectionStart ?? input.value.length;
                const end = input.selectionEnd ?? input.value.length;
                setAnswer(key, input.value.slice(0, start) + ch + input.value.slice(end));
                requestAnimationFrame(() => input.setSelectionRange(start + 1, start + 1));
              }}
              className="tile size-9 text-lg"
            >
              {ch}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
