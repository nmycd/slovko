"use client";

import Image from "next/image";
import { useApp } from "@/components/app-provider";
import { SpeakerIcon } from "@/components/icons";
import { playSlovak } from "@/lib/audio";
import type { Illustration } from "@/lib/course/illustrations";
import type { MessageKey } from "@/lib/i18n";

/** A frame of the story strip: a lesson picture, its exercise's Slovak and our caption. */
export type StoryFrame = {
  /** The teaching card the picture and the Slovak come from ("lessonId#exerciseId"). */
  key: string;
  level: string;
  unit: number;
  sk: string;
  picture: Illustration;
  caption: MessageKey;
};

/**
 * Emma and her friends across the course, A1's first lesson to late A2. The last frame
 * is half hidden behind how many lessons are left. Phones and tablets swipe through one
 * strip, the next frame peeking in; wide screens show two rows of four, A1 above A2, out
 * of the page column to the window's width (as the "What's inside" pages above).
 */
export function StoryStrip({ frames, more }: { frames: StoryFrame[]; more: number }) {
  const { t } = useApp();
  return (
    <section className="py-12 sm:py-20">
      <div className="mx-auto max-w-5xl px-4">
        <p className="text-sm font-semibold text-brand">{t("landing.story.eyebrow")}</p>
        <h2 className="mt-2 max-w-2xl text-3xl leading-tight sm:text-4xl">{t("landing.story.title")}</h2>
        <p className="mt-3 max-w-2xl text-lg text-muted">{t("landing.story.body")}</p>
      </div>
      <ol className="mt-8 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12 lg:overflow-visible lg:px-8 xl:gap-x-8 xl:px-12">
        {frames.map((frame, i) => (
          <li key={frame.key} className="w-[78%] shrink-0 snap-start sm:w-[42%] lg:w-auto">
            <Frame frame={frame} more={i === frames.length - 1 ? more : undefined} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** `more`: the last frame, faded out under "…and N more lessons". */
function Frame({ frame, more }: { frame: StoryFrame; more?: number }) {
  const { t } = useApp();
  const last = more !== undefined;
  return (
    <figure>
      <div className="relative">
        <Image
          src={frame.picture.src}
          width={frame.picture.width}
          height={frame.picture.height}
          alt=""
          unoptimized
          className={`illustration h-auto w-full ${
            last ? "[mask-image:linear-gradient(to_right,black,transparent_70%)]" : ""
          }`}
        />
        {last && (
          <p className="absolute inset-y-0 right-0 flex w-3/5 items-center justify-center text-center font-serif text-xl leading-snug font-medium text-brand xl:text-2xl">
            {t("landing.story.more", { n: more })}
          </p>
        )}
      </div>
      <figcaption className="mt-3">
        <p className="text-xs font-semibold text-muted">
          {frame.level} · {t("path.unit", { n: frame.unit })}
        </p>
        <p className="mt-1.5 flex items-start gap-2">
          <button
            type="button"
            onClick={() => playSlovak(frame.sk)}
            aria-label={t("audio.play", { text: frame.sk })}
            className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-border-strong bg-surface text-brand transition-colors hover:bg-surface-2"
          >
            <SpeakerIcon size={15} />
          </button>
          <span lang="sk" className="font-serif text-lg leading-snug font-medium">
            {frame.sk}
          </span>
        </p>
        <p className="mt-1.5 text-muted">{t(frame.caption)}</p>
      </figcaption>
    </figure>
  );
}

const cast: { name: string; photo: string; teaser: MessageKey }[] = [
  { name: "Emma", photo: "/landing/cast-emma.webp", teaser: "landing.cast.emma" },
  { name: "Lucia", photo: "/landing/cast-lucia.webp", teaser: "landing.cast.lucia" },
  { name: "Tomáš", photo: "/landing/cast-tomas.webp", teaser: "landing.cast.tomas" },
  { name: "Marek", photo: "/landing/cast-marek.webp", teaser: "landing.cast.marek" },
  { name: "pani Horváthová", photo: "/landing/cast-horvathova.webp", teaser: "landing.cast.horvathova" },
  { name: "pán Kováč", photo: "/landing/cast-kovac.webp", teaser: "landing.cast.kovac" },
];

/** The recurring cast, each a portrait cut from a lesson picture and a line on their story. */
export function CastRow() {
  const { t } = useApp();
  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 sm:pb-24">
      <h2 className="text-2xl sm:text-3xl">{t("landing.cast.title")}</h2>
      <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {cast.map((c) => (
          <li key={c.name} className="flex items-start gap-4">
            <Image
              src={c.photo}
              width={256}
              height={256}
              alt=""
              unoptimized
              className="illustration size-20 shrink-0 rounded-full ring-1 ring-border sm:size-24"
            />
            <div className="min-w-0 pt-1 sm:pt-2">
              <p lang="sk" className="font-serif text-lg font-medium">
                {c.name}
              </p>
              <p className="text-muted">{t(c.teaser)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
