"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useApp } from "@/components/app-provider";
import { GetTheAppLinks } from "@/components/get-the-app";
import { TryIt, type Demo } from "@/components/landing-demo";
import { LevelCheckBand } from "@/components/landing-check";
import { ExamBand, type ExamSheet } from "@/components/landing-exam";
import { LanguagesBand, type Showcase } from "@/components/landing-languages";
import { SkillsBand, type GrammarSample, type ReadingSample, type ReviewSample } from "@/components/landing-skills";
import { StoryStrip, type StoryFrame } from "@/components/landing-story";
import { SignedInRedirect } from "@/components/signed-in-redirect";
import { preloadLesson } from "@/lib/audio";
import type { Locale } from "@/lib/i18n";
import type { ExamSummary } from "@/lib/model-test/types";

export function Landing({
  demo,
  reading,
  grammar,
  review,
  showcases,
  exam,
  story,
  moreLessons,
  levelCheck,
  audio,
}: {
  demo: Demo;
  reading: ReadingSample;
  grammar: GrammarSample;
  review: ReviewSample;
  /** The languages band: an example from each native language's course. */
  showcases: Record<Locale, Showcase>;
  /** The exam band's sample result. */
  exam: ExamSheet;
  story: StoryFrame[];
  moreLessons: number;
  /** The free A1 level check, offered at the end. */
  levelCheck: ExamSummary;
  /** Every clip the page can play, fetched as it opens. */
  audio: string[];
}) {
  const { t } = useApp();
  // Fetched in the background from the start, in order and six at a time (a lesson takes
  // three: here everything is on screen at once), so a tap plays at once.
  useEffect(() => preloadLesson(audio, 6), [audio]);
  return (
    <>
      <SignedInRedirect to="/learn" />
      <section className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
        <div>
          <h1 className="text-4xl leading-tight tracking-tight sm:text-5xl">
            {t("landing.title")}
            <br />
            <span className="text-brand">Krok za krokom.</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted">{t("landing.subtitle")}</p>
          <div className="mt-8 flex flex-col gap-3 sm:max-w-xs">
            <Link href="/learn" className="btn">
              {t("landing.getStarted")}
            </Link>
            <Link href="/login" className="btn btn-ghost">
              {t("landing.haveAccount")}
            </Link>
            <GetTheAppLinks />
          </div>
        </div>
        <TryIt demo={demo} />
      </section>

      <SkillsBand reading={reading} grammar={grammar} review={review} />
      <LanguagesBand showcases={showcases} />
      <ExamBand sheet={exam} />
      <StoryStrip frames={story} more={moreLessons} />
      <LevelCheckBand check={levelCheck} />
    </>
  );
}
