// Earlier exercises brought back into a lesson (November 2026; REWORK.md, part 4). The
// path used to leave old material behind: a word taught on a card and never used in a
// later lesson was 21 % of A1's single-word cards, 36 % of A2's, 51 % of B1's, and a missed
// exercise came back once, seconds later, and was forgotten. So a lesson now plays a few
// exercises of earlier lessons among its own, each with a label saying where it's from:
//
//   a vocabulary or grammar lesson   two: one from two to five lessons back, one from an
//                                     earlier unit
//   a unit's review lesson           four or five, from earlier units
//
// The lesson page carries about a dozen candidates, chosen from the course when it's built
// (./candidates). The device picks among them as the lesson starts: first the ones the
// learner got wrong (lib/misses), then by lot, and only from lessons the learner has done.
// Nothing in A1's unit 1, whose lessons have nothing behind them worth the room.
//
// A brought-back exercise is met material, so it may be played by ear (./by-ear) and a
// word form in it typed (./typing), as far as the lesson it's played in allows.
//
// Client-safe: no course content, only what it's given.
import type { Illustration } from "./illustrations";
import type { Exercise, Lesson } from "./types";

/** An exercise a lesson may bring back, as the lesson page carries it. */
export type Earlier = {
  /** The lesson it's from, and where that is ("Unit 2 · Lesson 3"), for its label. */
  lessonId: string;
  unit: number;
  lesson: number;
  /** As its own lesson plays it, in the learner's language. */
  exercise: Exercise;
  /** Its picture there, if it has one. */
  picture?: Illustration;
  /** From two to five lessons back, or from an earlier unit. */
  reach: "near" | "far";
  /**
   * Its share in the lot: 3 for an exercise with a word the course is about to drop (taught
   * on a card, and used for the last time in this exercise's lesson), 1 for any other.
   */
  weight: number;
};

/** An exercise's name across lessons, as misses are kept and candidates told apart. */
export const earlierKey = (lessonId: string, exerciseId: string) => `${lessonId}#${exerciseId}`;

/**
 * The kinds of exercise that come back: answered by picking, building or matching, and
 * whole without the lesson around them. Not a card, a text, a dictation or speaking.
 * (Matching can't be missed, but it's where many a word is used for the last time.)
 */
export function comesBack(ex: Exercise): boolean {
  return ex.type === "choice" || ex.type === "fill" || ex.type === "build" || ex.type === "match";
}

/**
 * How many earlier exercises a lesson takes: two in a vocabulary or grammar lesson; in a
 * review lesson five (four in a short one), about 30 % of it; none in a text or in
 * writing practice.
 */
export function takes(lesson: Pick<Lesson, "kind" | "exercises">): number {
  const kind = lesson.kind ?? "vocab";
  if (kind === "review") return lesson.exercises.length >= 13 ? 5 : 4;
  return kind === "vocab" || kind === "grammar" ? 2 : 0;
}

/**
 * Which candidates a lesson brings back this time, as their places in `candidates`, up to
 * `count`: only from lessons the learner has `done`; first the ones they `missed` (the
 * most often missed, then the latest), then by lot, by weight, from a reach not taken
 * yet where there is one, so an ordinary lesson gets one of each. Near ones come first in
 * the lesson.
 */
export function pickEarlier(
  candidates: Earlier[],
  count: number,
  missed: (key: string) => { at: number; n: number } | undefined,
  done: (lessonId: string) => boolean,
  random: () => number = Math.random,
): number[] {
  const open = candidates.map((c, at) => ({ c, at, miss: missed(earlierKey(c.lessonId, c.exercise.id)) })).filter(({ c }) => done(c.lessonId));
  const picked: typeof open = [];
  const take = (one: (typeof open)[number]) => {
    picked.push(one);
    open.splice(open.indexOf(one), 1);
  };
  const again = open.filter((o) => o.miss).sort((a, b) => b.miss!.n - a.miss!.n || b.miss!.at - a.miss!.at);
  for (const one of again) if (picked.length < count) take(one);
  while (picked.length < count && open.length) {
    const taken = new Set(picked.map((p) => p.c.reach));
    const fresh = open.filter((o) => !taken.has(o.c.reach));
    const pool = fresh.length ? fresh : open;
    let lot = random() * pool.reduce((sum, o) => sum + o.c.weight, 0);
    take(pool.find((o) => (lot -= o.c.weight) < 0) ?? pool[pool.length - 1]);
  }
  // Stable: among the same reach, the missed ones stay first.
  return picked.sort((a, b) => Number(a.c.reach === "far") - Number(b.c.reach === "far")).map((p) => p.at);
}

/**
 * Where `count` earlier exercises go in a lesson: the index each is put before, in
 * order. Spread through the lesson (two: about halfway and four fifths of the way in;
 * more: evenly), each right after a practice exercise, never between a teaching card and
 * its practice, none first, none last and no two together. Fewer than asked if they
 * don't fit.
 */
export function placeEarlier(exercises: Exercise[], count: number): number[] {
  const n = exercises.length;
  const places: number[] = [];
  for (let k = 0; k < count; k++) {
    const share = count <= 2 ? [0.45, 0.8][k] : (k + 1) / (count + 1);
    let at = Math.max(Math.ceil(n * share), (places.at(-1) ?? 0) + 1);
    while (at < n && (exercises[at - 1].type === "intro" || exercises[at - 1].type === "grammar")) at++;
    if (at >= n) break;
    places.push(at);
  }
  return places;
}

/**
 * A lesson with earlier exercises put in at `places` (as `placeEarlier` gives them), and
 * for each of its exercises the earlier one it is, if it is one.
 */
export function withEarlier<T extends Earlier>(
  lesson: Lesson,
  picked: T[],
  places: number[],
): { lesson: Lesson; origins: (T | undefined)[] } {
  if (!picked.length) return { lesson, origins: lesson.exercises.map(() => undefined) };
  const exercises: Exercise[] = [];
  const origins: (T | undefined)[] = [];
  lesson.exercises.forEach((ex, at) => {
    places.forEach((place, k) => {
      if (place !== at || !picked[k]) return;
      exercises.push(picked[k].exercise);
      origins.push(picked[k]);
    });
    exercises.push(ex);
    origins.push(undefined);
  });
  return { lesson: { ...lesson, exercises }, origins };
}
