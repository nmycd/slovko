// Course content model. Slovak text is always in `sk`, the learner's
// base language (English for now) in `en`.

/**
 * An exercise's name, unique in its lesson ("dobry-den", "choice-dovidenia"). Translation
 * keys, `ref`s, pictures and spelling cards point at exercises by it ("u1-l1#dobry-den"),
 * so exercises can be added, removed and reordered freely. It stays when the exercise
 * changes; `npm run course:ids` names new exercises (see AUTHORING.md, "Exercise ids").
 */
export type ExerciseId = string;

/** A new word or phrase shown on a teaching card. */
export type IntroExercise = {
  id: ExerciseId;
  type: "intro";
  sk: string;
  en: string;
  note?: string;
  /**
   * A card about a person: the form for the other gender, if Slovak has one
   * ("čašník" → "čašníčka", "Som chorá." → "Som chorý."). Shown on the card as
   * "For a woman: …" or "For a man: …".
   */
  otherGender?: { sk: string; gender: "m" | "f" };
  /**
   * A card that teaches two or more words at once ("chlieb a maslo", "víno, pivo a džús"):
   * each of them as the card has it, with its own meaning. Word review and writing
   * practice then take them one by one, not the card's text as one item; the card itself
   * shows as before. Not for a sentence or a set expression, which stays whole
   * ("Dámy a páni!", "Na jednej strane…, na druhej strane…"). See AUTHORING.md.
   */
  words?: { sk: string; en: string }[];
  /** Single nouns, added as the course loads from the word's tags: its gender, or plural only. */
  gender?: "m" | "f" | "n" | "plural";
};

/** Pick the right option. Slovak options get audio buttons. */
export type ChoiceExercise = {
  id: ExerciseId;
  type: "choice";
  question: string;
  /** Slovak phrase shown (and spoken) above the options. */
  sk?: string;
  /** Play `sk` without showing it until the answer is checked (a listening item). */
  audioOnly?: boolean;
  /**
   * The Slovak has to be seen: something read, not heard (a sign, a headline, an ad, an
   * e-mail, a text message, a form), or a question about how it's written or about a word
   * in it. Such a choice is never played by ear (./by-ear). See AUTHORING.md.
   */
  seen?: true;
  options: string[];
  optionsLang: "sk" | "en";
  answer: number;
  /** Shown after a wrong answer: why the answer is right, in a sentence or two (see AUTHORING.md). */
  why?: string;
  /** The grammar card `why` rests on, "lessonId#exerciseId", here or earlier. */
  ref?: string;
  /** `ref` looked up, as the course loads. */
  rule?: RuleCard;
};

/** A wrong tile of a word-order exercise, the answer's tile it competes with, and why that one is right. */
export type Trap = { wrong: string; right: string; why: string };

/** Build a sentence from word tiles. */
export type BuildExercise = {
  id: ExerciseId;
  type: "build";
  /** Sentence to translate, in `promptLang`. */
  prompt: string;
  promptLang: "sk" | "en";
  /** Accepted answers; the first one is shown as the correct solution and is split into tiles. */
  answers: string[];
  /** Extra wrong tiles mixed in. */
  distractors: string[];
  /**
   * Answer in Slovak only: the distractors that compete with one tile of the answer
   * (`wrong` "Bratislava" for `right` "Bratislave"), and `why` the right one is right,
   * shown when a learner uses the wrong one (see AUTHORING.md).
   */
  traps?: Trap[];
  /**
   * Tiles shown with their capital (names, "I"); the rest show in lowercase, so the
   * first word isn't given away. Filled in as the course loads (see ../tile-case).
   */
  keepCase?: string[];
};

/**
 * Type what you hear (a dictation), or, with `distractors`, build it from word tiles as
 * it's heard: how A1's first units play it, where nothing is typed (see ./typing).
 */
export type ListenExercise = {
  id: ExerciseId;
  type: "listen";
  sk: string;
  en: string;
  /**
   * Extra wrong tiles, one word each: the sentence is then built from its words and these
   * ("Tap what you hear"), not typed, and needs no spelling cards. Required before typing
   * starts (A1 units 1–2, writing lessons aside); words that sound close make good ones
   * (dobrý for dobré, máš for mám).
   */
  distractors?: string[];
  /** Tiles shown with their capital (names), as `BuildExercise.keepCase`. Filled in as the course loads. */
  keepCase?: string[];
};

/**
 * Hear one word and type it, so its spelling is practised before a typed sentence
 * needs it. Not written by hand: scripts/plan-spelling.ts places these (see ../spelling.ts),
 * with the id "spell-" and the word.
 */
export type SpellExercise = {
  id: ExerciseId;
  type: "spell";
  sk: string;
  /** The word's meaning, when an intro card teaches this exact form. */
  en?: string;
  /** Review only: ask for the Slovak from the meaning, with no audio until answered. */
  fromMeaning?: boolean;
};

/**
 * A word to memorize in writing practice: Slovak, and its meaning in the learner's language.
 * In a lesson's `wordPool`, a word taught before the previous writing lesson carries a
 * `weight` (1/d, d lessons back); the lesson's own words carry none.
 */
export type MemoWord = { sk: string; en: string; weight?: number };

/**
 * Writing practice only: memorize how a few words are spelled, then type each from its
 * meaning once the Slovak is hidden and the rows are shuffled. Written as a bare stub;
 * the words are dealt when the lesson starts, from the lesson's `wordPool`.
 */
export type MemorizeExercise = {
  id: ExerciseId;
  type: "memorize";
  /** Dealt by the lesson player. */
  words?: MemoWord[];
};

/** Tap matching pairs. */
export type MatchExercise = {
  id: ExerciseId;
  type: "match";
  pairs: { sk: string; en: string }[];
};

/** Say the phrase out loud (speech-to-text). */
export type SpeakExercise = {
  id: ExerciseId;
  type: "speak";
  sk: string;
  en: string;
};

/**
 * A grammar explanation card: a short rule, an optional table (e.g. a
 * conjugation) and voiced examples. In body, table cells and example `sk`,
 * wrap the part to highlight (usually an ending) in **double asterisks**:
 * "študent**ka**".
 */
/** A grammar card that an explanation points back to, and where it's taught (lesson numbers and title, its place in the lesson). */
export type RuleCard = {
  card: GrammarExercise;
  /** The card's course ("A1"), when it's another course than the explanation's. */
  level?: string;
  unit: number;
  lesson: number;
  title: string;
  index: number;
  count: number;
};

export type GrammarExercise = {
  id: ExerciseId;
  type: "grammar";
  title: string;
  /** 1–3 short paragraphs. */
  body: string[];
  table?: GrammarTable;
  /** Up to 4 example sentences; each gets an audio button. */
  examples?: { sk: string; en: string }[];
};

export type GrammarTable = {
  caption?: string;
  head?: string[];
  rows: string[][];
};

/** Pick the word that fills the gap. */
export type FillExercise = {
  id: ExerciseId;
  type: "fill";
  before: string;
  after: string;
  options: string[];
  answer: number;
  en: string;
  /** Shown after a wrong answer: why the answer is right, in a sentence or two (see AUTHORING.md). */
  why?: string;
  /** The grammar card `why` rests on, "lessonId#exerciseId", here or earlier. */
  ref?: string;
  /** `ref` looked up, as the course loads. */
  rule?: RuleCard;
  /** Added as the course loads, when the options are forms of one word (see `TypedForm`). */
  form?: TypedForm;
};

/**
 * A `fill` whose options are all forms of one word (the word table says so), so it can be
 * played typed: the word in brackets, the learner types the form, as exams ask
 * (November 2026: lesson-player's `typesForm`).
 */
export type TypedForm = {
  /** The word the options are forms of, as a dictionary gives it ("Tomáš", "pekný", "byť"). */
  base: string;
  /**
   * How many letters the answer starts with that are also how `base` starts: a missing
   * accent there is forgiven (and shown); in the rest, the part the learner changes, it's wrong.
   */
  stem: number;
  /** Its grammar card (`ref`) is in an earlier lesson (of this unit, an earlier one, or an earlier course). */
  recycled: boolean;
  /**
   * The chance it's typed once the learner has met the form: 0 in A1's units 1–2, where
   * nothing is typed (the owner, 2026-11-08); 0.4 in unit 3's first lesson, rising lesson
   * by lesson to 1 in A2's last, and 1 after (the owner, 2026-11-03). See ./typing.
   */
  chance: number;
};

/**
 * A question about a reading text, in the learner's language: yes or no (`answer` true
 * or false), or with 2–4 `options` and `answer` the right one's index.
 */
export type ReadQuestion = {
  question: string;
  /**
   * The sentence that answers it, its index in the text, or the sentences, in order, when
   * the answer joins them: marked there after a wrong answer.
   */
  sentence: number | number[];
} & ({ answer: boolean; options?: undefined } | { options: string[]; answer: number });

/**
 * A word of a reading text the course hasn't taught yet (one from the book's glossary), as
 * the text has it ("nezvonil"), and its meaning in our own words: highlighted in the text,
 * the meaning shown on hover or tap.
 */
export type ReadGloss = { sk: string; en: string };

/**
 * Read a short Slovak text and answer questions about it (see
 * CONTENT-PIPELINE.md, "Graded reading"). Its words are taught before it, or come from
 * the book's glossary and are glossed (`npm run course:coverage` checks).
 */
export type ReadExercise = {
  id: ExerciseId;
  type: "read";
  /** A heading in Slovak. */
  title?: string;
  /** The text, a sentence per item. Each is voiced on its own; "Listen" plays them in turn. */
  text: string[];
  /**
   * A dialogue: who says each sentence of `text` ("Lucia"), or null for the narrator's.
   * Each change of speaker starts a new paragraph, the name before it. Names aren't voiced.
   */
  speakers?: (string | null)[];
  /** 3–6, in the order the text answers them. */
  questions: ReadQuestion[];
  /** Every word of the text not taught before it (`npm run course:coverage` checks). */
  glosses?: ReadGloss[];
  /**
   * A dialogue of written messages (a group chat, a message and a note, a postcard,
   * reviews): read, never heard first, whatever its voices.
   */
  written?: true;
  /**
   * Added as the course loads: a dialogue heard before it's read (its speakers in at least
   * two voices, ./cast, and not `written`). Its text shows once the answers are checked, or
   * when the learner asks.
   */
  heard?: true;
};

export type Exercise =
  | IntroExercise
  | ChoiceExercise
  | BuildExercise
  | ListenExercise
  | SpellExercise
  | MatchExercise
  | SpeakExercise
  | FillExercise
  | GrammarExercise
  | MemorizeExercise
  | ReadExercise;

/**
 * "grammar" lessons open with grammar cards; "review" lessons mix earlier material;
 * "writing" lessons (optional) practise spelling; a "reading" lesson is one reading text.
 * "listening" is never written: a reading lesson whose dialogue is heard first
 * (`ReadExercise.heard`) is played, and shown on the path, as one.
 */
export type LessonKind = "vocab" | "grammar" | "review" | "writing" | "reading" | "listening";

export type Lesson = {
  id: string;
  title: string;
  titleEn: string;
  /** Defaults to "vocab". */
  kind?: LessonKind;
  exercises: Exercise[];
  /**
   * Writing lessons, filled as the course loads: the words taught on intro cards before
   * it (mostly those since the previous writing lesson, see `MemoWord.weight`), which its
   * memorize rounds are dealt from.
   */
  wordPool?: MemoWord[];
  /**
   * Added as the course loads: how likely one of its exercises that may be played by ear
   * is (./by-ear): 0 in A1's first unit, rising through A1, three in four after.
   */
  earChance?: number;
  /**
   * Not approved yet (a reading text the owner hasn't read): only dev-mode accounts see it
   * on the path and play it, it counts towards no one's progress, and it isn't voiced (the
   * browser's voice reads it).
   */
  draft?: boolean;
};

export type Unit = {
  id: string;
  number: number;
  title: string;
  titleEn: string;
  topics: string[];
  grammar: string[];
  premium: boolean;
  lessons: Lesson[];
};

/** What the learning path needs: units and lesson titles, without exercises. */
export type LessonOutline = Pick<Lesson, "id" | "title" | "titleEn" | "kind" | "draft">;
export type UnitOutline = Omit<Unit, "lessons"> & { lessons: LessonOutline[] };
