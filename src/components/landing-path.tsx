import { kindIcon, zigzag } from "@/components/course-path";
import { LockIcon } from "@/components/icons";
import type { LessonKind } from "@/lib/course/types";

/** A lesson as the backdrop draws it. */
export type PathLesson = { title: string; kind: LessonKind };

/** How many lessons the backdrop shows as done, before the current one. */
const DONE = 4;

/** The gap between one lesson and the next, which a connector spans (px). */
const GAP = 48;

/**
 * How the path is seen. The plane: `tilt` (leaning back, deg), `turn` (in its own
 * plane, deg), `twist` (sideways, deg), `size`; its foot `across` px from the page's
 * centre and `height` % down the hero. The camera: `depth` (perspective, px) and where it
 * looks from (`cameraX`, `cameraY`, %). And `opacity`.
 */
export type PathView = {
  tilt: number;
  turn: number;
  twist: number;
  size: number;
  across: number;
  height: number;
  depth: number;
  cameraX: number;
  cameraY: number;
  opacity: number;
};

// Its foot a third of the way down, placed by the page's centre column (at the window's
// edge at 1440px, off it on narrower screens, so the title stays clear): tilted back,
// turned to climb to the right.
export const defaultView: PathView = {
  tilt: 58,
  turn: 54,
  twist: 0,
  size: 1.2,
  across: -735,
  height: 33,
  depth: 1600,
  cameraX: 30,
  cameraY: 60,
  opacity: 0.45,
};

/**
 * Behind the hero: the course path of /learn seen at an angle, its first lessons
 * climbing away from the window's left edge, over the title, towards the top right: done
 * ones green, then the current one, then locked ones, fading out. Unlike /learn, a
 * dashed, wiggly line joins each lesson to the next. Two-column heroes only (a phone's
 * stacked hero has no room above its title). Decorative: nothing in it can be tapped or
 * read aloud.
 */
export function PathBackdrop({ lessons, view = defaultView }: { lessons: PathLesson[]; view?: PathView }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden overflow-hidden select-none md:block"
      style={{ perspective: `${view.depth}px`, perspectiveOrigin: `${view.cameraX}% ${view.cameraY}%` }}
    >
      <ol
        className="absolute flex origin-bottom flex-col-reverse items-center [mask-image:linear-gradient(to_top,black_25%,transparent_95%)]"
        style={{
          gap: GAP,
          top: `${view.height}%`,
          left: `calc(50% + ${view.across}px)`,
          opacity: view.opacity,
          transform: `translateY(-100%) rotateX(${view.tilt}deg) rotateY(${view.twist}deg) rotateZ(${view.turn}deg) scale(${view.size})`,
        }}
      >
        {lessons.map((lesson, i) => {
          const state = i < DONE ? "done" : i === DONE ? "current" : "locked";
          const Icon = state === "locked" ? LockIcon : kindIcon[lesson.kind];
          const x = zigzag[i % zigzag.length];
          return (
            <li
              key={i}
              className="relative flex flex-col items-center gap-2 text-center"
              style={{ transform: `translateX(${x}px)` }}
            >
              {i + 1 < lessons.length && (
                <Connector dx={zigzag[(i + 1) % zigzag.length] - x} done={i < DONE} />
              )}
              <span
                className="grid size-[4.5rem] place-items-center rounded-full"
                style={
                  {
                    done: { background: "var(--ok)", color: "var(--bg)" },
                    current: {
                      background: "var(--lichen)",
                      color: "var(--text)",
                      boxShadow: "0 0 0 6px var(--bg), 0 0 0 7.5px var(--lichen)",
                    },
                    locked: { background: "var(--locked)", color: "var(--locked-dark)" },
                  }[state]
                }
              >
                <Icon size={state === "locked" ? 28 : 34} />
              </span>
              <span lang="sk" className="font-serif text-lg leading-tight whitespace-nowrap">
                {lesson.title}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * The dashed line from a lesson's circle up to the next lesson, `dx` px to the side,
 * in an S with a wiggle; green along the way already done.
 */
function Connector({ dx, done }: { dx: number; done: boolean }) {
  const h = GAP;
  const mid = dx / 2;
  return (
    <svg className="absolute bottom-full left-1/2 overflow-visible" width={1} height={h}>
      <path
        d={`M0 ${h} C14 ${h - 10} ${mid - 16} ${h / 2 + 12} ${mid} ${h / 2} S${dx + 14} 10 ${dx} 0`}
        fill="none"
        stroke={done ? "var(--ok)" : "var(--border-strong)"}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray="6 8"
      />
    </svg>
  );
}
