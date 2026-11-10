// How much the course asks a learner to type, lesson by lesson (the owner, 2026-11-08):
// free writing is "inherently pain-inducing", so the start of the course is tuned down
// "to lure people in", but learners "will still need to write if they hope to pass the
// official exams", so typing comes in and keeps growing.
//
// - A1 units 1–2 (the free units): nothing typed in their lessons. A dictation is built
//   from word tiles as it's heard (`ListenExercise.distractors`), so it needs no
//   spelling cards (scripts/plan-spelling.ts places none there), and a word form is
//   always picked, never typed (`typingChance` 0).
// - From A1 unit 3: dictations are typed, with spelling cards before them, and a word
//   form the learner has met is typed by chance: 0.4 in unit 3's first lesson, rising
//   lesson by lesson to 1 in A2's last; B1 types every met form.
// - Writing lessons (`kind: "writing"`, optional) are all typing, in every unit.
//
// The validator holds content to it: a dictation in an untyped lesson needs its tiles.
// Word review follows it too: a learner who hasn't finished a lesson that types is asked
// nothing typed there (lib/review/session), told apart by lesson ids alone
// (`typingStartedById` in ./courses, which the validator checks against `typingStarted`).
import { FIRST_TYPED_UNIT } from "./courses";
import { courseLessons, courseUnits } from "./written";

export { FIRST_TYPED_UNIT };

/** A1's lessons before typing starts, writing lessons included (those are typed anyway). */
const untyped = new Set(
  courseUnits.a1.filter((u) => u.number < FIRST_TYPED_UNIT).flatMap((u) => u.lessons.map((l) => l.id)),
);

/** Whether a lesson's exercises may ask for typing: every lesson from A1 unit 3 on. */
export function typingStarted(lessonId: string): boolean {
  return !untyped.has(lessonId);
}

/**
 * How likely a met form is typed in each lesson (`TypedForm.chance`): 0 before typing
 * starts; 0.4 in A1 unit 3's first lesson, rising evenly lesson by lesson to 1 in A2's
 * last; 1 in any later course.
 */
export const typingChance: (lessonId: string) => number = (() => {
  const order = [...courseLessons("a1"), ...courseLessons("a2")].map((l) => l.id).filter(typingStarted);
  const at = new Map(order.map((id, i) => [id, i]));
  return (lessonId) => {
    if (!typingStarted(lessonId)) return 0;
    const i = at.get(lessonId);
    return i === undefined ? 1 : Math.round((0.4 + (0.6 * i) / Math.max(order.length - 1, 1)) * 1000) / 1000;
  };
})();
