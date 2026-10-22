"use client";

// Words of a Slovak text that point at the cards teaching them (graded reading's hint,
// as in the model test): the mouse over a word shows what its card teaches and where; a
// click or tap opens the card over the page. The page provides the cards (worked out on
// the server, lib/model-test/resolve `textPointers`) and what opening one does.
import { createContext, Fragment, useContext, useRef, useState } from "react";
import { useApp } from "@/components/app-provider";
import { stripMarkup } from "@/lib/course/helpers";
import type { Ref, TestCourseData } from "@/lib/model-test/types";

export type WordPointers = { data: TestCourseData; openCard: (ref: Ref) => void };

export const WordPointersContext = createContext<WordPointers | null>(null);

/** The page's word pointers, or null where there are none. */
export const useWordPointers = () => useContext(WordPointersContext);

/** Where a card is taught: "A1 · Unit 5 · Lesson 9". */
export function usePlace(data: TestCourseData, cardRef: Ref): string {
  const { t } = useApp();
  const { level, unit, lesson } = data.cards[cardRef].place;
  return `${level} · ${t("lesson.place", { unit, lesson })}`;
}

/** Text with each phrase the course teaches as one link ("Ako sa voláš?"), and each word it teaches as its own. */
export function PointedText({ text }: { text: string }) {
  const pointers = useWordPointers();
  if (!pointers) return text;
  const { data } = pointers;
  const parts = text.split(/(\p{L}+)/u); // separators at even places, words at odd ones
  const out: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i++) {
    const at = (k: number) => parts[i + 2 * k]?.toLocaleLowerCase("sk");
    const phrase =
      i % 2
        ? data.phrases.find((p) => p.words.every((w, k) => at(k) === w && (k === 0 || /^ +$/.test(parts[i + 2 * k - 1]))))
        : undefined;
    if (phrase) {
      const end = i + 2 * (phrase.words.length - 1);
      out.push(<PointerWord key={i} text={parts.slice(i, end + 1).join("")} cardRef={phrase.ref} />);
      i = end;
      continue;
    }
    const ref = i % 2 ? data.words[parts[i].toLocaleLowerCase("sk")] : undefined;
    out.push(ref ? <PointerWord key={i} text={parts[i]} cardRef={ref} /> : <Fragment key={i}>{parts[i]}</Fragment>);
  }
  return out;
}

/**
 * A word the course teaches: the card that teaches it opens over the page on a click or
 * tap (not the sentence's own click, which plays it); the mouse over it shows what the
 * card teaches and where.
 */
function PointerWord({ text, cardRef }: { text: string; cardRef: Ref }) {
  const pointers = useWordPointers()!;
  const { locale } = useApp();
  const place = usePlace(pointers.data, cardRef);
  const word = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState<"left" | "right" | null>(null);
  const card = pointers.data.cards[cardRef].card[locale];
  const label = card.type === "intro" ? `${stripMarkup(card.sk)} · ${stripMarkup(card.en)}` : card.title;
  return (
    <span
      ref={word}
      role="button"
      tabIndex={-1}
      onClick={(e) => {
        e.stopPropagation();
        pointers.openCard(cardRef);
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        const box = word.current?.getBoundingClientRect();
        setHover(box && box.left + 260 > window.innerWidth ? "left" : "right");
      }}
      onPointerLeave={() => setHover(null)}
      className="relative cursor-pointer rounded-sm decoration-muted decoration-dotted underline underline-offset-4 hover:bg-surface-2"
    >
      {text}
      {hover && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute bottom-full z-20 mb-1.5 w-max max-w-64 rounded-lg bg-text px-2.5 py-1.5 font-sans text-sm leading-snug font-medium whitespace-normal text-bg no-underline shadow-lg ${
            hover === "left" ? "right-0" : "left-0"
          }`}
        >
          {label}
          <span className="mt-0.5 block text-xs font-normal opacity-75">{place}</span>
        </span>
      )}
    </span>
  );
}
