"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/components/app-provider";
import { GrammarView, type Resolution } from "@/components/lesson/exercises";
import { Step } from "@/components/lesson/lesson-player";
import { playSlovak, preloadLesson } from "@/lib/audio";
import type { ChoiceExercise, FillExercise } from "@/lib/course/types";
import { locales, localeNames, type Locale, type MessageKey } from "@/lib/i18n";

/**
 * One native language's example: an exercise from its own course whose explanation and
 * grammar card speak to that language (src/lib/course/TRANSLATING.md), shown answered with
 * `wrong`, so the explanation is there at once.
 */
export type Showcase = {
  exercise: ChoiceExercise | FillExercise;
  wrong: number;
  /** The right answer as a wrong answer's feedback shows it (a fill's whole sentence). */
  solution: string;
  level: string;
  unit: number;
  /** The exercise's clips and its grammar card's, fetched when its tab opens. */
  audio: string[];
};

const notes: Record<Locale, MessageKey> = {
  en: "landing.langs.note.en",
  uk: "landing.langs.note.uk",
  ru: "landing.langs.note.ru",
  uz: "landing.langs.note.uz",
  ka: "landing.langs.note.ka",
};

/**
 * After the skills band: the same kind of exercise in each native language, each with the
 * explanation and grammar card its speakers get. The visitor's own language is open first.
 */
export function LanguagesBand({ showcases }: { showcases: Record<Locale, Showcase> }) {
  const { t, locale } = useApp();
  // The visitor's language until they pick another tab.
  const [picked, setPicked] = useState<Locale | null>(null);
  const tab = picked ?? locale;
  const shown = showcases[tab];
  useEffect(() => preloadLesson(shown.audio, 3), [shown]);

  return (
    <section className="py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4">
        <p className="text-sm font-semibold text-brand">{t("landing.langs.eyebrow")}</p>
        <h2 className="mt-2 max-w-2xl text-3xl leading-tight sm:text-4xl">{t("landing.langs.title")}</h2>
        <p className="mt-3 max-w-2xl text-lg text-muted">{t("landing.langs.body")}</p>

        <div role="tablist" aria-label={t("landing.langs.tabs")} className="mt-8 flex flex-wrap gap-2">
          {locales.map((code) => (
            <button
              key={code}
              type="button"
              role="tab"
              id={`langs-tab-${code}`}
              aria-selected={code === tab}
              aria-controls="langs-panel"
              lang={code}
              onClick={() => setPicked(code)}
              className={`rounded-full border px-4 py-2 font-semibold transition-colors ${
                code === tab
                  ? "border-brand bg-brand text-bg"
                  : "border-border-strong bg-bg text-text hover:bg-surface"
              }`}
            >
              {localeNames[code]}
            </button>
          ))}
        </div>
        <p className="mt-4 max-w-2xl text-muted">{t(notes[tab])}</p>

        <div
          role="tabpanel"
          id="langs-panel"
          aria-labelledby={`langs-tab-${tab}`}
          lang={tab}
          className="mt-6 grid items-start gap-6 md:grid-cols-2"
        >
          <Played key={tab} showcase={shown} />
          {/* Wide screens: the card the explanation links to, beside it (phones open it from "See the rule"). */}
          {shown.exercise.rule && (
            <div className="card hidden overflow-hidden shadow-[0_12px_32px_rgba(31,30,27,0.07)] md:block">
              {/* The lesson that teaches it ("Grammar" is the card's own label). */}
              <p className="flex justify-between gap-3 border-b border-border bg-surface px-4 py-3 text-sm font-semibold text-muted">
                <span lang="sk">{shown.exercise.rule.title}</span>
                <span>
                  {shown.exercise.rule.level ?? shown.level} · {t("path.unit", { n: shown.exercise.rule.unit })}
                </span>
              </p>
              <div className="p-4">
                <GrammarView exercise={shown.exercise.rule.card} />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * The exercise as a lesson plays it, first shown answered wrong (the explanation and "See
 * the rule" in its feedback), then the visitor's to answer: right, and Continue goes to the
 * course; wrong, and it starts over.
 */
function Played({ showcase }: { showcase: Showcase }) {
  const { ready, t } = useApp();
  const router = useRouter();
  const ex = showcase.exercise;
  // 0: shown answered wrong; then each of the visitor's own tries.
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Resolution | null>(null);
  // The options as written, the right one last, as the playable card at the top has them.
  const order = [...ex.options.keys()].filter((i) => i !== ex.answer).concat(ex.answer);
  const example: Resolution = { correct: false, solution: showcase.solution, why: ex.why, rule: ex.rule };

  return (
    <div className="card overflow-hidden shadow-[0_12px_32px_rgba(31,30,27,0.07)]">
      <p className="flex justify-between gap-3 px-4 pt-4 text-sm font-semibold text-muted">
        <span>{t(attempt === 0 ? "landing.langs.label" : "landing.try.label")}</span>
        <span>
          {showcase.level} · {t("path.unit", { n: showcase.unit })}
        </span>
      </p>
      {/* Like the playable card at the top, it waits for hydration: options are shuffled as a step mounts. */}
      {ready && (
        <Step
          key={attempt}
          exercise={ex}
          initial={
            attempt === 0
              ? { answer: showcase.wrong, tiles: [], order, result: example }
              : { answer: null, tiles: [], order, result: null }
          }
          frame="px-4"
          nav={null}
          nextLabel={
            attempt === 0
              ? t("landing.langs.yourself")
              : result
                ? t(result.correct ? "landing.getStarted" : "landing.try.again")
                : undefined
          }
          onGraded={(r) => {
            setResult(r);
            // The lesson reads the answer out after Check.
            if (ex.type === "fill" || ex.optionsLang === "sk") void playSlovak(showcase.solution);
          }}
          onNext={() => {
            if (attempt > 0 && result?.correct) router.push("/learn");
            else {
              setResult(null);
              setAttempt((n) => n + 1);
            }
          }}
        />
      )}
    </div>
  );
}
