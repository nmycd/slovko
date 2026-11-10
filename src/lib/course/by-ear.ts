// Exercises played by ear (November 2026; REWORK.md, part 3). Until then a learner heard
// Slovak without seeing it in under 2 % of the course's exercises, while the exams give
// listening 25 points of 70. Every sentence of the course has its clip, so an exercise
// already written can be played from the clip alone, with no new content:
//
//   choice    Slovak shown, the meaning picked     →  Slovak heard, the meaning picked
//   build-en  Slovak shown, the meaning built      →  Slovak heard, the meaning built
//   build-sk  the meaning shown, Slovak built      →  Slovak heard, built from the same tiles
//
// A word's form picked for a gap stays as it is: by ear it would add under 1 % and swap a
// grammar decision for a matter of hearing, and a form that would be typed is typed.
//
// Nothing here is typed: each kind is answered by tapping. Hearing without seeing is still
// harder than reading, and the course goes easy on a beginner (./typing; the owner,
// 2026-11-09: "not to burden people at the start", or they "get tilted and not come
// back"), so it fades in: none in A1's unit 1, then more with every lesson of A1, to its
// full share by A1's last lesson and in every course after (`earChance`).
//
// Which exercise goes by ear is the lesson player's call, lesson by lesson, like a typed
// word form (./typing, `typesForm`): by a coin flipped as the lesson starts, and only for
// what the learner has already seen and heard written down. Client-safe: no course
// content, only the lesson it's given.
import { typingStartedById, type CourseId } from "./courses";
import type { Exercise, Lesson } from "./types";

export type EarKind = "choice" | "build-en" | "build-sk";

/**
 * How likely an exercise that may go by ear does, at full strength: three in four, which
 * brings the share of exercises heard without their text from under 2 % to about 13 % of
 * a course, texts included (the target was 12–15 %; measured with the course as of
 * November 2026). A1 gets there by its last lesson (`earChance`).
 */
export const EAR_CHANCE = 0.75;

/** The first A1 unit with anything by ear; before it, only the dictations as written. */
export const EAR_FROM_UNIT = 2;

/**
 * How likely an exercise that may go by ear does in a given lesson (`Lesson.earChance`,
 * set as the course loads): 0 in A1 before `EAR_FROM_UNIT`; then rising evenly, lesson by
 * lesson, to `EAR_CHANCE` in A1's last; `EAR_CHANCE` in every later course. `at`: the
 * lesson's place among A1's lessons from `EAR_FROM_UNIT` on, counting from 0, and `of`,
 * how many those are.
 */
export function earChance(course: CourseId, unit: number, at: number, of: number): number {
  if (course !== "a1") return EAR_CHANCE;
  if (unit < EAR_FROM_UNIT) return 0;
  return Math.round(((EAR_CHANCE * (at + 1)) / Math.max(of, 1)) * 1000) / 1000;
}

/**
 * The by-ear kind an exercise could be played as, going by the exercise alone, or null.
 * Not a choice that has to be seen (`seen`, or a part of its Slovak in bold that the
 * question asks about), nor one that's by ear as written.
 */
export function earKind(ex: Exercise): EarKind | null {
  switch (ex.type) {
    case "choice":
      return ex.sk && ex.optionsLang === "en" && !ex.audioOnly && !ex.seen && !ex.sk.includes("**") ? "choice" : null;
    case "build":
      return ex.promptLang === "sk" ? "build-en" : "build-sk";
    default:
      return null;
  }
}

/**
 * Whether the exercise at `index` of a lesson is played by ear in this run, and as which
 * kind. `coin`: the exercise's own, 0–1, flipped once as the lesson starts (a second try
 * keeps it). By ear only once the learner has seen the words written: in a review lesson,
 * in the later half of any other, on a second try, or an exercise brought back from an
 * earlier lesson (`met`; ./earlier). In A1's first units, where the course goes easy
 * (./typing), only sentences built from tiles, as their dictations are.
 */
export function playedByEar(lesson: Lesson, index: number, retry: boolean, coin: number, met = false): EarKind | null {
  const ex = lesson.exercises[index];
  const kind = ex ? earKind(ex) : null;
  if (!kind || coin >= (lesson.earChance ?? 0)) return null;
  if (!typingStartedById(lesson.id) && kind !== "build-sk") return null;
  return retry || met || lesson.kind === "review" || index >= lesson.exercises.length / 2 ? kind : null;
}
