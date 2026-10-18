"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useApp } from "@/components/app-provider";
import { BoltIcon, MicIcon, SpeakerIcon } from "@/components/icons";
import { TryIt, type Demo } from "@/components/landing-demo";
import { SkillsBand, type GrammarSample, type ReadingSample, type ReviewSample } from "@/components/landing-skills";
import { CastRow, StoryStrip, type StoryFrame } from "@/components/landing-story";
import { SignedInRedirect } from "@/components/signed-in-redirect";
import { preloadLesson } from "@/lib/audio";
import { featuredEndorsement, type Endorsement } from "@/lib/endorsement";
import type { MessageKey } from "@/lib/i18n";

const features: { icon: typeof SpeakerIcon; title: MessageKey; body: MessageKey }[] = [
  { icon: SpeakerIcon, title: "landing.f1.title", body: "landing.f1.body" },
  { icon: MicIcon, title: "landing.f2.title", body: "landing.f2.body" },
  { icon: BoltIcon, title: "landing.f3.title", body: "landing.f3.body" },
];

export function Landing({
  demo,
  reading,
  grammar,
  review,
  story,
  moreLessons,
  audio,
}: {
  demo: Demo;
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
          </div>
        </div>
        <TryIt demo={demo} />
      </section>

      <SkillsBand reading={reading} grammar={grammar} review={review} />
      <StoryStrip frames={story} more={moreLessons} />
      <CastRow />

      <div className="mx-auto max-w-5xl px-4">
        <section className="grid gap-4 pb-20 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="card p-5">
              <Icon size={28} className="text-brand" />
              <h2 className="mt-3 text-lg">{t(title)}</h2>
              <p className="mt-1 text-muted">{t(body)}</p>
            </div>
          ))}
        </section>

        <section className="pb-20">
          <TeacherQuote endorsement={featuredEndorsement} />
        </section>
      </div>
    </>
  );
}

function TeacherQuote({ endorsement: e }: { endorsement: Endorsement }) {
  const { t } = useApp();
  // Academic titles like "Mgr." don't count towards the initials.
  const initials = e.name
    .split(" ")
    .filter((part) => !part.endsWith("."))
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  return (
    <figure className="card relative overflow-hidden p-6 sm:p-10">
      <span
        aria-hidden
        className="absolute -top-8 left-4 select-none text-[10rem] font-semibold leading-none text-brand-soft"
      >
        “
      </span>
      <p className="relative text-sm font-semibold text-brand">
        {t("landing.teachers")}
      </p>
      <blockquote className="relative mt-3 font-serif text-xl leading-relaxed sm:text-2xl">
        {t("endorsement.quote")}
      </blockquote>
      <figcaption className="relative mt-6 flex items-center gap-4">
        {e.photo ? (
          <Image src={e.photo} alt="" width={56} height={56} className="size-14 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center rounded-full bg-lichen text-lg font-semibold text-brand"
          >
            {initials}
          </span>
        )}
        <div>
          <p className="font-semibold">{e.name}</p>
          <p className="text-muted">
            {t("endorsement.role")} · {t("endorsement.affiliation")}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
