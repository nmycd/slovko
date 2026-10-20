import type { Illustration } from "@/lib/course/illustrations";
import type { GrammarExercise, IntroExercise } from "@/lib/course/types";
import type { Locale } from "@/lib/i18n/locales";

// A model test (an experiment, October 2026; see DEBT.md): one long page of tasks shaped
// like a real exam's written part, with its items our own. Slovak text may underline a
// part with __two underscores__ on each side. Everything a learner reads in Slovak is
// either taught by the course (and points at the card that teaches it) or glossed.

/** A grammar card the item tests, "lessonId#exerciseId" (as an explanation's `ref`). */
export type Ref = string;

/** A word the course doesn't teach (from the book's glossary), as the text has it, and its meaning in our own words. */
export type Gloss = { sk: string; en: string };

/**
 * A gap to type. `answers`: every form accepted (the first one is the answer shown, and
 * the hint's outline). `anyOrder`: a list typed in any order, each part one of its forms.
 * `loose`: spaces don't count (a date: 3. 5. 1996 or 3.5.1996).
 */
export type Gap = { answers: string[]; anyOrder?: string[][]; loose?: boolean };

/** A sentence with a gap: `cue` (a person, in brackets) and `base` (the word to change) stand before it. */
export type GapItem = Gap & {
  before: string;
  after: string;
  cue?: string;
  base?: string;
  /** For a question about an underlined part: the sentence asked about. */
  sentence?: string;
  rule?: Ref;
  /** Shown solved, not counted (the exam's VZOR). */
  example?: true;
};

/** Pick one option. `nudge`: a hint in English; without one, the hint rules out a wrong option. */
export type ChoiceItem = {
  /** What's asked about: a Slovak line, a sign's lines, or a symbol. */
  stem?: string;
  sign?: string[];
  symbol?: string;
  options: string[];
  answer: number;
  rule?: Ref;
  nudge?: string;
  example?: true;
};

/** A sentence with two words to choose between, in `options`, standing between `before` and `after`. */
export type PickItem = { before: string; options: [string, string]; after: string; answer: number; rule?: Ref; nudge?: string; example?: true };

export type Notice = { letter: string; title: string; lines?: string[]; table?: { head: string[]; rows: string[][] } };

/** One adjective, three people or things to compare: each gets its plain, comparative or superlative form. */
export type CompareItem = {
  adjective: string;
  things: { label: string; value: string; answers: string[] }[];
  rules: Ref[];
  example?: true;
};

/** A form field to fill in from a text, and the sentence that has the answer. */
export type FormField = Gap & { label: string; sentence: number; given?: true; rule?: Ref };

/** Right (0), wrong (1) or not in the text (2), and the sentence that settles it, or comes nearest. */
export type TruthItem = { sk: string; answer: 0 | 1 | 2; sentence: number };

type SectionBase = {
  /** The exam's number: "I", "XII.A". */
  id: string;
  /** The task in Slovak, as the exam puts it, and in English. */
  task: string;
  taskEn: string;
  /** A name for the list of tasks beside the page, in English: "Past tense". */
  name: string;
  /** Words in this section the course doesn't teach. */
  glosses?: Gloss[];
};

export type Section = SectionBase &
  (
    | { kind: "notices"; notices: Notice[]; items: { sk: string; en: string; answer: string; example?: true }[] }
    | { kind: "questions"; items: GapItem[] }
    | { kind: "form"; text: string[]; fields: FormField[] }
    | { kind: "story"; items: GapItem[] }
    | { kind: "gaps"; items: GapItem[] }
    | { kind: "odd"; items: (ChoiceItem & { group: string })[] }
    | { kind: "compare"; note: string; items: CompareItem[] }
    | { kind: "pick"; items: PickItem[] }
    | { kind: "truth"; header: [string, string][]; text: string[]; items: TruthItem[] }
    | { kind: "choice"; items: ChoiceItem[] }
  );

export type ModelTest = {
  id: string;
  level: string;
  title: string;
  /** Minutes the exam gives the written part. */
  minutes: number;
  sections: Section[];
  /**
   * Words the automatic look-up gets wrong: a token (lowercase, as written) and the card
   * that teaches it, "lessonId#exerciseId", or null for no pointer.
   */
  pointers?: Record<string, Ref | null>;
  /** Words that point nowhere: names at a sentence's start (where a capital tells nothing), abbreviations. */
  names?: string[];
};

/** A card a test points at: where the course teaches it, and the card in each native language. */
export type TestCard = {
  /** The course's level, the unit and lesson numbers, the lesson's title, and the card's place in the lesson. */
  place: { level: string; unit: number; lesson: number; title: string; index: number; count: number };
  card: Record<Locale, IntroExercise | GrammarExercise>;
  /** The card's picture in its lesson, if it has one: shown as the lesson shows it. */
  picture?: Illustration;
};

/** What a test's page shows from the course (worked out on the server, ./resolve). */
export type TestCourseData = {
  /** The cards its items and words point at, by "lessonId#exerciseId". */
  cards: Record<Ref, TestCard>;
  /** A word as written (lowercase) → the card that teaches it. */
  words: Record<string, Ref>;
  /** Phrases the course teaches, as the test writes them (lowercase words, longest first): one link each. */
  phrases: { words: string[]; ref: Ref }[];
};
