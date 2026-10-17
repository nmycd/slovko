// Writing practice: dealing a writing lesson's memorize rounds from its word pool. Pure
// apart from the random draw, so the rules are easy to try out.
import type { CourseId } from "@/lib/course/courses";
import type { Exercise, Lesson, MemoWord } from "@/lib/course/types";

/** Memorize rounds: about this many letters to type a round (by course), in 2 to 5 words. */
const ROUND = { letters: 36, minWords: 2, maxWords: 5 };
const ROUND_LETTERS: Partial<Record<CourseId, number>> = { a1: 24, a2: 28 };
export const roundLetters = (course: CourseId) => ROUND_LETTERS[course] ?? ROUND.letters;

/** About this share of a writing lesson's dealt words come from before the previous writing lesson. */
export const OLDER_SHARE = 0.3;

/**
 * The indexes of `weights` in a random order where heavier ones tend to come first: taking
 * from the front draws without repeats, by weight (Efraimidis–Spirakis).
 */
export function weightedOrder(weights: number[], random: () => number = Math.random): number[] {
  return weights
    .map((w, i) => ({ i, key: random() ** (1 / w) }))
    .sort((a, b) => b.key - a.key)
    .map(({ i }) => i);
}

/** What a word costs to type: its letters and digits (spaces and punctuation aren't graded). */
export const typingCost = (text: string) => (text.match(/[\p{L}\p{N}]/gu) ?? []).length;

/**
 * A writing lesson with its memorize rounds' words, dealt from the pool in the order
 * `deal` gives (a weighted order, see `weightedOrder`), as two lines: the lesson's own
 * words, and the older ones (those with a `weight`, 1/d back). Each pick comes from the
 * older line with chance `OLDER_SHARE`, else from the lesson's own, so about that share
 * of every lesson after the first is review, whatever the pool sizes; within the older
 * line the order keeps their 1/d shape. Each round gets about the same typing, `letters`:
 * more short words ("byt"), fewer long ones ("Koľko máš rokov?"). A pick is the first word
 * in its line that keeps the round within a tenth over its letters (or, if none does, in
 * the other line), so a word that doesn't fit keeps its place for the next round. Only a
 * round still short of two words, with nothing that fits, takes the next word anyway. A
 * round closes once within a tenth under. Rounds the pool can't fill with two words are
 * left out.
 */
export function dealWords(lesson: Lesson, deal: number[], letters: number, random: () => number = Math.random): Lesson {
  const pool = lesson.wordPool;
  if (!pool?.length) return lesson;
  const dealt = deal.map((i) => pool[i]);
  const own = dealt.filter((w) => w.weight === undefined);
  const older = dealt.filter((w) => w.weight !== undefined);
  const round = () => {
    const words: MemoWord[] = [];
    let cost = 0;
    const fit = (line: MemoWord[]) => line.findIndex((w) => cost + typingCost(w.sk) <= letters * 1.1);
    while (words.length < ROUND.maxWords && (own.length || older.length)) {
      const first = random() < OLDER_SHARE ? older : own;
      const second = first === older ? own : older;
      let line = first;
      let k = fit(first);
      if (k < 0) {
        line = second;
        k = fit(second);
      }
      if (k < 0) {
        if (words.length >= ROUND.minWords) break;
        line = first.length ? first : second;
        k = 0;
      }
      const [word] = line.splice(k, 1);
      words.push(word);
      cost += typingCost(word.sk);
      if (words.length >= ROUND.minWords && cost >= letters * 0.9) break;
    }
    return words;
  };
  return {
    ...lesson,
    exercises: lesson.exercises.flatMap((ex): Exercise[] => {
      if (ex.type !== "memorize") return [ex];
      const words = round();
      return words.length >= ROUND.minWords ? [{ ...ex, words }] : [];
    }),
  };
}
