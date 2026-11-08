// Word-order tiles show in lowercase: a capitalised tile would give the first word of
// the sentence away. Names keep their capital ("Emma", "Košice", "Slovakia"). A name
// is a word the course never writes in lowercase ("Ahoj" is lowercase elsewhere, so
// it's a common word) and that it capitalises in the middle of a sentence, in this or
// another form ("v Bratislave" makes "Bratislava" a name; "Koľko", only ever at a
// sentence start, isn't one). Also names: the course's list of names (./names), which
// covers a name only ever seen first ("Martin je učiteľ…"); English "I", titles,
// months and weekdays; and a wrong tile made from a name ("Словенії" beside
// "Словаччини"). Worked out per language as the course loads.
import { toTiles } from "@/lib/answers";
import { properNames } from "./names";
import type { Exercise, Lesson } from "./types";

/** Every string in a value, however deep (an exercise's prompt, answers, table cells…). */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

/** English writes these with a capital anywhere ("in May", though "you may"). */
const englishCapitals = new Set(
  "Mr Mrs Ms Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December".split(
    " ",
  ),
);

/** Letters two words share at the start. */
function sharedStart(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n++;
  return n;
}

type Names = {
  isName: (word: string) => boolean;
  /** Never written in lowercase (a name, or a word only ever seen first). */
  uncased: (word: string) => boolean;
};

/** A run of text between spaces, as names are told by it. */
type Token = {
  /** The word in it, without the quotes, brackets or stops around it. */
  word: string;
  /** The word starts in lowercase. */
  lower: boolean;
  /** The token starts with a capital (not a quote, bold or a bracket around the word). */
  capital: boolean;
  /** It ends a sentence: the next token starts one. */
  ends: boolean;
};

function readToken(token: string): Token {
  const word = token.replace(/^\P{L}+|[^\p{L}'’]+$/gu, "");
  return { word, lower: /^\p{Ll}/u.test(word), capital: /^\p{Lu}/u.test(token), ends: /[.!?…:—–/-]\P{L}*$/u.test(token) };
}

type Words = { lowercase: string[]; midSentence: string[] };

/**
 * Each lesson's words written in lowercase, and those capitalised mid-sentence, read once:
 * a later course's names read every lesson before it again (A1's three times), and this
 * reading was most of the time a server took to load the course (2026-11-06).
 */
const lessonWords = new WeakMap<Lesson, Words>();

function wordsOf(lesson: Lesson, read: (token: string) => Token): Words {
  let words = lessonWords.get(lesson);
  if (!words) {
    const lowercase = new Set<string>();
    const midSentence = new Set<string>();
    for (const text of strings(lesson.exercises)) {
      let start = true;
      for (const token of text.split(/\s+/)) {
        const t = read(token);
        if (t.lower) lowercase.add(t.word);
        // Mid-sentence, and the word itself: not quoted, bold or in brackets, which
        // explanations do to any word ("say „Dobrý deň“").
        else if (t.capital && !start) midSentence.add(t.word);
        start = t.ends;
      }
    }
    words = { lowercase: [...lowercase], midSentence: [...midSentence] };
    lessonWords.set(lesson, words);
  }
  return words;
}

/** Tests for names (see above). */
export function namesIn(lessons: Lesson[]): Names {
  // The same token turns up again and again (334,000 in English's lessons, 54,000 unlike).
  const tokens = new Map<string, Token>();
  const read = (token: string) => {
    let t = tokens.get(token);
    if (!t) tokens.set(token, (t = readToken(token)));
    return t;
  };
  const lowercase = new Set<string>();
  const midSentence = new Set<string>();
  for (const lesson of lessons) {
    const words = wordsOf(lesson, read);
    for (const word of words.lowercase) lowercase.add(word);
    for (const word of words.midSentence) midSentence.add(word);
  }
  const uncased = (word: string) => /^\p{Lu}/u.test(word) && !lowercase.has(word.toLocaleLowerCase());
  const names = [...midSentence].filter(uncased);
  const isName = (word: string) => {
    if (/^I(['’]\p{L}+)?$/u.test(word) || englishCapitals.has(word)) return true; // I, I'm, I'll
    if (!uncased(word)) return false;
    if (properNames.has(word.toLocaleLowerCase())) return true;
    // The same name in another form: Bratislava ~ Bratislave, Marek ~ Marekovi, Emma ~
    // Emmin; but not Nemala ~ Nemka, only three letters alike.
    return names.some((name) => {
      const shared = sharedStart(word, name);
      const shorter = Math.min(word.length, name.length);
      return (shared >= 4 && shared >= shorter - 2) || (shared >= 3 && shared >= shorter - 1);
    });
  };
  return { isName, uncased };
}

/**
 * A word-order exercise, or a dictation built from tiles, with its name tiles marked (see
 * `BuildExercise.keepCase`).
 */
export function withTileCase(ex: Exercise, { isName, uncased }: Names): Exercise {
  if (ex.type !== "build" && !(ex.type === "listen" && ex.distractors)) return ex;
  const [answer, distractors] = ex.type === "build" ? [ex.answers[0], ex.distractors] : [ex.sk, ex.distractors ?? []];
  // "Tomáš's" keeps its capital when "Tomáš" does.
  const name = (tile: string) => isName(tile) || isName(tile.split(/['’]/)[0]);
  const named = toTiles(answer).filter(name);
  // A wrong tile made from one of them: "Словенії" for "Словаччини".
  const variant = (tile: string) => uncased(tile) && named.some((n) => sharedStart(tile, n) >= 4);
  const keepCase = [...new Set([...named, ...distractors.filter((d) => name(d) || variant(d))])];
  return keepCase.length ? { ...ex, keepCase } : ex;
}
