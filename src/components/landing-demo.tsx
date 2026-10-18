"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/app-provider";
import type { Resolution } from "@/components/lesson/exercises";
import { Step } from "@/components/lesson/lesson-player";
import { playSlovak } from "@/lib/audio";
import type { Illustration } from "@/lib/course/illustrations";
import type { Exercise } from "@/lib/course/types";
import type { Locale } from "@/lib/i18n";

/** An exercise from a lesson in every native language, with its picture and its place in the course. */
export type Demo = { exercises: Record<Locale, Exercise>; picture: Illustration; level: string; unit: number };

/**
 * A real exercise to play on the landing page, as the lesson plays it: answer, Check,
 * hear the answer. Right, and Continue goes to the course; wrong, and it starts over.
 */
export function TryIt({ demo }: { demo: Demo }) {
  const { ready, t, locale } = useApp();
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Resolution | null>(null);
  const ex = demo.exercises[locale];
  // Not shuffled as a lesson does: the options as written, the right one last. Given as the
  // visit to restore, which is how Step takes an order (no answer yet).
  const order = ex.type === "choice" ? [...ex.options.keys()].filter((i) => i !== ex.answer).concat(ex.answer) : [];

  return (
    <div className="card overflow-hidden shadow-[0_12px_32px_rgba(31,30,27,0.07)]">
      <p className="flex justify-between gap-3 px-4 pt-4 text-sm font-semibold text-muted">
        <span>{t("landing.try.label")}</span>
        <span>
          {demo.level} · {t("path.unit", { n: demo.unit })}
        </span>
      </p>
      <Image
        src={demo.picture.src}
        width={demo.picture.width}
        height={demo.picture.height}
        alt=""
        unoptimized
        preload
        className="illustration mx-auto mt-2 h-auto max-h-52 w-auto max-w-full"
      />
      {/* Options are shuffled as the step mounts, so like the lesson it waits for hydration
          (the page itself stays hidden until then). */}
      {ready && (
        <Step
          key={attempt}
          exercise={ex}
          initial={{ answer: null, tiles: [], order, result: null }}
          frame="px-4"
          nav={null}
          nextLabel={result ? t(result.correct ? "landing.getStarted" : "landing.try.again") : undefined}
          onGraded={(r) => {
            setResult(r);
            // The lesson reads the answer out after Check.
            if (ex.type === "choice" && ex.optionsLang === "sk") void playSlovak(ex.options[ex.answer]);
          }}
          onNext={() => {
            if (result?.correct) router.push("/learn");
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
