// Writing practice: dealing a writing lesson's memorize rounds from its word pool. Pure
// apart from the random draw, so the rules are easy to try out.
import type { CourseId } from "@/lib/course/courses";
import type { Exercise, Lesson, MemoWord } from "@/lib/course/types";

/** Memorize rounds: about this many letters to type a round (by course), in 2 to 5 words. */
const ROUND = { letters: 36, minWords: 2, maxWords: 5 };
const ROUND_LETTERS: Partial<Record<CourseId, number>> = { a1: 24, a2: 28 };
export const roundLetters = (course: CourseId) => ROUND_LETTERS[course] ?? ROUND.letters;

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
 * `deal` gives (a weighted order: see `weightedOrder` and `MemoWord.weight`). Each round
 * gets about the same typing, `letters`: more short words ("byt"), fewer long ones
 * ("Koľko máš rokov?"). Weight and length meet like this: each pick is the first word in
 * the order that keeps the round within a tenth over its letters, so the order decides
 * which words come and the letters only whether one fits now; a word that doesn't fit
 * keeps its place for the next round. Only a round still short of two words, with
 * nothing that fits, takes the next word anyway. A round closes once within a tenth
 * under. Rounds the pool can't fill with two words are left out.
 */
export function dealWords(lesson: Lesson, deal: number[], letters: number): Lesson {
  const pool = lesson.wordPool;
  if (!pool?.length) return lesson;
  const left = deal.map((i) => pool[i]);
  const round = () => {
    const words: MemoWord[] = [];
    let cost = 0;
    while (words.length < ROUND.maxWords && left.length) {
      let k = left.findIndex((w) => cost + typingCost(w.sk) <= letters * 1.1);
      if (k < 0) {
        if (words.length >= ROUND.minWords) break;
        k = 0;
      }
      const [word] = left.splice(k, 1);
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
