"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import { MicIcon, RepeatIcon, SpeakerIcon } from "@/components/icons";
import { TryIt, type Demo } from "@/components/landing-demo";
import { defaultView, PathBackdrop, type PathLesson } from "@/components/landing-path";
import { PathTuner } from "@/components/landing-path-tuner";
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
  path,
  reading,
  grammar,
  review,
  story,
  moreLessons,
  audio,
}: {
  demo: Demo;
  /** The first lessons, for the path drawn behind the hero. */
  path: PathLesson[];
  reading: ReadingSample;
  grammar: GrammarSample;
  review: ReviewSample;
  story: StoryFrame[];
  moreLessons: number;
  /** Every clip the page can play, fetched as it opens. */
  audio: string[];
}) {
  const { t } = useApp();
  // Fetched in the background from the start, in order and six at a time (a lesson takes
  // three: here everything is on screen at once), so a tap plays at once.
  useEffect(() => preloadLesson(audio, 6), [audio]);
  // `?tune`: sliders for the backdrop path's angle (a temporary tool, see landing-path-tuner).
  const tuning = useSyncExternalStore(noSubscription, () => /[?&]tune\b/.test(window.location.search), () => false);
  const [view, setView] = useState(defaultView);
  return (
    <>
      <SignedInRedirect to="/learn" />
      {tuning && <PathTuner view={view} onChange={setView} />}
      {/* The hero, over the path of /learn seen at an angle (from the window's left edge). */}
      <div className="relative overflow-hidden">
        <PathBackdrop lessons={path} view={view} />
        <section className="relative mx-auto grid max-w-5xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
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
            </div>
          </div>
          <TryIt demo={demo} />
        </section>
      </div>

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
      <StoryStrip frames={story} more={moreLessons} />
    </>
  );
}

/** For a value that never changes after the page loads (the address's `?tune`). */
const noSubscription = () => () => {};
