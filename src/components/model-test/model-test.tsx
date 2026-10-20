"use client";

import Link from "next/link";
import { createContext, Fragment, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/components/app-provider";
import { BookIcon, CheckIcon, CloseIcon, EyeIcon, EyeOffIcon } from "@/components/icons";
import { Ghost, GlossWord, glossRuns } from "@/components/lesson/exercises";
import { Step } from "@/components/lesson/lesson-player";
import { stripMarkup } from "@/lib/course/helpers";
import { gradeGap, sectionRules, sectionScore, sectionUnits, type Answers, type Verdict } from "@/lib/model-test/grade";
import { instruction } from "@/lib/model-test/instructions";
import type {
  ChoiceItem,
  Gap,
  GapItem,
  Gloss,
  ModelTest,
  Ref,
  Section,
  TestCourseData,
} from "@/lib/model-test/types";

// A model test (an experiment, dev mode only; see DEBT.md): every task of an exam's
// written part on one long page. Each task is checked on its own, or the whole test at
// the end. Hints: a typed answer's word blocks (the writing exercises' Ghost), an option
// ruled out, the sentence that answers, a nudge. Grammar cards open over the page from a
// task's rules and from a checked item; a word the course teaches opens the card that
// teaches it; a word it doesn't is highlighted with its meaning (as in graded reading).

type TestState = {
  answers: Answers;
  /** Tasks checked, by section id. */
  checked: Record<string, boolean>;
  /** Hints shown, by item key (false once hidden again: it still counts as used). */
  hints: Record<string, boolean>;
};

const EMPTY: TestState = { answers: {}, checked: {}, hints: {} };

type Ctx = {
  course: TestCourseData;
  glosses: Gloss[];
  state: TestState;
  setAnswer: (key: string, value: string | number) => void;
  toggleHint: (key: string) => void;
  openCard: (ref: Ref) => void;
  /** A text box took the focus (or lost it: null), for the accent keys. */
  onGapFocus: (gap: { key: string; input: HTMLInputElement } | null) => void;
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

/** How many of a section's items have an answer (a set of three, its first). */
function answeredCount(section: Section, answers: Answers): number {
  return sectionUnits(section).filter((u) => {
    const a = answers[u.key] ?? answers[`${u.key}:0`];
    return a !== undefined && a !== "";
  }).length;
}

/** The test page: only dev-mode accounts (every tester during the tester phase) see it. */
export function ModelTestPage({ test, course }: { test: ModelTest; course: TestCourseData }) {
  const { ready, authKnown, dev } = useApp();
  if (!ready || !authKnown) return <div className="min-h-dvh" />;
  if (!dev) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl">Not available</h1>
        <p className="mt-2 text-muted">This test is an experiment that only testers can open.</p>
        <Link href="/learn" className="btn btn-ok mt-6">
          Back to the course
        </Link>
      </div>
    );
  }
  return <TestBody test={test} course={course} />;
}

function TestBody({ test, course }: { test: ModelTest; course: TestCourseData }) {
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

  const [card, setCard] = useState<Ref | null>(null);
  const [gap, setGap] = useState<{ key: string; input: HTMLInputElement } | null>(null);
  const glosses = useMemo(() => test.sections.flatMap((s) => s.glosses ?? []), [test]);

  const ctx: Ctx = {
    course,
    glosses,
    state,
    setAnswer: (key, value) => setState((s) => ({ ...s, answers: { ...s.answers, [key]: value } })),
    toggleHint: (key) => setState((s) => ({ ...s, hints: { ...s.hints, [key]: !s.hints[key] } })),
    openCard: setCard,
    onGapFocus: setGap,
  };

  const check = (ids: string[]) =>
    setState((s) => ({ ...s, checked: { ...s.checked, ...Object.fromEntries(ids.map((id) => [id, true])) } }));
  const retry = (section: Section) =>
    setState((s) => {
      const mine = (key: string) => key.startsWith(`${section.id}:`);
      const keep = <T,>(record: Record<string, T>) => Object.fromEntries(Object.entries(record).filter(([k]) => !mine(k)));
      return { answers: keep(s.answers), hints: keep(s.hints), checked: { ...s.checked, [section.id]: false } };
    });

  const scores = test.sections.map((s) => ({ section: s, ...sectionScore(s, state.answers), checked: !!state.checked[s.id] }));
  const right = scores.filter((s) => s.checked).reduce((n, s) => n + s.right, 0);
  const total = scores.reduce((n, s) => n + s.total, 0);
  const hintsUsed = Object.keys(state.hints).length;

  return (
    <TestContext.Provider value={ctx}>
      <div className="min-h-dvh pb-28">
        <header data-test-header className="sticky top-0 z-30 border-b border-border bg-bg">
          <div className={`flex items-center gap-3 pt-3 pb-2 ${FRAME}`}>
            <Link href="/learn/a2" aria-label="Close" className="shrink-0 text-muted hover:text-text">
              <CloseIcon size={28} />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-xs font-semibold text-muted">
                Slovak {test.level} · model test
                <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[0.7rem] tracking-wide text-[var(--gold-dark)] uppercase">
                  Experiment
                </span>
              </p>
              <p className="truncate font-serif text-lg leading-tight">{test.title}</p>
            </div>
          </div>
          {/* Full, as at the end of a lesson: the test's own progress is in the list of tasks. */}
          <div className={`pb-3 ${FRAME}`}>
            <div className="h-2.5 overflow-hidden rounded-full bg-locked">
              <div className="h-full w-full rounded-full bg-lichen" />
            </div>
          </div>
        </header>

        <div className={BODY}>
          <aside className="w-11 shrink-0 min-[52rem]:col-start-1 min-[52rem]:row-start-1 min-[52rem]:justify-self-center xl:w-52">
            <TaskRail scores={scores} answers={state.answers} right={right} total={total} />
          </aside>
          <main className="min-w-0 flex-1 min-[52rem]:col-start-2 min-[52rem]:row-start-1 min-[52rem]:px-4">
            <Intro test={test} hintsUsed={hintsUsed} />
            {test.sections.map((section) => (
              <SectionCard
                key={section.id}
                section={section}
                checked={!!state.checked[section.id]}
                onCheck={() => check([section.id])}
                onRetry={() => retry(section)}
              />
            ))}
            <Summary
              scores={scores}
              right={right}
              total={total}
              hintsUsed={hintsUsed}
              onCheckAll={() => check(test.sections.map((s) => s.id))}
              onReset={() => {
                if (window.confirm("Clear every answer and start again?")) setState(EMPTY);
              }}
            />
          </main>
        </div>
      </div>
      {gap && <AccentKeys gap={gap} />}
      {card && <CardSheet cardRef={card} onClose={() => setCard(null)} />}
    </TestContext.Provider>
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
      starts = ids.map((id) => (document.getElementById(`task-${id}`)?.getBoundingClientRect().top ?? 0) + window.scrollY);
      end = document.documentElement.scrollHeight;
      head = document.querySelector<HTMLElement>("[data-test-header]")?.offsetHeight ?? 0;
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
    <nav aria-label="Tasks" className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto py-4 [scrollbar-width:none] xl:py-6">
      <div className="mb-3 pl-4 xl:pl-6">
        <p className="hidden text-xs font-semibold tracking-wide text-muted uppercase xl:block">Skóre · Score</p>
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
              section.id,
              section.name,
              checked ? (
                <span className={`font-semibold ${right === total ? "text-ok-dark" : ""}`}>
                  {right}/{total}
                </span>
              ) : (
                <span className="text-muted">{answered ? `${answered} of ${total}` : `${total} pts`}</span>
              ),
            );
          })}
          {row(
            scores.length,
            null,
            <span className="text-muted">=</span>,
            "Výsledok",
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
  // XII.A and XII.B are one task.
  const tasks = new Set(test.sections.map((s) => s.id.split(".")[0])).size;
  return (
    <section className="card mt-6 p-5 sm:p-6">
      <h1 className="text-2xl sm:text-3xl">{test.title}</h1>
      <p className="mt-2 text-muted">
        The written part of an A2 exam, task by task: {tasks} tasks, 100 points, about {test.minutes} minutes.
        Check each task when you&apos;re done with it, or the whole test at the end. Your answers stay on this device.
      </p>
      <ul className="mt-4 space-y-2 text-sm">
        <li className="flex items-baseline gap-3">
          <span className="shrink-0 rounded-sm bg-gold/25 px-1 font-serif text-base underline decoration-gold decoration-dotted decoration-2 underline-offset-4">
            slovo
          </span>
          Not in the course yet: point at it or tap it for its meaning.
        </li>
        <li className="flex items-baseline gap-3">
          <span className="shrink-0 font-serif text-base underline decoration-muted decoration-dotted underline-offset-4">slovo</span>
          Taught in the course: tap any word to open the card that teaches it.
        </li>
        <li className="flex items-baseline gap-3">
          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-accent">
            <EyeIcon size={16} /> Hint
          </span>
          The answer&apos;s word shapes, an option ruled out, or the sentence to read again.
          {hintsUsed > 0 && <span className="text-muted"> ({hintsUsed} used)</span>}
        </li>
        <li className="flex items-baseline gap-3">
          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-brand">
            <BookIcon size={16} /> Rule
          </span>
          The grammar card that teaches what a task tests.
        </li>
      </ul>
      <p className="mt-4 text-xs text-muted">
        An experiment: only testers see this page. The tasks follow a real exam&apos;s; every text and item here is our own.
      </p>
    </section>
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
  const { state, course } = useTest();
  const { locale } = useApp();
  const { right, total } = sectionScore(section, state.answers);
  const answered = answeredCount(section, state.answers);
  const rules = sectionRules(section).filter((r) => course.cards[r]);
  return (
    <section id={`task-${section.id}`} className="mt-12 scroll-mt-32">
      <div className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
        <h2 className="font-serif text-2xl">Úloha {section.id}</h2>
        <span className="text-sm font-semibold text-muted">
          {checked ? `${right} / ${total}` : `${total} ${total === 1 ? "point" : "points"}`}
        </span>
      </div>
      <p className="mt-3 font-serif text-lg leading-snug">{section.task}</p>
      <p className="mt-1 text-muted">{instruction(section.taskEn, locale)}</p>
      {section.kind === "compare" && <p className="mt-1 text-sm text-muted">{instruction(section.note, locale)}</p>}
      {rules.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {rules.map((r) => (
            <RuleChip key={r} cardRef={r} />
          ))}
        </div>
      )}
      <div className="mt-5">
        <SectionBody section={section} checked={checked} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        {checked ? (
          <>
            <p className={`text-lg font-semibold ${right === total ? "text-ok-dark" : "text-text"}`}>
              {right === total ? "All right! " : ""}
              {right} of {total} right
            </p>
            <button type="button" onClick={onRetry} className="btn btn-ghost ml-auto">
              Try again
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-muted">
              {answered} of {total} answered
            </p>
            <button type="button" onClick={onCheck} className="btn btn-ok ml-auto sm:min-w-40">
              Check task {section.id}
            </button>
          </>
        )}
      </div>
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
  }
}

type Of<K extends Section["kind"]> = Extract<Section, { kind: K }>;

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
  hintKey,
  checked,
  verdict,
  solution,
  rule,
  children,
}: {
  n: number | null;
  /** The hint's key, when the item has one. */
  hintKey?: string;
  checked: boolean;
  verdict?: Verdict;
  solution?: string;
  rule?: Ref;
  children: React.ReactNode;
}) {
  const { state, toggleHint } = useTest();
  const example = n === null;
  return (
    <li className={`flex gap-3 border-t border-border py-4 first:border-t-0 ${example ? "opacity-70" : ""}`}>
      <span className="w-6 shrink-0 pt-1 text-right text-sm font-semibold text-muted sm:w-8">{example ? "" : `${n}.`}</span>
      <div className="min-w-0 flex-1">
        {example && (
          <p className="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">Príklad · Example</p>
        )}
        {children}
        {checked && !example && verdict && verdict !== "right" && (
          <p className={`mt-2 text-sm font-semibold ${verdict === "wrong" ? "text-bad-dark" : "text-[var(--gold-dark)]"}`}>
            {verdict === "wrong" ? "Answer: " : "Mind the accents: "}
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
          hintKey && !checked && !example && <HintButton on={!!state.hints[hintKey]} onToggle={() => toggleHint(hintKey)} />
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
  const { state } = useTest();
  const verdict = gradeGap(state.answers[itemKey], item);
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
          const gaps = [...document.querySelectorAll<HTMLInputElement>("input[data-gap]:not(:disabled)")];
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
  const { state } = useTest();
  const nums = numbering(section.fields, (f) => !!f.given);
  // Sentences to point at: a field's whose hint is on, or that was missed.
  const marks = section.fields.flatMap((f, i) => {
    const key = `${section.id}:${i}`;
    const missed = checked && !f.given && gradeGap(state.answers[key], f) === "wrong";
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
            const verdict = gradeGap(state.answers[key], field);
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
  signature = false,
}: {
  sentences: string[];
  marks: { sentence: number; n: number | null }[];
  header?: [string, string][];
  /** The last sentence signs it off, on a line of its own. */
  signature?: boolean;
}) {
  const body = signature ? sentences.slice(0, -1) : sentences;
  const sentence = (text: string, i: number) => {
    const here = marks.filter((m) => m.sentence === i);
    return (
      <Fragment key={i}>
        <span className={here.length ? "rounded-sm bg-gold/20 box-decoration-clone" : ""}>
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
      <p>{body.map(sentence)}</p>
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
  children,
}: {
  sectionId: string;
  item: ChoiceItem;
  index: number;
  n: number | null;
  checked: boolean;
  odd?: boolean;
  labels?: string;
  children?: React.ReactNode;
}) {
  const { state, setAnswer } = useTest();
  const key = `${sectionId}:${index}`;
  const chosen = item.example ? item.answer : state.answers[key];
  const hint = !!state.hints[key] && !checked;
  // The option a hint rules out: the first wrong one not picked.
  const ruledOut = item.options.findIndex((_, i) => i !== item.answer && i !== chosen);
  const graded = checked && !item.example;
  return (
    <Item
      n={n}
      hintKey={key}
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
            disabled={checked || !!item.example || (hint && !item.nudge && i === ruledOut)}
            onClick={() => setAnswer(key, i)}
            data-state={choiceState(i === chosen, i === item.answer, graded, hint && !item.nudge && i === ruledOut)}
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
  const { state } = useTest();
  const nums = numbering(section.items, (i) => !!i.example);
  const width = Math.max(...section.items.flatMap((i) => i.things.map((t) => t.answers[0].length))) + 1;
  return (
    <ol>
      {section.items.map((item, i) => {
        const key = `${section.id}:${i}`;
        const verdicts = item.things.map((t, j) => gradeGap(state.answers[`${key}:${j}`], t));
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

// ------------------------------------------------------------------ the end

function Summary({
  scores,
  right,
  total,
  hintsUsed,
  onCheckAll,
  onReset,
}: {
  scores: Score[];
  right: number;
  total: number;
  hintsUsed: number;
  onCheckAll: () => void;
  onReset: () => void;
}) {
  const { locale } = useApp();
  const all = scores.every((s) => s.checked);
  return (
    <section id="task-result" className="card mt-14 scroll-mt-32 p-5 sm:p-6">
      <h2 className="text-2xl">Výsledok</h2>
      <p className="mt-1 text-muted">
        {all
          ? `${right} of ${total} points${hintsUsed ? `, with ${hintsUsed} ${hintsUsed === 1 ? "hint" : "hints"}` : ""}.`
          : `${right} points so far, in the ${scores.filter((s) => s.checked).length} tasks checked.`}
      </p>
      <table className="mt-4 w-full text-sm">
        <tbody>
          {scores.map(({ section, right, total, checked }) => (
            <tr key={section.id} className="border-t border-border">
              <td className="py-1.5 pr-3 font-semibold">
                <a href={`#task-${section.id}`} className="hover:underline">
                  {section.id}
                </a>
              </td>
              <td className="py-1.5 pr-3 text-muted">{instruction(section.taskEn, locale)}</td>
              <td className="py-1.5 text-right whitespace-nowrap">{checked ? `${right} / ${total}` : `– / ${total}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-5 flex flex-wrap gap-3">
        {!all && (
          <button type="button" onClick={onCheckAll} className="btn btn-ok">
            Check the whole test
          </button>
        )}
        <button type="button" onClick={onReset} className="btn btn-ghost">
          Start again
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
  const { glosses } = useTest();
  return text.split("__").map((part, i) => {
    const runs = glossRuns(part, glosses).map((run, j) =>
      run.meaning ? <GlossWord key={j} text={run.text} meaning={run.meaning} /> : <Pointed key={j} text={run.text} />,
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
  const { level, unit, lesson } = course.cards[cardRef].place;
  return `${level} · ${t("lesson.place", { unit, lesson })}`;
}

/**
 * A word the course teaches: the card that teaches it opens over the page on a click or
 * tap; the mouse over it shows what the card teaches and where. Not in the Tab order (the
 * gaps are), so Tab goes from gap to gap.
 */
function PointerWord({ text, cardRef }: { text: string; cardRef: Ref }) {
  const { course, openCard } = useTest();
  const { locale } = useApp();
  const place = usePlace(cardRef);
  const word = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState<"left" | "right" | null>(null);
  const card = course.cards[cardRef].card[locale];
  const label = card.type === "intro" ? `${stripMarkup(card.sk)} · ${stripMarkup(card.en)}` : card.title;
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
          <span className="mt-0.5 block text-xs font-normal opacity-75">{place}</span>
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
function CardSheet({ cardRef, onClose }: { cardRef: Ref; onClose: () => void }) {
  const { course } = useTest();
  const { locale, t } = useApp();
  const place = usePlace(cardRef);
  const { card: cards, place: where, picture } = course.cards[cardRef];
  const card = cards[locale];
  // As the lesson's own look-up: a card with a picture gets the wide frame, the picture beside it.
  const frame = picture ? "max-w-6xl px-4 lg:px-8" : "max-w-3xl px-4";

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

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={card.type === "grammar" ? card.title : stripMarkup(card.sk)}
      className="fixed inset-0 z-50 overflow-y-auto bg-bg"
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
function AccentKeys({ gap }: { gap: { key: string; input: HTMLInputElement } }) {
  const { t } = useApp();
  const { setAnswer } = useTest();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg">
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
