"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useApp } from "@/components/app-provider";
import { GetTheAppLinks } from "@/components/get-the-app";
import { MicIcon, RepeatIcon, SpeakerIcon } from "@/components/icons";
import { TryIt, type Demo } from "@/components/landing-demo";
import { ExamBand, type ExamSheet } from "@/components/landing-exam";
import { SkillsBand, type GrammarSample, type ReadingSample, type ReviewSample } from "@/components/landing-skills";
import { StoryStrip, type StoryFrame } from "@/components/landing-story";
import { SignedInRedirect } from "@/components/signed-in-redirect";
import { preloadLesson } from "@/lib/audio";
import type { MessageKey } from "@/lib/i18n";

const features: { icon: typeof SpeakerIcon; title: MessageKey; body: MessageKey }[] = [
  { icon: SpeakerIcon, title: "landing.f1.title", body: "landing.f1.body" },
  { icon: MicIcon, title: "landing.f2.title", body: "landing.f2.body" },
  { icon: RepeatIcon, title: "landing.f3.title", body: "landing.f3.body" },
];

export function Landing({
  demo,
  reading,
  grammar,
  review,
  exam,
  story,
  moreLessons,
  audio,
}: {
  demo: Demo;
  reading: ReadingSample;
  grammar: GrammarSample;
  review: ReviewSample;
  /** The exam band's sample result. */
  exam: ExamSheet;
  story: StoryFrame[];
  moreLessons: number;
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

      <section className="mx-auto grid max-w-5xl gap-4 px-4 pb-14 sm:pb-20 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, body }) => (
          <div key={title} className="card p-5">
            <Icon size={28} className="text-brand" />
            <h2 className="mt-3 text-lg">{t(title)}</h2>
            <p className="mt-1 text-muted">{t(body)}</p>
          </div>
        ))}
      </section>

      <SkillsBand reading={reading} grammar={grammar} review={review} />
      <ExamBand sheet={exam} />
      <StoryStrip frames={story} more={moreLessons} />
    </>
  );
}
