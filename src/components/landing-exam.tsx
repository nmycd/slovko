"use client";

import { useApp } from "@/components/app-provider";
import { CheckIcon } from "@/components/icons";
import type { MessageKey } from "@/lib/i18n";
import { instruction } from "@/lib/model-test/instructions";

/** A mock exam's parts as its result shows them, with the points a sample learner got. */
export type ExamSheet = {
  title: string;
  parts: { title: string; titleEn: string; right: number; total: number }[];
};

const points: MessageKey[] = ["landing.exam.point1", "landing.exam.point2", "landing.exam.point3"];

/**
 * Between the skills and the story: the courses aim at the A2 and B1 exams. On the left
 * (below the text on a phone), the end of a mock exam: a score for each part, and the
 * total against the line exam centres usually ask for (about two thirds).
 */
export function ExamBand({ sheet }: { sheet: ExamSheet }) {
  const { t } = useApp();
  return (
    <section className="bg-surface py-14 sm:py-20">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 md:grid-cols-2 md:gap-14">
        <div className="md:order-2">
          <p className="text-sm font-semibold text-brand">{t("landing.exam.eyebrow")}</p>
          <h2 className="mt-2 text-3xl leading-tight sm:text-4xl">{t("landing.exam.title")}</h2>
          <p className="mt-3 text-lg text-muted">{t("landing.exam.body")}</p>
          <ul className="mt-6 space-y-3">
            {points.map((key) => (
              <li key={key} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-ok-soft text-ok">
                  <CheckIcon size={16} />
                </span>
                <span>{t(key)}</span>
              </li>
            ))}
          </ul>
        </div>
        <figure className="md:order-1">
          <ResultSheet sheet={sheet} />
          <figcaption className="mt-3 text-muted">{t("landing.exam.caption")}</figcaption>
        </figure>
      </div>
    </section>
  );
}

/** Two thirds: the pass line marked on the total. */
const PASS = 2 / 3;

/** The result card as a mock exam ends: each part's points, then the total. */
function ResultSheet({ sheet }: { sheet: ExamSheet }) {
  const { locale } = useApp();
  const right = sheet.parts.reduce((n, p) => n + p.right, 0);
  const total = sheet.parts.reduce((n, p) => n + p.total, 0);
  return (
    <div className="card p-5 shadow-[0_12px_32px_rgba(31,30,27,0.07)] sm:p-6" lang="sk">
      <p className="text-sm font-semibold text-muted">{sheet.title}</p>
      <p className="mt-1 font-serif text-2xl">Výsledok</p>
      <ul className="mt-5 space-y-4">
        {sheet.parts.map((p) => (
          <li key={p.title}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0">
                <span className="block font-serif text-lg leading-snug">{p.title}</span>
                <span lang={locale} className="block text-sm text-muted">
                  {instruction(p.titleEn, locale)}
                </span>
              </span>
              <span className="shrink-0 font-semibold">
                {p.right} / {p.total}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-locked">
              <div className="h-full rounded-full bg-lichen" style={{ width: `${(p.right / p.total) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 border-t-2 border-border-strong pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-serif text-lg font-semibold">Spolu</span>
          <span className="text-2xl font-semibold text-brand">
            {right} / {total}
            <span className="ml-2 text-base font-normal text-muted">{Math.round((right / total) * 100)} %</span>
          </span>
        </div>
        {/* The total, with the pass line: a tick at two thirds. */}
        <div className="relative mt-2 h-3 rounded-full bg-locked">
          <div className="h-full rounded-full bg-brand" style={{ width: `${(right / total) * 100}%` }} />
          <span
            aria-hidden
            className="absolute -top-1 -bottom-1 w-0.5 rounded-full bg-text"
            style={{ left: `${PASS * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
