"use client";

import { ChevronDownIcon } from "@/components/icons";

/** Narrow screens, where the picture sits above the exercise and the halves are big enough to tap. */
const NARROW = "(max-width: 63.99rem)";

/** What a tap on a step turns to: the step before, the one after (none: that side does nothing). */
export type Turn = { prev?: () => void; next?: () => void };

// What a tap in the step lands on that does something of its own: it does that, not turn.
const OWN = "button:not(:disabled), a, input, textarea, select, label, [role='button'], [tabindex], [data-no-turn]";

/**
 * Shows the half of the screen a tap turned with, grey for a tenth of a second: the whole
 * half is the button, not just the small arrow at its edge. Drawn over the page, so it
 * outlasts the exercise it turned from (the next one mounts at once).
 */
function flash(side: "prev" | "next", stage: HTMLElement) {
  const box = stage.getBoundingClientRect();
  const top = Math.max(0, box.top);
  const bottom = Math.min(window.innerHeight, box.bottom);
  if (bottom <= top) return;
  const half = document.createElement("div");
  Object.assign(half.style, {
    position: "fixed",
    top: `${top}px`,
    height: `${bottom - top}px`,
    left: side === "prev" ? "0" : "50%",
    width: "50%",
    background: "color-mix(in srgb, var(--text) 9%, transparent)",
    pointerEvents: "none",
    zIndex: "40",
    transition: "opacity 150ms ease",
  });
  document.body.append(half);
  window.setTimeout(() => {
    half.style.opacity = "0";
    window.setTimeout(() => half.remove(), 160);
  }, 100);
}

/** Turns to `side`, if there's somewhere to turn: with the half's flash. */
export function turnTo(side: "prev" | "next", turn: Turn, stage: HTMLElement | null) {
  const go = side === "prev" ? turn.prev : turn.next;
  if (!go) return;
  if (stage) flash(side, stage);
  go();
}

/**
 * On a narrow screen, a tap on a step's left or right half (a teaching card, a finished
 * exercise) turns to the step before or after it, unless it lands on something with its own tap (an audio
 * button, a sentence that plays, a word's meaning, a link). Answer tiles, disabled once
 * answered, let taps through to here (the step's class).
 */
export function turnOnTap(e: React.MouseEvent<HTMLElement>, turn: Turn) {
  if (!window.matchMedia(NARROW).matches) return;
  const target = e.target as Element | null;
  if (target?.closest?.(OWN)) return;
  turnTo(e.clientX < window.innerWidth / 2 ? "prev" : "next", turn, e.currentTarget);
}

/**
 * The small arrows at the screen's edges that say a step turns: narrow, as there's little room
 * beside a picture; the tap they stand for is the whole half (turnOnTap). Each in a column the
 * step's height, held at the screen's middle as a long card scrolls (sticky).
 */
export function TurnArrows({ turn, stage, labels }: { turn: Turn; stage: React.RefObject<HTMLElement | null>; labels: { prev: string; next: string } }) {
  const arrow = (side: "prev" | "next") => (
    <div className={`pointer-events-none absolute inset-y-0 z-10 lg:hidden ${side === "prev" ? "left-0" : "right-0"}`}>
      <button
        type="button"
        onClick={() => turnTo(side, turn, stage.current)}
        aria-label={labels[side]}
        title={labels[side]}
        data-scroll-tap
        className={`pointer-events-auto sticky top-[calc(50dvh-1.75rem)] grid h-14 w-4 place-items-center border border-border bg-surface/90 text-muted ${
          side === "prev" ? "rounded-r-lg border-l-0" : "rounded-l-lg border-r-0"
        }`}
      >
        <ChevronDownIcon size={14} className={side === "prev" ? "rotate-90" : "-rotate-90"} />
      </button>
    </div>
  );
  return (
    <>
      {turn.prev && arrow("prev")}
      {turn.next && arrow("next")}
    </>
  );
}
