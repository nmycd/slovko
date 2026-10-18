"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { useApp } from "@/components/app-provider";
import { GrammarView, ReadView, SpellView, type Answer } from "@/components/lesson/exercises";
import type { Illustration } from "@/lib/course/illustrations";
import type { GrammarExercise, ReadExercise, SpellExercise } from "@/lib/course/types";
import { HintScope } from "@/lib/hint-pref";
import type { Locale, MessageKey } from "@/lib/i18n";

/**
 * A reading text as it looks once checked with some questions missed: the sentences that
 * answer them are marked. `picked`: the option chosen for each question.
 */
export type ReadingSample = {
  exercises: Record<Locale, ReadExercise>;
  picked: number[];
  level: string;
  unit: number;
};

/** A grammar card with its picture. */
export type GrammarSample = {
  exercises: Record<Locale, GrammarExercise>;
  picture: Illustration;
  level: string;
  unit: number;
};

/**
 * A word review card that asks for the Slovak from the meaning, with the word's picture,
 * and `typed`: what's in the box to begin with.
 */
export type ReviewSample = {
  exercises: Record<Locale, SpellExercise>;
  picture: Illustration;
  typed: string;
  level: string;
  unit: number;
};

/**
 * Between the hero and the story: the course's exercises, each a live piece of a lesson
 * page, shown smaller and cut off at the bottom.
 */
export function SkillsBand({
  reading,
  grammar,
  review,
}: {
  reading: ReadingSample;
  grammar: GrammarSample;
  review: ReviewSample;
}) {
  const { t, locale } = useApp();
  return (
    <section className="bg-surface py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4">
        <p className="text-sm font-semibold text-brand">{t("landing.skills.eyebrow")}</p>
        <h2 className="mt-2 max-w-2xl text-3xl leading-tight sm:text-4xl">{t("landing.skills.title")}</h2>
        <p className="mt-3 max-w-2xl text-lg text-muted">{t("landing.skills.body")}</p>
      </div>
      {/* Wide screens: the three pages break out of the column to the window's width. */}
      <div className="mx-auto mt-10 grid max-w-5xl gap-x-6 gap-y-10 px-4 lg:max-w-none lg:grid-cols-3 lg:px-8 xl:gap-x-8 xl:px-12">
        <Panel
          label="path.kind.reading"
          place={`${reading.level} · ${t("path.unit", { n: reading.unit })}`}
          caption="landing.skills.reading.body"
        >
          <ReadView
            exercise={reading.exercises[locale]}
            order={[]}
            answer={reading.picked}
            setAnswer={() => {}}
            locked
          />
        </Panel>
        <Panel
          label="ex.grammar"
          place={`${grammar.level} · ${t("path.unit", { n: grammar.unit })}`}
          caption="landing.skills.grammar.body"
        >
          {/* As a phone shows a card with a picture: the picture above it. */}
          <Image
            src={grammar.picture.src}
            width={grammar.picture.width}
            height={grammar.picture.height}
            alt=""
            unoptimized
            className="illustration mx-auto mb-4 h-auto max-h-56 w-auto max-w-full"
          />
          <GrammarView exercise={grammar.exercises[locale]} />
        </Panel>
        <Panel
          label="review.title"
          place={`${review.level} · ${t("path.unit", { n: review.unit })}`}
          caption="landing.skills.review.body"
        >
          <ReviewCard review={review} />
        </Panel>
      </div>
    </section>
  );
}

/**
 * The review card half typed, with the hint on (its own, not the visitor's remembered
 * choice): the words' outlines show in the box, one already shaded. Still typable.
 */
function ReviewCard({ review }: { review: ReviewSample }) {
  const { locale } = useApp();
  const hint = useState(true);
  const [answer, setAnswer] = useState<Answer>(review.typed);
  return (
    <HintScope value={hint}>
      <Image
        src={review.picture.src}
        width={review.picture.width}
        height={review.picture.height}
        alt=""
        unoptimized
        className="illustration mx-auto mb-4 h-auto max-h-56 w-auto max-w-full"
      />
      <SpellView
        exercise={review.exercises[locale]}
        answer={answer}
        setAnswer={setAnswer}
        locked={false}
        autoFocus={false}
      />
    </HintScope>
  );
}

/** The width a lesson page is drawn at before it's scaled to its frame (rem). */
const PAGE_REM = 34;

/**
 * A lesson page in miniature: drawn about a phone's width (`PAGE_REM`), scaled to its
 * frame (`--s`; never past its own size, so a wide frame gets a wider page) and cut off at
 * the bottom. The frame keeps its proportions, so it shows as much of the page at any
 * width. Still live: what can be hovered, tapped or played still can.
 */
function Panel({
  label,
  place,
  caption,
  children,
}: {
  label: MessageKey;
  place: string;
  caption: MessageKey;
  children: React.ReactNode;
}) {
  const { t } = useApp();
  const frame = useRef<HTMLDivElement>(null);
  // The scale for the frame's width, kept as it resizes (the classes are the first guess).
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const fit = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      el.style.setProperty("--s", String(Math.min(1, el.clientWidth / (PAGE_REM * rem))));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <figure className="mx-auto w-full max-w-md lg:max-w-none">
      <div
        ref={frame}
        className="card flex aspect-[3/5] flex-col overflow-hidden shadow-[0_12px_32px_rgba(31,30,27,0.07)] [--s:0.7] lg:[--s:0.62]"
      >
        <p className="flex justify-between gap-3 border-b border-border bg-bg px-4 py-3 text-sm font-semibold text-muted">
          <span>{t(label)}</span>
          <span>{place}</span>
        </p>
        <div className="relative min-h-0 flex-1">
          {/* Scaling makes it a group of its own: the page colour goes inside it, for the
              pictures to blend into (.illustration). A page shorter than the frame sits in
              its middle, as a lesson centres a short exercise. */}
          <div
            className="absolute top-0 left-0 flex origin-top-left flex-col justify-center bg-bg p-4"
            style={{ width: "calc(100% / var(--s))", minHeight: "calc(100% / var(--s))", scale: "var(--s)" }}
          >
            {children}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bg to-transparent" />
        </div>
      </div>
      <figcaption className="mt-3 text-muted">{t(caption)}</figcaption>
    </figure>
  );
}
