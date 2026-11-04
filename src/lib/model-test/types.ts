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

/**
 * A sentence with a gap: `cue` (a person, in brackets) and `base` (the word to change) stand
 * before it; in a dialogue, `who` says the line, named at its start.
 */
export type GapItem = Gap & {
  before: string;
  after: string;
  cue?: string;
  who?: string;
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

/**
 * Who says a line of a recording: the course's own voice (a man's), or one of the two
 * women's voices. Women speak in the second, but Emma and Lucia keep the voices the course
 * gives them (lib/course/cast `ANCHORED`: Emma the second, Lucia the third), which
 * `model-test:check` enforces.
 */
export type Voice = "main" | "second" | "third";

/** A line of a recording: what's said, the name the transcript gives its speaker (none for an announcement), and the voice. */
export type Line = { sk: string; who?: string; voice?: Voice };

/**
 * What a listening item plays, line after line. Its text is hidden until the task is
 * checked; in exam mode it plays at most twice.
 */
export type Recording = Line[];

/** A recording and a label to match it with (a letter of `options`). */
export type MatchClip = { recording: Recording; answer: string; example?: true };

/** A short recording and the questions on it, each answered with a word or a number typed in its gap. */
export type GapClip = { letter: string; recording: Recording; items: GapItem[] };

/** A statement about a recording: true (0) or false (1), and the line that settles it. */
export type HeardItem = { sk: string; answer: 0 | 1; line: number; example?: true };

/** A writing task's points, each a thing to check in your own text (in English, translated by `instruction`). */
export type Criterion = { en: string; points: number };

type SectionBase = {
  /** The exam's number: "I", "XII.A"; unique in the test (a test in parts: "R1", "L1", "W1"). */
  id: string;
  /** The number the exam shows, when it isn't `id` ("1" for "R1"). */
  label?: string;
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
    /** A text (an e-mail: `header`; a dialogue: `speakers`), and questions on it with one answer each. */
    | {
        kind: "read";
        header?: [string, string][];
        text: string[];
        speakers?: (string | null)[];
        items: (ChoiceItem & { sentence: number })[];
      }
    /** Recordings, each matched to one of `options` (more options than recordings). */
    | { kind: "listen-match"; options: { letter: string; text: string }[]; items: MatchClip[] }
    /** Recordings, and questions on each answered by typing a word or a number. */
    | { kind: "listen-gaps"; clips: GapClip[] }
    /** Short recordings, each with the line that fits after it. */
    | { kind: "listen-choice"; items: (ChoiceItem & { recording: Recording })[] }
    /** One recording, and statements on it, true or false. */
    | { kind: "listen-truth"; recording: Recording; items: HeardItem[] }
    /** One longer recording, and questions on it with one answer each, in the order it answers them. */
    | { kind: "listen-questions"; recording: Recording; items: (ChoiceItem & { line?: number })[] }
    /**
     * Write a text: describe a picture, or answer an e-mail. Marked by the learner against
     * `criteria` (their points add up to the task's), with `model` to compare: no machine
     * marks it.
     */
    | {
        kind: "write";
        /** Words, at least and at most; or at least, alone. */
        words: [number, number] | [number];
        /** A course picture to describe ("lessonId#exerciseId", as in illustrations.json). */
        picture?: string;
        /** The e-mail to answer: its header and text. */
        mail?: { header: [string, string][]; text: string[] };
        /** The questions or points the text must answer, in Slovak. */
        prompts: string[];
        /** How the answer starts, written in already ("Na obrázku"). */
        start?: string;
        criteria: Criterion[];
        /** A model answer, a sentence per item. */
        model: string[];
      }
  );

/** A part of an exam with its own time: "Čítanie s porozumením a gramatika", 30 minutes. */
export type Part = {
  id: string;
  /** As the exam heads it, in Slovak, and in English. */
  title: string;
  titleEn: string;
  minutes: number;
  /** Its sections, by id, in order. */
  sections: string[];
};

export type ModelTest = {
  id: string;
  level: string;
  title: string;
  /** Minutes the exam gives the written part (a test in `parts`: their sum). */
  minutes: number;
  /** An exam in timed parts, each on a page of its own (and in exam mode, timed). Without them, one page. */
  parts?: Part[];
  /** Not approved yet: dev-mode accounts only, marked Draft. */
  draft?: boolean;
  /**
   * A level with no official exam (A1): the test checks the level in the shape of the
   * exams, and its page and result say so instead of naming the official format and what
   * exam centres ask for.
   */
  levelCheck?: true;
  /** Open to everyone, signed in or not, without the course (A1's level check, the owner's call of 2026-11-04). */
  free?: true;
  sections: Section[];
  /**
   * Words the automatic look-up gets wrong: a token (lowercase, as written) and the card
   * that teaches it, "lessonId#exerciseId", or null for no pointer.
   */
  pointers?: Record<string, Ref | null>;
  /** Words that point nowhere: names at a sentence's start (where a capital tells nothing), abbreviations. */
  names?: string[];
};

/** A test as a course's path lists it at its end (course-path's exam section): enough to show it, light. */
export type ExamSummary = {
  id: string;
  title: string;
  /** Its timed parts (0: one page, the older model test). */
  parts: number;
  minutes: number;
  points: number;
  /** Not approved yet: shown in dev mode only. */
  draft: boolean;
  /** The one-page model test (/test/a2), an experiment: dev mode only. */
  experiment: boolean;
  /** Open to everyone, without the course. */
  free: boolean;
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

/** Where a card is taught (TestCard's `place`). */
export type CardPlace = TestCard["place"];

/** A card in one native language, as /api/test-card serves it when the page opens it. */
export type LocaleCard = { place: CardPlace; card: IntroExercise | GrammarExercise; picture?: Illustration };

/**
 * What a test's page gets from the server, light: the words and phrases that link, where
 * each card is taught, and only the cards its tasks' rules name in full (their titles are
 * on the page). Every other card, and the labels the words show on hover, come from
 * /api/test-card in the learner's language when needed.
 */
export type TestPageData = Omit<TestCourseData, "cards"> & {
  /** The cards of the tasks' rules, in every native language. */
  cards: Record<Ref, TestCard>;
  /** Where every card a word or phrase points at is taught. */
  places: Record<Ref, CardPlace>;
  /** The pictures writing tasks describe, by their key ("lessonId#exerciseId"). */
  pictures: Record<string, Illustration>;
};
