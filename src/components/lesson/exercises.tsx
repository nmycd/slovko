"use client";

import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BookIcon, EyeIcon, EyeOffIcon, MicIcon, SpeakerIcon, StopIcon } from "@/components/icons";
import { useApp } from "@/components/app-provider";
import { AudioButton } from "@/components/lesson/audio-button";
import { RichText } from "@/components/lesson/rich-text";
import { checkMemorized, checkSpoken, shuffle, type CheckResult, type MarkedWord } from "@/lib/answers";
import { useHint, useReadingHint } from "@/lib/hint-pref";
import { PointedText, useWordPointers } from "@/components/lesson/word-pointers";
import { playSlovak, playTile, stopSlovak, useSlovakPlaying } from "@/lib/audio";
import { readingLines } from "@/lib/course/cast";
import { LESSON_TILE_STYLE, readAnswer, readOptionCount, stripMarkup } from "@/lib/course/helpers";
import { properNames } from "@/lib/course/names";
import { allowSpeech, speechAllowed, useSpeechConsent } from "@/lib/speech-consent";
import type { MessageKey } from "@/lib/i18n";
import type {
  RuleCard,
  BuildExercise,
  ChoiceExercise,
  FillExercise,
  GrammarExercise,
  IntroExercise,
  ListenExercise,
  MatchExercise,
  MemorizeExercise,
  ReadExercise,
  ReadGloss,
  ReadQuestion,
  SpeakExercise,
  SpellExercise,
} from "@/lib/course/types";
import { useRecorder } from "@/lib/useRecorder";

// Exercise screens. These mount only on the client (the player waits for
// hydration), so shuffling with Math.random in state initialisers is safe.

/** null = nothing entered yet. */
/** A memorize round's answer is one typed word per row, in the order the words were dealt. */
export type Answer = number | number[] | string | string[] | null;

/** Result reported by exercises that grade themselves (match, speak). */
/** `why` and `rule`: shown after a wrong answer, why the answer is right and the card that teaches it. */
export type Resolution = CheckResult & {
  solution?: string;
  heard?: string;
  skipped?: boolean;
  why?: string;
  rule?: RuleCard;
  /** Memorize rounds: the share of words spelled right (0–100). */
  score?: number;
  /** Reading: how many questions were answered right, of how many. */
  tally?: { right: number; total: number };
};

type Props<E> = {
  exercise: E;
  answer: Answer;
  setAnswer: (a: Answer) => void;
  /** True once the answer has been checked. */
  locked: boolean;
};

function Title({ children }: { children: React.ReactNode }) {
  // Instructions are interface text (sans); Slovak gets the serif.
  return <h1 className="font-sans text-xl font-semibold tracking-normal sm:text-2xl">{children}</h1>;
}

export function IntroView({ exercise }: { exercise: IntroExercise }) {
  const { t } = useApp();
  return (
    <div className="animate-pop space-y-6">
      <p className="text-sm font-semibold text-brand">{t("ex.newPhrase")}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <AudioButton text={exercise.sk} autoPlay />
        <span className="font-serif text-3xl font-medium sm:text-4xl">{exercise.sk}</span>
        {exercise.gender && (
          <span className="rounded-full border border-border-strong px-2.5 py-0.5 text-sm font-semibold text-muted">
            {t(`ex.gender.${exercise.gender}`)}
          </span>
        )}
      </div>
      <p className="text-xl text-muted">{exercise.en}</p>
      {exercise.otherGender && (
        <p className="text-lg">
          <span className="text-muted">{t(`ex.otherGender.${exercise.otherGender.gender}`)} </span>
          <span lang="sk" className="font-serif text-xl font-medium">
            {exercise.otherGender.sk}
          </span>
        </p>
      )}
      {exercise.note && (
        <p className="rounded-2xl bg-surface p-4">
          <span className="mr-2 font-semibold text-brand">{t("ex.tip")}</span>
          <RichText text={exercise.note} />
        </p>
      )}
    </div>
  );
}

export function GrammarView({ exercise }: { exercise: GrammarExercise }) {
  const { t } = useApp();
  const { title, body, table, examples } = exercise;
  return (
    <div className="animate-pop space-y-6">
      <p className="flex items-center gap-2 text-sm font-semibold text-accent">
        <BookIcon size={18} /> {t("ex.grammar")}
      </p>
      <h1 className="text-2xl sm:text-3xl">{title}</h1>
      {body.map((paragraph, i) => (
        <p key={i} className="text-lg leading-relaxed">
          <RichText text={paragraph} />
        </p>
      ))}

      {table && (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full border-collapse text-left text-base sm:text-lg">
            {table.caption && (
              <caption className="bg-surface px-4 py-2 text-left text-sm font-semibold text-muted">
                {table.caption}
              </caption>
            )}
            {table.head && (
              <thead>
                <tr className="border-b border-border">
                  {table.head.map((cell, i) => (
                    <th key={i} className="px-3 py-2 text-xs font-semibold text-muted sm:px-4 sm:text-sm">
                      <RichText text={cell} />
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {table.rows.map((row, r) => (
                <tr key={r} className="even:bg-surface">
                  {row.map((cell, c) => (
                    <td key={c} className={`px-3 py-2 sm:px-4 ${c === 0 ? "font-bold" : ""}`}>
                      <RichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {examples && examples.length > 0 && (
        <ul className="space-y-3">
          {examples.map((example) => (
            <li key={example.sk} className="flex items-center gap-4 rounded-2xl bg-surface p-3">
              <AudioButton text={stripMarkup(example.sk)} />
              <div>
                <p className="text-lg font-bold">
                  <RichText text={example.sk} />
                </p>
                <p className="text-muted">{example.en}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function optionState(i: number, selected: Answer, answer: number, locked: boolean) {
  if (locked && i === answer) return "correct";
  if (locked && i === selected) return "wrong";
  if (i === selected) return "selected";
  return undefined;
}

/** `order`: the options' indexes in the order they're shown; answers stay indexes into `options`. */
type Shuffled = { order: number[] };

export function ChoiceView({ exercise, order, answer, setAnswer, locked }: Props<ChoiceExercise> & Shuffled) {
  useNumberKeys(order, setAnswer, locked);
  return (
    <div className="space-y-5 sm:space-y-8">
      <Title>{exercise.question}</Title>
      {exercise.sk &&
        (exercise.audioOnly && !locked ? (
          <div className="flex justify-center">
            <AudioButton text={stripMarkup(exercise.sk)} autoPlay size="lg" withSlow />
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <AudioButton text={stripMarkup(exercise.sk)} autoPlay={!exercise.audioOnly} />
            {/* The part a question asks about may be in bold (**…**). */}
            <span className="rounded-xl border-[1.5px] border-border-strong px-4 py-3 font-serif text-2xl font-medium">
              <RichText text={exercise.sk} />
            </span>
          </div>
        ))}
      <div className="grid gap-3">
        {order.map((i, place) => (
          <button
            key={exercise.options[i]}
            type="button"
            disabled={locked}
            onClick={() => setAnswer(i)}
            data-state={optionState(i, answer, exercise.answer, locked)}
            className="tile flex items-center gap-4 p-4 text-left text-lg"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border-2 border-current text-sm opacity-60">
              {place + 1}
            </span>
            {exercise.options[i]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FillView({ exercise, order, answer, setAnswer, locked }: Props<FillExercise> & Shuffled) {
  const { t } = useApp();
  useNumberKeys(order, setAnswer, locked);
  const chosen = typeof answer === "number" ? exercise.options[answer] : null;
  return (
    <div className="space-y-8">
      <Title>{t("ex.fill")}</Title>
      <p className="text-muted">{exercise.en}</p>
      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-3 font-serif text-2xl font-medium">
        {exercise.before && <span>{exercise.before}</span>}
        <span
          className={`inline-block min-w-24 border-b-4 px-2 text-center ${
            chosen ? "border-brand text-brand" : "border-border text-transparent"
          }`}
        >
          {chosen ?? "____"}
        </span>
        <span>{exercise.after}</span>
      </p>
      <div className="flex flex-wrap gap-3">
        {order.map((i) => (
          <button
            key={exercise.options[i]}
            type="button"
            disabled={locked}
            onClick={() => setAnswer(i)}
            data-state={optionState(i, answer, exercise.answer, locked)}
            className="tile px-5 py-3 text-lg"
          >
            {exercise.options[i]}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * A fill played typed (a prototype, staff only: lesson-player's `typesForm`): the word to
 * change in brackets after a box in the gap, as an exam prints it. The box is as wide as
 * the longest option, so it doesn't give the answer's length away; the hint outlines the
 * answer in it, as a dictation's does.
 */
export function FillTypedView({ exercise, answer, setAnswer, locked }: Props<FillExercise>) {
  const { t } = useApp();
  const [hint, setHint] = useHint();
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const text = typeof answer === "string" ? answer : "";
  const target = exercise.options[exercise.answer];
  const width = Math.max(...exercise.options.map((o) => o.length)) + 2;
  // A stop or question mark right after the gap stays with the bracket, not on a line of its own.
  const mark = exercise.after.match(/^\s*[.,!?…:;]+/)?.[0].trim() ?? "";
  const rest = exercise.after.trim().slice(mark.length).trim();

  // Accent keys type at the cursor and keep the focus (as TypedAnswer's do).
  function insert(ch: string) {
    const el = input.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    caret.current = start + ch.length;
    setAnswer(text.slice(0, start) + ch + text.slice(end));
  }
  useLayoutEffect(() => {
    if (caret.current === null || !input.current) return;
    input.current.focus();
    input.current.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      <Title>{t("ex.fill")}</Title>
      <p className="text-muted">{exercise.en}</p>
      <p lang="sk" className="flex flex-wrap items-baseline gap-x-2 gap-y-3 font-serif text-2xl font-medium">
        {exercise.before && <span>{exercise.before}</span>}
        <span className="inline-flex max-w-full items-baseline gap-2">
          <span
            className={`relative inline-flex max-w-full rounded-md border-b-4 ${
              locked ? "border-border" : "border-border-strong focus-within:border-accent"
            }`}
            style={{ width: `calc(${width}ch + 1rem)` }}
          >
            {hint && !locked && (
              <Ghost target={target} typed={text} className="inset-0 overflow-hidden px-2 font-mono text-xl whitespace-pre" />
            )}
            <input
              ref={input}
              autoFocus
              value={text}
              disabled={locked}
              aria-label={`${exercise.before} … ${exercise.after} (${exercise.form?.base})`}
              onChange={(e) => setAnswer(e.target.value.trimStart())}
              lang="sk"
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              className="relative w-full min-w-0 bg-transparent px-2 font-mono text-xl text-brand outline-none"
            />
          </span>
          <span>
            <span className="font-sans text-lg text-muted">({exercise.form?.base})</span>
            {mark}
          </span>
        </span>
        {rest && <span>{rest}</span>}
      </p>
      <div className="flex items-center gap-2">
        <HintButton on={hint} onToggle={() => setHint(!hint)} hidden={locked} />
      </div>
      <SlovakKeys label={t("ex.accentKeys")} disabled={locked} onKey={insert} />
    </div>
  );
}

/** Heard readings whose text the learner showed before checking, by exercise id (this run of the lesson). */
const shownEarly = new Set<string>();

/** Whether the learner showed a heard reading's text before checking their answers. */
export const textShownEarly = (exerciseId: string) => shownEarly.has(exerciseId);

/** The pause between sentences when "Listen" reads a whole text. */
const SENTENCE_GAP_MS = 350;

/** The options of a reading text's questions, each as shown: `order` holds them one question after another. */
export function readOrders(questions: ReadQuestion[], order: number[]): number[][] {
  let at = 0;
  return questions.map((q) => {
    const n = readOptionCount(q);
    const part = order.slice(at, (at += n));
    return part.length === n ? part : Array.from({ length: n }, (_, i) => i);
  });
}

/** A piece of a reading text: plain, or a word the course hasn't taught yet, with its meaning. */
type Run = { text: string; meaning?: string };

/** A text cut where its glossed words are: each one where it stands as a whole word, in any case. */
export function glossRuns(text: string, glosses: ReadGloss[]): Run[] {
  const found = glosses
    .flatMap((g) => {
      const word = g.sk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return [...text.matchAll(new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, "giu"))].map((m) => ({
        start: m.index,
        end: m.index + m[0].length,
        meaning: g.en,
      }));
    })
    .sort((a, b) => a.start - b.start);
  const runs: Run[] = [];
  let at = 0;
  for (const f of found) {
    if (f.start < at) continue; // overlaps the one before
    if (f.start > at) runs.push({ text: text.slice(at, f.start) });
    runs.push({ text: text.slice(f.start, f.end), meaning: f.meaning });
    at = f.end;
  }
  if (at < text.length) runs.push({ text: text.slice(at) });
  return runs;
}

/**
 * A word of a reading text the course hasn't taught yet, highlighted. Its meaning shows
 * above it while the mouse is over it, and while it has the focus: a tap or Tab gives it
 * the focus, a tap elsewhere takes it away. A tap shows the meaning instead of playing the
 * sentence. The bubble opens to the left when there's no room on the right.
 */
export function GlossWord({ text, meaning }: { text: string; meaning: string }) {
  const id = useId();
  const word = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [left, setLeft] = useState(false);
  const place = () => {
    const box = word.current?.getBoundingClientRect();
    if (box) setLeft(box.left + 240 > window.innerWidth);
  };
  // Some phones keep the focus on a tap outside: take it away there.
  useEffect(() => {
    if (!focus) return;
    const away = (e: PointerEvent) => {
      if (!word.current?.contains(e.target as Node)) word.current?.blur();
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [focus]);
  return (
    <span
      ref={word}
      tabIndex={0}
      aria-describedby={id}
      data-swipe-dismiss
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        place();
        setHover(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setHover(false);
      }}
      onFocus={() => {
        place();
        setFocus(true);
      }}
      onBlur={() => setFocus(false)}
      onClick={(e) => {
        e.stopPropagation();
        word.current?.focus();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") word.current?.blur();
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        e.stopPropagation();
      }}
      className="relative cursor-help rounded-sm bg-gold/25 box-decoration-clone underline decoration-gold decoration-dotted decoration-2 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {text}
      <span
        id={id}
        role="tooltip"
        hidden={!(hover || focus)}
        className={`pointer-events-none absolute bottom-full z-10 mb-1.5 w-max max-w-56 rounded-lg bg-text px-2.5 py-1.5 font-sans text-sm leading-snug font-medium whitespace-normal text-bg no-underline shadow-lg ${
          left ? "right-0" : "left-0"
        }`}
      >
        {meaning}
      </span>
    </span>
  );
}

/**
 * Graded reading: a short Slovak text, then questions about it in the learner's language,
 * yes or no or with options. A tapped sentence plays; "Listen" plays the heading and every
 * sentence in turn, marking the one being read. `answer` holds each question's chosen
 * option (yes 0, no 1; -1 while unanswered). Once checked, the sentence that answers a
 * missed question is marked with the question's number. Words not taught yet are
 * highlighted, with their meaning on hover or tap (`GlossWord`). Where the page gives the
 * words' cards (`useWordPointers`), a hint (its own remembered setting) also makes every
 * taught word point at its card, as in the model test. A dialogue (`speakers`) starts a
 * paragraph at each change of speaker, with the speaker's name before it.
 */
export function ReadView({ exercise, order, answer, setAnswer, locked }: Props<ReadExercise> & Shuffled) {
  const { t } = useApp();
  const { title, text, questions, glosses = [], speakers } = exercise;
  // A dialogue heard first (`heard`): its text hidden until the answers are checked. The
  // article's hint button shows and hides it instead (the owner, 2026-11-03); shown before
  // checking, it's noted for the answer's log (`textShownEarly`). Null: as checking leaves it.
  const [textChoice, setTextChoice] = useState<boolean | null>(null);
  const heard = !!exercise.heard;
  const listenFirst = heard && !(textChoice ?? locked);
  useEffect(() => {
    shownEarly.delete(exercise.id);
  }, [exercise.id]);
  const pointers = useWordPointers();
  const [wordHint, setWordHint] = useReadingHint();
  // A heard text, once shown, always points its words at their cards, whatever the
  // reading hint is set to (that setting is for read texts, and stays untouched here).
  const pointing = pointers !== null && (heard || wordHint);
  // Runs of sentences by one speaker (null: the narrator), each a paragraph.
  const turns: { speaker: string | null; sentences: number[] }[] = [];
  text.forEach((_, i) => {
    const speaker = speakers?.[i] ?? null;
    const last = turns.at(-1);
    if (last && last.speaker === speaker) last.sentences.push(i);
    else turns.push({ speaker, sentences: [i] });
  });
  const glossed = (text: string) =>
    glossRuns(text, glosses).map((run, i) =>
      run.meaning ? (
        <GlossWord key={i} text={run.text} meaning={run.meaning} />
      ) : pointing ? (
        <PointedText key={i} text={run.text} />
      ) : (
        <Fragment key={i}>{run.text}</Fragment>
      ),
    );
  const picked = Array.isArray(answer) ? (answer as number[]) : questions.map(() => -1);
  const orders = readOrders(questions, order);
  // What "Listen" reads: the heading, then the sentences.
  // Each in its speaker's voice (a woman's line in the second voice).
  const lines = useMemo(() => readingLines({ title, text, speakers }), [title, text, speakers]);
  const first = title ? 1 : 0;

  // The line being read (an index in `lines`), and whether the rest follow it.
  const [reading, setReading] = useState<{ line: number; all: boolean } | null>(null);
  const playing = useSlovakPlaying();
  // Whether the line's audio has started, so its end can be told from the wait before it.
  const started = useRef(false);
  useEffect(() => {
    if (!reading) return;
    started.current = false;
    void playSlovak(lines[reading.line]);
  }, [reading, lines]);
  useEffect(() => {
    if (!reading) return;
    if (playing) {
      started.current = true;
      return;
    }
    if (!started.current) return;
    const next = reading.all && reading.line + 1 < lines.length ? reading.line + 1 : null;
    const timer = setTimeout(
      () => setReading(next === null ? null : { line: next, all: true }),
      next === null ? 0 : SENTENCE_GAP_MS,
    );
    return () => clearTimeout(timer);
  }, [playing, reading, lines.length]);

  // Checked: the missed questions' numbers, by the sentences that answer them.
  const missed = new Map<number, number[]>();
  if (locked) {
    questions.forEach((q, k) => {
      if (picked[k] === readAnswer(q)) return;
      for (const s of [q.sentence].flat()) missed.set(s, [...(missed.get(s) ?? []), k + 1]);
    });
  }

  // `label`: the line as a screen reader says it (the new words inside are focusable, so
  // they'd drop out of a name taken from the content).
  const line = (index: number, label: string, content: React.ReactNode, className = "") => (
    <span
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={() => setReading({ line: index, all: false })}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        // Not the player's Enter (check or continue).
        e.preventDefault();
        e.stopPropagation();
        setReading({ line: index, all: false });
      }}
      className={`cursor-pointer rounded-md box-decoration-clone transition-colors hover:bg-surface-2 ${
        reading?.line === index ? "bg-brand-soft text-brand hover:bg-brand-soft" : ""
      } ${className}`}
    >
      {content}
    </span>
  );

  return (
    <div className="space-y-6">
      <Title>{t(exercise.heard ? "ex.read.heardTitle" : "ex.read.title")}</Title>
      <article className="space-y-3 rounded-2xl bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (reading?.all) {
                stopSlovak();
                setReading(null);
              } else setReading({ line: 0, all: true });
            }}
            className="btn btn-soft h-12 shrink-0 gap-2 px-4"
          >
            {reading?.all ? <StopIcon size={22} /> : <SpeakerIcon size={22} />}
            {t(reading?.all ? "ex.read.stop" : "ex.read.listen")}
          </button>
          {title && (
            <h2 lang="sk" className="font-serif text-xl font-semibold sm:text-2xl">
              {line(0, title, glossed(title))}
            </h2>
          )}
          {heard ? (
            <div className="ml-auto">
              <HintButton
                on={!listenFirst}
                label={t(listenFirst ? "ex.read.showText" : "ex.read.hideText")}
                onToggle={() => {
                  if (listenFirst && !locked) shownEarly.add(exercise.id);
                  setTextChoice(listenFirst);
                }}
              />
            </div>
          ) : (
            pointers && (
              <div className="ml-auto">
                <HintButton on={wordHint} onToggle={() => setWordHint(!wordHint)} />
              </div>
            )
          )}
        </div>
        {listenFirst ? (
          <div className="rounded-xl border-[1.5px] border-dashed border-border-strong p-4 text-base text-muted">
            <p>{t("ex.read.heard")}</p>
          </div>
        ) : (
        <div lang="sk" className="space-y-2 font-serif text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
          {turns.map((turn) => (
            <p key={turn.sentences[0]}>
              {turn.speaker && (
                <span className="mr-2 font-sans text-base font-semibold text-muted sm:text-lg">{turn.speaker}:</span>
              )}
              {turn.sentences.map((i, j) => {
                const sentence = text[i];
                const numbers = missed.get(i);
                return (
                  <Fragment key={i}>
                    {j > 0 && " "}
                    {line(
                      i + first,
                      [sentence, ...(numbers ?? []).map((n) => t("ex.read.answerHere", { n }))].join(" "),
                      <>
                        {glossed(sentence)}
                        {numbers?.map((n) => (
                          <sup
                            key={n}
                            title={t("ex.read.answerHere", { n })}
                            aria-label={t("ex.read.answerHere", { n })}
                            className="ml-0.5 font-sans text-sm font-bold text-bad"
                          >
                            {n}
                          </sup>
                        ))}
                      </>,
                      numbers ? "bg-bad/15 underline decoration-bad decoration-2 underline-offset-4" : "",
                    )}
                  </Fragment>
                );
              })}
            </p>
          ))}
        </div>
        )}
        <p className={`font-sans text-sm text-muted ${listenFirst ? "hidden" : ""}`}>
          {t("ex.read.tap")}
          {glosses.length > 0 && ` ${t("ex.read.newWords")}`}
          {pointing && ` ${t("ex.read.pointers")}`}
        </p>
      </article>
      <ol className="space-y-5">
        {questions.map((q, k) => (
          <li key={k} className="space-y-2">
            <p className="text-lg">
              <span className="mr-1.5 font-semibold text-muted">{k + 1}.</span>
              {q.question}
            </p>
            <div className="flex flex-wrap gap-2">
              {orders[k].map((i) => (
                <button
                  key={i}
                  type="button"
                  disabled={locked}
                  onClick={() => setAnswer(picked.map((p, j) => (j === k ? i : p)))}
                  data-state={optionState(i, picked[k], readAnswer(q), locked)}
                  className="tile min-w-20 px-4 py-2 text-base sm:text-lg"
                >
                  {q.options ? q.options[i] : t(i === 0 ? "ex.read.yes" : "ex.read.no")}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function BuildView({
  exercise,
  tiles,
  clipsIn,
  heard = false,
  answer,
  setAnswer,
  locked,
}: Props<BuildExercise> & {
  tiles: string[];
  /** The exercise as "lesson#id", whose tiles have clips cut from its sentence. */
  clipsIn?: string;
  /**
   * Played by ear (course/by-ear): a Slovak sentence to build in the learner's language is
   * heard, not shown, until the answer is checked.
   */
  heard?: boolean;
}) {
  const { t } = useApp();
  const toSk = exercise.promptLang === "en";
  const byEar = heard && !toSk && !locked;

  return (
    <div className="space-y-8">
      <Title>{t(toSk ? "ex.writeSlovak" : heard ? "ex.writeNativeHeard" : "ex.writeNative")}</Title>
      {byEar ? (
        <div className="flex justify-center">
          <AudioButton text={exercise.prompt} autoPlay size="lg" withSlow />
        </div>
      ) : (
        <div className="flex items-center gap-4">
          {/* Just heard, when it was by ear: not said again as its text appears. */}
          {!toSk && <AudioButton text={exercise.prompt} autoPlay={!heard} />}
          <span className="rounded-xl border-[1.5px] border-border-strong px-4 py-3 font-serif text-xl font-medium">
            {exercise.prompt}
          </span>
        </div>
      )}
      <TileBoard
        tiles={tiles}
        keepCase={exercise.keepCase}
        onTap={toSk ? (word) => playTile(word, LESSON_TILE_STYLE ? clipsIn : undefined) : undefined}
        answer={answer}
        setAnswer={setAnswer}
        locked={locked}
      />
    </div>
  );
}

/**
 * A sentence built from word tiles: the answer line, tapped tiles in order (a tap there
 * takes one back), and the word bank. `onTap` plays a tile as it's picked.
 */
function TileBoard({
  tiles,
  keepCase,
  onTap,
  answer,
  setAnswer,
  locked,
}: Omit<Props<unknown>, "exercise"> & { tiles: string[]; keepCase?: string[]; onTap?: (word: string) => void }) {
  const picked = Array.isArray(answer) ? (answer as number[]) : [];
  // Lowercase, or the capitalised tile would give the first word away; names keep theirs.
  const label = (tile: string) => (keepCase?.includes(tile) ? tile : tile.toLocaleLowerCase());

  return (
    <>
      {/* Answer line. data-no-turn: until answered, a tap on it, empty or not, isn't a turn back (turn-halves.tsx). */}
      <div data-no-turn={locked ? undefined : ""} className="flex min-h-[7.5rem] flex-wrap content-start gap-2 border-y-2 border-border py-3">
        {picked.map((tileIndex, i) => (
          <button
            key={tileIndex}
            type="button"
            disabled={locked}
            onClick={() => setAnswer(picked.filter((_, j) => j !== i))}
            className="tile animate-pop h-12 px-4 text-lg"
          >
            {label(tiles[tileIndex])}
          </button>
        ))}
      </div>

      {/* Word bank */}
      <div className="flex flex-wrap justify-center gap-2">
        {tiles.map((word, i) => {
          const used = picked.includes(i);
          return (
            <button
              key={i}
              type="button"
              disabled={locked || used}
              onClick={() => {
                onTap?.(word);
                setAnswer([...picked, i]);
              }}
              data-state={used ? "done" : undefined}
              className="tile h-12 px-4 text-lg"
            >
              {label(word)}
            </button>
          );
        })}
      </div>
    </>
  );
}

/**
 * A dictation: the sentence heard, then typed, or, with distractors (A1's first units,
 * where nothing is typed: course/typing), built from tiles. Its tiles are silent: the
 * sentence is what's listened to. `meaning`: what it means is shown once it's answered
 * (a sentence built by ear that the lesson wrote to be built from its meaning,
 * course/by-ear); its room is kept from the start, so nothing moves.
 */
export function ListenView({
  exercise,
  tiles,
  answer,
  setAnswer,
  locked,
  meaning = false,
}: Props<ListenExercise> & { tiles: string[]; meaning?: boolean }) {
  const { t } = useApp();
  const tiled = !!exercise.distractors;
  return (
    <div className={tiled ? "space-y-8" : "space-y-4 sm:space-y-8"}>
      <Title>{t(tiled ? "ex.listenTiles" : "ex.listen")}</Title>
      <div className="space-y-3">
        <div className="flex justify-center">
          <AudioButton text={exercise.sk} autoPlay size="lg" withSlow />
        </div>
        {meaning && <p className={`text-center text-muted sm:text-lg ${locked ? "" : "invisible"}`}>{exercise.en}</p>}
      </div>
      {tiled ? (
        <TileBoard tiles={tiles} keepCase={exercise.keepCase} answer={answer} setAnswer={setAnswer} locked={locked} />
      ) : (
        <TypedAnswer
          answer={answer}
          setAnswer={setAnswer}
          locked={locked}
          rows={2}
          placeholder={t("ex.listenPlaceholder")}
          target={exercise.sk}
        />
      )}
    </div>
  );
}

/**
 * One word to type from audio, with its meaning when the course teaches it. `autoFocus`
 * off: the box waits to be tapped (a card shown on a page, not played).
 */
export function SpellView({
  exercise,
  answer,
  setAnswer,
  locked,
  autoFocus = true,
}: Props<SpellExercise> & { autoFocus?: boolean }) {
  const { t } = useApp();
  return (
    <div className="space-y-4 sm:space-y-8">
      <Title>{t(exercise.fromMeaning ? "ex.writeSlovak" : "ex.spell")}</Title>
      {exercise.fromMeaning ? (
        // Recall from the meaning alone: the sound would give the answer away.
        <p className="text-center font-serif text-2xl">{exercise.en}</p>
      ) : (
        <div className="flex flex-col items-center gap-2 sm:gap-3">
          <AudioButton text={exercise.sk} autoPlay size="lg" withSlow />
          {exercise.en && <p className="text-muted sm:text-lg">{exercise.en}</p>}
        </div>
      )}
      <TypedAnswer
        answer={answer}
        setAnswer={setAnswer}
        locked={locked}
        rows={1}
        placeholder={t("ex.spellPlaceholder")}
        target={exercise.sk}
        autoFocus={autoFocus}
      />
    </div>
  );
}

/**
 * A text box for Slovak, with keys for the letters most keyboards lack, and a hint that
 * shows the answer's outline in the box (`target`: the answer).
 */
function TypedAnswer({
  answer,
  setAnswer,
  locked,
  rows,
  placeholder,
  target,
  autoFocus = true,
}: Omit<Props<unknown>, "exercise"> & { rows: number; placeholder: string; target: string; autoFocus?: boolean }) {
  const { t } = useApp();
  // On or off as the learner last left it (on this device).
  const [hint, setHint] = useHint();
  const input = useRef<HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);
  const text = typeof answer === "string" ? answer : "";

  // Accent keys type at the cursor (replacing any selection) and keep the focus.
  function insert(ch: string) {
    const el = input.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    caret.current = start + ch.length;
    setAnswer(text.slice(0, start) + ch + text.slice(end));
  }

  // React puts the cursor at the end when it writes a new value; put it back
  // right after the inserted letter.
  useLayoutEffect(() => {
    if (caret.current === null || !input.current) return;
    input.current.focus();
    input.current.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  return (
    <>
      <div className="flex items-center gap-2 sm:gap-3">
      <HintButton on={hint} onToggle={() => setHint(!hint)} hidden={locked} />
      <div className="relative min-w-0 flex-1 rounded-xl border-[1.5px] border-border-strong bg-bg focus-within:border-accent">
      {hint && <Ghost target={target} typed={text} className="inset-0 p-4 font-mono text-xl break-words whitespace-pre-wrap" />}
      <textarea
        ref={input}
        autoFocus={autoFocus}
        value={text}
        // One line of Slovak, never more. This also drops the line break the Enter that
        // left the previous card types once this box takes the focus, and any in a paste.
        onChange={(e) => setAnswer(e.target.value.replace(/[\r\n]+/g, " ").trimStart())}
        onKeyDown={(e) => {
          // Enter submits via the player's key handler; don't add a newline.
          if (e.key === "Enter") e.preventDefault();
        }}
        disabled={locked}
        rows={rows}
        lang="sk"
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        placeholder={hint ? undefined : placeholder}
        className="relative block w-full resize-none rounded-xl bg-transparent p-4 font-mono text-xl outline-none"
      />
      </div>
      </div>
      <SlovakKeys label={t("ex.accentKeys")} disabled={locked} onKey={insert} />
    </>
  );
}

type Tone = "right" | "near" | "wrong";
const TONE: Record<Tone, string> = { right: "bg-ok/25", near: "bg-gold/30", wrong: "bg-bad/20" };

/**
 * A typed word against the answer's, once it has as many letters (case and punctuation
 * aside): right, one letter off (a missing accent counts), or wrong. A one-letter word
 * is right or wrong: its one letter off is the whole word. Null until then.
 */
function toneOf(typed: string, word: string): Tone | null {
  const letters = (w: string) => [...w.normalize("NFC").toLocaleLowerCase("sk")].filter((ch) => /[\p{L}\p{N}]/u.test(ch));
  const a = letters(typed);
  const b = letters(word);
  if (a.length !== b.length) return null;
  const off = a.filter((ch, i) => ch !== b[i]).length;
  return off === 0 ? "right" : off === 1 && b.length > 1 ? "near" : "wrong";
}

/**
 * A word of the answer as a hint shows it: its letters invisible, on one block, off-white
 * or, once the typed word has as many letters, shaded by `tone`.
 */
function Shape({ word, tone = null, className = "" }: { word: string; tone?: Tone | null; className?: string }) {
  return (
    <span className={`whitespace-pre ${className}`}>
      {(word.match(/[\p{L}\p{N}]+|[^\p{L}\p{N}]+/gu) ?? []).map((run, i) =>
        /[\p{L}\p{N}]/u.test(run) ? (
          <span key={i} className={`rounded-sm ${tone ? TONE[tone] : "bg-surface-2"}`}>
            {run}
          </span>
        ) : (
          run
        ),
      )}
    </span>
  );
}

/**
 * The hint for a typed answer: each word of the answer as an off-white block, in the
 * box's own monospace type (every letter as wide), behind the text box (`className`: the
 * box's padding and type, so the two line up). It tells how many words there are and how
 * many letters each has. The blocks follow the typing, not the answer: the typed text is laid out
 * here as the box lays it out, each typed word's block starting where that word does,
 * the word being typed keeping room for the whole word, and the words still to come
 * after it. So a word typed shorter or longer (a missing accent, a typo) moves nothing.
 * A typed word with the right number of letters shades its block: green when right,
 * yellow when one letter is off (in a longer word), red otherwise.
 */
export function Ghost({ target, typed, className }: { target: string; typed: string; className: string }) {
  const words = target.split(/\s+/).filter(Boolean);
  // Typed words and the spaces between them, as typed.
  const parts = typed.split(/(\s+)/).filter(Boolean);
  const open = typed !== "" && !/\s$/.test(typed);
  let k = 0;
  const laid = parts.map((part, i) => {
    if (/^\s/.test(part)) return part;
    const word = words[k++];
    if (!word) return <span key={i}>{part}</span>;
    // The word being typed: as wide as the typing or the whole word, whichever is wider.
    if (open && i === parts.length - 1) {
      return (
        <span key={i} className="inline-grid">
          <span className="[grid-area:1/1]">{part}</span>
          <Shape word={word} tone={toneOf(part, word)} className="[grid-area:1/1]" />
        </span>
      );
    }
    // A finished word: as wide as typed, so what follows sits where the box puts it, its
    // whole word's block running on past it from a zero-width cell. Stacked in one grid
    // cell rather than positioned, so the block keeps to the text's baseline.
    return (
      <span key={i} className="inline-grid">
        <span className="[grid-area:1/1]">{part}</span>
        <span className="w-0 [grid-area:1/1]">
          <Shape word={word} tone={toneOf(part, word)} />
        </span>
      </span>
    );
  });
  const rest = words.slice(k).flatMap((word, j) => [j > 0 || open ? " " : "", <Shape key={`rest-${j}`} word={word} />]);
  return (
    <div aria-hidden className={`pointer-events-none absolute text-transparent select-none ${className}`}>
      {/* One inline run, so the spaces between words survive a flex box. */}
      <span>
        {laid}
        {rest}
      </span>
    </div>
  );
}

/**
 * Shows or hides a typed answer's outline: an eye to show it, a struck-out eye to hide it,
 * over its label. Keeps the focus in the text box. `hidden` keeps its place, so the
 * boxes beside it don't move.
 */
function HintButton({
  on,
  onToggle,
  hidden = false,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  hidden?: boolean;
  /** Instead of "Hint" / "Hide hint" (a heard reading's "Show text" / "Hide text"). */
  label?: string;
}) {
  const { t } = useApp();
  const Icon = on ? EyeOffIcon : EyeIcon;
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={hidden}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onToggle}
      className={`flex w-16 shrink-0 flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-xs leading-tight font-bold text-accent hover:bg-surface-2 sm:w-20 ${
        hidden ? "invisible" : ""
      }`}
    >
      <Icon size={22} />
      {label ?? t(on ? "ex.hintHide" : "ex.hint")}
    </button>
  );
}

/** On-screen keys for Slovak letters most keyboards don't have (plain letters come from the keyboard). */
function SlovakKeys({
  label,
  onKey,
  disabled,
}: {
  label: string;
  onKey: (ch: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold text-muted">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {["á", "ä", "č", "ď", "é", "í", "ľ", "ĺ", "ň", "ó", "ô", "ŕ", "š", "ť", "ú", "ý", "ž"].map((ch) => (
          <button
            key={ch}
            type="button"
            disabled={disabled}
            // Keep the text box focused so the letter goes in at the cursor.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onKey(ch)}
            className="tile size-10 text-lg"
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Memorize rounds: how long the rows take to blur, and to clear again. */
const BLUR_MS = 250;

/** A new order for n rows in which every row's content moves somewhere else. */
function derangement(n: number): number[] {
  const start = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return start;
  for (;;) {
    const order = shuffle([...start]);
    if (order.every((v, i) => v !== i)) return order;
  }
}

/**
 * Writing practice: a few words to memorize. While studying, each meaning stands beside its
 * Slovak. Once the learner is ready (`studied`), the rows blur and clear again with the
 * meanings in a new order (so a word's place gives nothing away) and a box to type each
 * word in. The rows themselves stay put. `answer` holds the typed words in the order they
 * were dealt, whatever the rows show.
 */
export function MemorizeView({
  exercise,
  answer,
  setAnswer,
  locked,
  studied,
}: Props<MemorizeExercise> & { studied: boolean }) {
  const { t } = useApp();
  const words = exercise.words ?? [];
  const typed = Array.isArray(answer) ? (answer as string[]) : words.map(() => "");
  const [phase, setPhase] = useState<"study" | "hiding" | "write">(studied ? "write" : "study");
  const [order, setOrder] = useState(() => words.map((_, i) => i));
  // On or off as the learner last left it (on this device).
  const [hint, setHint] = useHint();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const focused = useRef(0);
  const caret = useRef<number | null>(null);

  // Ready: blur the rows, put the meanings in a new order while they're blurred, and let
  // them clear with the boxes in. At once with reduced motion. Once per round: a round
  // brought back already studied starts with its boxes.
  const started = useRef(studied);
  useEffect(() => {
    if (!studied || started.current) return;
    started.current = true;
    const reveal = () => {
      setOrder((current) => derangement(current.length).map((i) => current[i]));
      setPhase("write");
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const steps: [number, () => void][] = still
      ? [[0, reveal]]
      : [
          [0, () => setPhase("hiding")],
          [BLUR_MS, reveal],
        ];
    const timers = steps.map(([ms, run]) => setTimeout(run, ms));
    return () => {
      timers.forEach(clearTimeout);
      started.current = false;
    };
  }, [studied]);

  useEffect(() => {
    if (phase === "write" && !locked) inputs.current[order[0]]?.focus();
    // Only when the boxes first appear.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Accent keys type into the focused box, at its cursor.
  function insert(ch: string) {
    const i = focused.current;
    const el = inputs.current[i];
    const text = typed[i] ?? "";
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    caret.current = start + ch.length;
    setAnswer(typed.map((v, j) => (j === i ? text.slice(0, start) + ch + text.slice(end) : v)));
  }
  useLayoutEffect(() => {
    const el = inputs.current[focused.current];
    if (caret.current === null || !el) return;
    el.focus();
    el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  const marks = locked ? checkMemorized(words.map((w) => w.sk), typed) : null;
  // The heading and both sides of each row blur together, and clear with their new content.
  const haze = `transition-[filter,opacity] duration-[250ms] ${phase === "hiding" ? "opacity-60 blur-md select-none" : ""}`;
  return (
    // Every part keeps its size from studying to typing, so nothing jumps when the boxes
    // appear: both headings share one place (the taller sets its height), a word sits in a
    // box shaped like the input that replaces it, and the accent keys are there, unseen.
    <div className="space-y-6">
      <div className={`grid ${haze}`}>
        <div className={`[grid-area:1/1] ${phase === "write" ? "invisible" : ""}`}>
          <Title>{t("ex.memorize.title")}</Title>
          <p className="mt-2 text-muted">{t("ex.memorize.prompt")}</p>
        </div>
        <div className={`[grid-area:1/1] ${phase === "write" ? "" : "invisible"}`}>
          <Title>{t("ex.memorize.write")}</Title>
          <p className="mt-2 text-muted">{t("ex.memorize.accents")}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
      <HintButton on={hint} onToggle={() => setHint(!hint)} hidden={locked || phase !== "write"} />
      <ol className="min-w-0 flex-1 space-y-3">
        {order.map((i, place) => {
          const word = words[i];
          const mark = marks?.[i];
          // Rows are keyed by place, so a row stays where it is and only its content blurs
          // and clears, the new content coming into focus in place.
          return (
            <li
              key={place}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-3 rounded-xl border border-border bg-bg p-3"
            >
              <span className={`text-muted ${haze}`}>{word.en}</span>
              <div className={`min-w-0 ${haze}`}>
                {phase === "write" ? (
                  <>
                    <div className="relative">
                    {hint && (
                      <Ghost
                        target={word.sk}
                        typed={typed[i] ?? ""}
                        className="inset-[1.5px] flex items-center overflow-hidden px-3 font-mono text-lg whitespace-pre"
                      />
                    )}
                    <input
                      key={i}
                      ref={(el) => {
                        inputs.current[i] = el;
                      }}
                      value={typed[i] ?? ""}
                      onChange={(e) => setAnswer(typed.map((v, j) => (j === i ? e.target.value : v)))}
                      onFocus={() => {
                        focused.current = i;
                      }}
                      onKeyDown={(e) => {
                        // Enter goes to the next box; on the last one it checks (the player's key handler).
                        if (e.key !== "Enter") return;
                        const next = order[place + 1];
                        if (next === undefined) return;
                        e.preventDefault();
                        e.stopPropagation();
                        inputs.current[next]?.focus();
                      }}
                      disabled={locked}
                      lang="sk"
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      autoCorrect="off"
                      placeholder={hint ? undefined : t("ex.memorize.placeholder")}
                      aria-label={word.en}
                      data-mark={mark}
                      className={`relative h-12 w-full rounded-lg border-[1.5px] border-border-strong px-3 font-mono text-lg outline-none focus:border-accent data-[mark=accents]:border-gold data-[mark=exact]:border-ok data-[mark=wrong]:border-bad ${hint ? "bg-transparent" : "bg-bg"}`}
                    />
                    </div>
                    {mark && mark !== "exact" && <p className="mt-1 font-mono text-base font-semibold">{word.sk}</p>}
                  </>
                ) : (
                  <div
                    lang="sk"
                    className="flex h-12 items-center rounded-lg border-[1.5px] border-transparent px-3 font-mono text-lg font-semibold"
                  >
                    {word.sk}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      </div>
      <div className={phase === "write" ? "transition-opacity duration-300" : "invisible opacity-0"}>
        <SlovakKeys label={t("ex.accentKeys")} disabled={locked || phase !== "write"} onKey={insert} />
      </div>
    </div>
  );
}

export function MatchView({
  exercise,
  onResolve,
  locked,
}: {
  exercise: MatchExercise;
  onResolve: (r: Resolution) => void;
  locked: boolean;
}) {
  const { t } = useApp();
  const [left] = useState(() => shuffle(exercise.pairs.map((_, i) => i)));
  const [right] = useState(() => shuffle(exercise.pairs.map((_, i) => i)));
  const [pick, setPick] = useState<{ side: "sk" | "en"; index: number } | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ sk: number; en: number } | null>(null);

  function tap(side: "sk" | "en", index: number) {
    if (side === "sk") void playSlovak(exercise.pairs[index].sk);
    if (!pick || pick.side === side) {
      setPick({ side, index });
      return;
    }
    const sk = side === "sk" ? index : pick.index;
    const en = side === "en" ? index : pick.index;
    setPick(null);
    if (sk === en) {
      const next = [...matched, sk];
      setMatched(next);
      if (next.length === exercise.pairs.length) onResolve({ correct: true });
    } else {
      setWrong({ sk, en });
      setTimeout(() => setWrong(null), 500);
    }
  }

  function state(side: "sk" | "en", index: number) {
    if (matched.includes(index)) return "done";
    if (wrong && wrong[side] === index) return "wrong";
    if (pick?.side === side && pick.index === index) return "selected";
    return undefined;
  }

  return (
    <div className="space-y-8">
      <Title>{t("ex.match")}</Title>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {(["sk", "en"] as const).map((side) => (
          <div key={side} className="grid gap-3">
            {(side === "sk" ? left : right).map((i) => (
              <button
                key={i}
                type="button"
                disabled={locked || matched.includes(i)}
                onClick={() => tap(side, i)}
                data-state={state(side, i)}
                className={`tile min-h-14 px-3 py-2 text-base sm:text-lg ${
                  wrong && wrong[side] === i ? "animate-shake" : ""
                }`}
              >
                {exercise.pairs[i][side]}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * An answer's expected sentence, marked: forgiven slips and names in yellow, mistakes in
 * red. `className` sets the type (default: the feedback footer's).
 */
export function MarkedSentence({
  words,
  className = "text-lg font-semibold",
}: {
  words: MarkedWord[];
  className?: string;
}) {
  return (
    <p className={className}>
      {words.map(({ text, mark }, i) => {
        // Highlight the word itself, not the punctuation around it.
        const [, lead, core, trail] = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(text) ?? ["", "", text, ""];
        const look =
          mark === "bad"
            ? "rounded bg-bad/15 px-0.5 underline decoration-bad decoration-2 underline-offset-4"
            : mark === "soft"
              ? "rounded bg-gold/30 px-0.5"
              : undefined;
        return (
          <Fragment key={i}>
            {i > 0 && " "}
            {lead}
            <span className={look}>{core}</span>
            {trail}
          </Fragment>
        );
      })}
    </p>
  );
}

export function SpeakView({
  exercise,
  onResolve,
  locked,
}: {
  exercise: SpeakExercise;
  onResolve: (r: Resolution) => void;
  locked: boolean;
}) {
  const { t, authEnabled, user } = useApp();
  // Speech-to-text needs an account (it's paid per recording, /api/stt): a guest playing
  // A1's unit 1 is told so before speaking, not after, and skips it with "Can't speak now".
  const guest = authEnabled && !user;
  // Recordings go to ElevenLabs only once the learner has allowed it on this device
  // (lib/speech-consent): the first press asks.
  const consented = useSpeechConsent();
  const [asking, setAsking] = useState(false);
  // The mic stays open while the card waits for an answer, except while Slovak audio plays.
  const playing = useSlovakPlaying();
  const { recording, finishing, error: micError, level, deviceLabel, start, stop } = useRecorder(
    !locked && !playing && consented && !guest,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<MessageKey | null>(null);
  // A miss gets one more try, after hearing the sentence; the second answer counts.
  const [miss, setMiss] = useState<Resolution | null>(null);

  async function record() {
    if (recording) return stop();
    if (!speechAllowed()) {
      setAsking(true);
      return;
    }
    setError(null);
    setNotice(null);
    stopSlovak();
    const rec = await start();
    if (!rec) return;
    // Silence isn't a wrong answer: don't grade it, and don't pay for transcribing it.
    if (rec.silent) {
      setError(rec.deviceLabel ? t("ex.mic.silentFrom", { name: rec.deviceLabel }) : t("ex.mic.silent"));
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.append("audio", rec.audio);
      body.append("expected", exercise.sk);
      body.append("peak", rec.peak.toFixed(4));
      const res = await fetch("/api/stt", { method: "POST", body });
      const data = (await res.json()) as { text?: string };
      if (res.status === 429) {
        // Usage cap: not an error on the learner's side.
        setNotice("ex.mic.quota");
        return;
      }
      if (!res.ok) {
        setError(
          t(res.status === 401 ? "ex.mic.signIn" : res.status === 413 ? "ex.mic.tooLong" : "ex.mic.failed"),
        );
        return;
      }
      const heard = data.text ?? "";
      if (!heard) {
        setError(t("ex.mic.noWords"));
        return;
      }
      const result: Resolution = {
        ...checkSpoken(heard, exercise.sk, (word) => properNames.has(word)),
        solution: exercise.sk,
        heard,
      };
      if (!result.correct && !miss) {
        setMiss(result);
        void playSlovak(exercise.sk);
        return;
      }
      onResolve(result);
    } catch {
      setError(t("ex.mic.offline"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <Title>{t("ex.speak")}</Title>
      <div className="flex items-center gap-4">
        <AudioButton text={exercise.sk} autoPlay />
        <div>
          {miss?.words && !locked ? (
            <MarkedSentence words={miss.words} className="font-serif text-2xl font-medium" />
          ) : (
            <p className="font-serif text-2xl font-medium">{exercise.sk}</p>
          )}
          <p className="text-muted">{exercise.en}</p>
        </div>
      </div>
      {guest ? (
        <p className="rounded-2xl bg-surface p-4 font-semibold text-muted">
          {t("ex.mic.guest", { skip: t("lesson.cantSpeak") })}
        </p>
      ) : asking && !consented && !locked ? (
        // Before the first recording leaves the device: where it goes, and a yes or a not now
        // ("Can't speak now" in the footer skips the exercise either way).
        <div className="rounded-2xl border-[1.5px] border-border-strong p-4">
          <p className="font-semibold">{t("ex.mic.consent")}</p>
          <p className="mt-1 text-muted">{t("ex.mic.consentBody")}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setAsking(false)} className="btn btn-ghost">
              {t("ex.mic.consentLater")}
            </button>
            <button
              type="button"
              onClick={() => {
                allowSpeech();
                setAsking(false);
                void record();
              }}
              className="btn btn-ok"
            >
              {t("ex.mic.consentOk")}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={record}
          disabled={locked || busy || finishing}
          className={`btn btn-ghost h-20 w-full text-lg ${recording ? "!border-bad !text-bad" : ""}`}
        >
          <MicIcon size={30} className={recording ? "animate-pulse" : ""} />
          {t(busy || finishing ? "ex.mic.checking" : recording ? "ex.mic.stop" : "ex.mic.speak")}
        </button>
      )}
      {recording && (
        <div className="space-y-2">
          <div className="h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            <div
              className="h-full rounded-full bg-ok transition-[width] duration-75"
              style={{ width: `${Math.round(level * 100)}%` }}
            />
          </div>
          {deviceLabel && <p className="text-sm text-muted">{t("ex.mic.device", { name: deviceLabel })}</p>}
        </div>
      )}
      {miss && !locked && (
        <div className="rounded-2xl bg-bad-soft p-4 text-bad-dark">
          <p className="font-semibold">{t("ex.mic.tryAgain")}</p>
          <p className="text-sm font-semibold opacity-80">{t("lesson.weHeard", { text: miss.heard || "…" })}</p>
        </div>
      )}
      {(error ?? micError) && (
        <p className="font-bold text-bad">{error ?? (micError && t(micError))}</p>
      )}
      {notice && <p className="rounded-2xl bg-surface p-4 font-bold text-muted">{t(notice)}</p>}
    </div>
  );
}

/** Keys 1–n pick an option, counting in the order they're shown. */
function useNumberKeys(order: number[], setAnswer: (a: Answer) => void, locked: boolean) {
  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= order.length) setAnswer(order[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [order, setAnswer, locked]);
}
