"use client";

import Link from "next/link";
import { useApp } from "@/components/app-provider";
import type { ExamSummary } from "@/lib/model-test/types";

/** The landing page's last word, for those who already know some Slovak: the free A1 level check. */
export function LevelCheckBand({ check }: { check: ExamSummary }) {
  const { t } = useApp();
  return (
    <section className="px-4 pb-14 sm:pb-20">
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-5 rounded-2xl border border-border-strong bg-surface p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-brand">{t("landing.check.badge")}</span>
            <span className="text-muted">
              {t("path.exams.meta", { parts: check.parts, minutes: check.minutes, points: check.points })}
            </span>
          </p>
          <h2 className="mt-3 text-2xl leading-snug sm:text-3xl">{t("landing.check.title")}</h2>
          <p className="mt-2 text-muted">{t("landing.check.body")}</p>
        </div>
        <Link href={`/test/${check.id}`} className="btn w-full shrink-0 md:w-auto">
          {t("landing.check.cta")}
        </Link>
      </div>
    </section>
  );
}
