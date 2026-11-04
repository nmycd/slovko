// What a model test's page needs from the course, worked out on the server: the cards its
// items and words point at, in every native language. Server only (it reads the whole course).
import { courseOf, dictionary, localizedCourses } from "@/lib/course";
import { courses } from "@/lib/course/courses";
import { lessonIllustrations } from "@/lib/course/illustrations";
import { properNames } from "@/lib/course/names";
import { littleWords } from "@/lib/course/little-words";
import { analyze, lemmasOf, type Analysis } from "@/lib/course/morphology";
import { stripDiacritics } from "@/lib/answers";
import { stripMarkup } from "@/lib/course/helpers";
import { locales, type Locale } from "@/lib/i18n/locales";
import type { LocaleCard, ModelTest, Recording, Ref, TestCard, TestCourseData, TestPageData, Voice } from "./types";
import { sectionRules } from "./grade";
import { littleWordCards } from "./little-word-cards";

/**
 * Every piece of Slovak a test gives to read (not its tasks, which come with English, nor
 * its answers, which the learner writes): each word of these is taught or glossed.
 */
export function slovakTexts(test: ModelTest): string[] {
  const out: string[] = [];
  for (const s of test.sections) {
    switch (s.kind) {
      case "notices":
        for (const n of s.notices) out.push(n.title, ...(n.lines ?? []), ...(n.table ? [...n.table.head, ...n.table.rows.flat()] : []));
        for (const i of s.items) out.push(i.sk);
        break;
      case "questions":
      case "story":
      case "gaps":
        for (const i of s.items) out.push(i.sentence ?? "", i.before, i.after, i.base ?? "");
        break;
      case "form":
        out.push(...s.text, ...s.fields.map((f) => f.label));
        break;
      case "odd":
        for (const i of s.items) out.push(i.group, ...i.options);
        break;
      case "compare":
        for (const i of s.items) for (const t of i.things) out.push(i.adjective, t.label, t.value);
        break;
      case "pick":
        for (const i of s.items) out.push(i.before, ...i.options, i.after);
        break;
      case "truth":
        out.push(...s.header.map(([, v]) => v), ...s.text, ...s.items.map((i) => i.sk));
        break;
      case "choice":
        for (const i of s.items) out.push(i.stem ?? "", ...(i.sign ?? []), ...i.options);
        break;
      case "read":
        out.push(...(s.header ?? []).map(([, v]) => v), ...s.text);
        for (const i of s.items) out.push(i.stem ?? "", ...i.options);
        break;
      case "listen-match":
        out.push(...s.options.map((o) => o.text), ...s.items.flatMap((i) => heard(i.recording)));
        break;
      case "listen-gaps":
        for (const c of s.clips) out.push(...heard(c.recording), ...c.items.flatMap((i) => [i.sentence ?? "", i.before, i.after]));
        break;
      case "listen-choice":
        for (const i of s.items) out.push(...heard(i.recording), i.stem ?? "", ...i.options);
        break;
      case "listen-truth":
        out.push(...heard(s.recording), ...s.items.map((i) => i.sk));
        break;
      case "listen-questions":
        out.push(...heard(s.recording));
        for (const i of s.items) out.push(i.stem ?? "", ...i.options);
        break;
      case "write":
        out.push(...(s.mail ? [...s.mail.header.map(([, v]) => v), ...s.mail.text] : []), ...s.prompts, s.start ?? "", ...s.model);
        break;
    }
  }
  return out.map((t) => t.replace(/__/g, "")).filter(Boolean);
}

/** What a recording says, line by line. */
export const heard = (recording: Recording): string[] => recording.map((l) => l.sk);

/** Every recording a test plays. */
export const recordingsOf = (test: ModelTest): Recording[] =>
  test.sections.flatMap((s) =>
    s.kind === "listen-match" || s.kind === "listen-choice"
      ? s.items.map((i) => i.recording)
      : s.kind === "listen-gaps"
        ? s.clips.map((c) => c.recording)
        : s.kind === "listen-truth" || s.kind === "listen-questions"
          ? [s.recording]
          : [],
  );

/** Every line a test's recordings say, with its voice: what `generate:audio --tests` voices and /api/tts serves. */
export function testLines(test: ModelTest): { sk: string; voice: Voice }[] {
  return recordingsOf(test)
    .flat()
    .map((l) => ({ sk: l.sk, voice: l.voice ?? "main" }));
}

/** The words of a text, lowercase, with the sentence position each starts at (to tell names). */
export function wordsOf(text: string): { word: string; start: boolean; capital: boolean }[] {
  const out: { word: string; start: boolean; capital: boolean }[] = [];
  const re = /\p{L}+/gu;
  for (const m of text.matchAll(re)) {
    const before = text.slice(0, m.index).trimEnd();
    out.push({
      word: m[0].toLocaleLowerCase("sk"),
      start: before === "" || /[.!?:–]$/.test(before),
      capital: /^\p{Lu}/u.test(m[0]),
    });
  }
  return out;
}

/** The lesson and its place for "lessonId#exerciseId", in one native language. */
function lookUp(ref: Ref, locale: Locale) {
  const [lessonId, id] = ref.split("#");
  const course = courseOf(lessonId);
  for (const unit of localizedCourses[course.id][locale]) {
    const at = unit.lessons.findIndex((l) => l.id === lessonId);
    if (at < 0) continue;
    const lesson = unit.lessons[at];
    const index = lesson.exercises.findIndex((x) => x.id === id);
    const card = lesson.exercises[index];
    if (card?.type !== "intro" && card?.type !== "grammar") return null;
    const place = { level: course.level, unit: unit.number, lesson: at + 1, title: lesson.title };
    return { card, place: { ...place, index, count: lesson.exercises.length } };
  }
  return null;
}

/** A card in every native language, with its picture, or null when `ref` isn't a teaching card. */
function card(ref: Ref): TestCard | null {
  const en = lookUp(ref, "en");
  if (!en) return null;
  const card = Object.fromEntries(locales.map((l) => [l, (lookUp(ref, l) ?? en).card])) as TestCard["card"];
  const [lessonId, id] = ref.split("#");
  const picture = lessonIllustrations(lessonId)[id];
  return { place: en.place, card, ...(picture && { picture }) };
}

/** An adverb's adjective (pomaly: pomalý), which counts as the same word. */
const adjectiveOf = (readings: Analysis[]) => readings.flatMap((r) => (r.via === "adv" && r.base ? [r.base] : []));

/** A tier's words: form → card, and lemma → its forms with their cards, in course order. */
type Tier = { forms: Map<string, Ref>; lemmas: Map<string, { form: string; ref: Ref }[]> };

/** Adds a word to a tier, by form and by its usual lemma, unless an earlier card has it there. */
function teach(tier: Tier, w: string, ref: Ref) {
  if (!tier.forms.has(w)) tier.forms.set(w, ref);
  const usual = lemmasOf(w)[0];
  const readings = analyze(w).filter((r) => r.lemma === usual);
  for (const lemma of usual ? [usual, ...adjectiveOf(readings)] : []) {
    const taught = tier.lemmas.get(lemma) ?? [];
    if (!taught.some((t) => t.form === w)) tier.lemmas.set(lemma, [...taught, { form: w, ref }]);
  }
}

/**
 * The words the course teaches, lowercase, with the card that teaches each (the first, in
 * course order), by form and by lemma (the form's usual reading, from the word table), in
 * four tiers: words taught on a card of their own, words of a phrase taught on an intro
 * card ("chlieb a maslo"), words of a grammar card's example, and words in bold in a
 * card's note or explanation (ochutnať, in "Si hladná?"'s note: Chceš **ochutnať**
 * koláč?). Not a matching pair's: the dictionary opens the intro card before it, which
 * teaches something else. Only the courses up to `cap` (their places in course order).
 */
function buildTiers(cap: number): Tier[] {
  const tiers: Tier[] = [0, 1, 2, 3].map(() => ({ forms: new Map(), lemmas: new Map() }));
  for (const entry of dictionary) {
    if (rankOfLesson(entry.lessonId) > cap) continue;
    const ref = `${entry.lessonId}#${entry.card}`;
    if (entry.kind === "grammar" || (entry.kind === "phrase" && lookUp(ref, "en")?.card.type !== "grammar")) continue;
    const words = entry.sk.toLocaleLowerCase("sk").match(/\p{L}+/gu) ?? [];
    const tier = tiers[entry.kind === "phrase" ? 2 : words.length === 1 ? 0 : 1];
    for (const w of words) teach(tier, w, ref);
  }
  // Bold Slovak in an intro card's note or a grammar card's explanation: only words the
  // word table knows (not endings like **-ov**).
  for (const course of courses.slice(0, cap + 1))
    for (const unit of localizedCourses[course.id].en)
      for (const lesson of unit.lessons)
        for (const ex of lesson.exercises) {
          const text = ex.type === "intro" ? (ex.note ?? "") : ex.type === "grammar" ? ex.body.join(" ") : "";
          for (const [, bold] of text.matchAll(/\*\*([^*]+)\*\*/g))
            for (const w of bold.toLocaleLowerCase("sk").match(/\p{L}+/gu) ?? [])
              if (analyze(w).length) teach(tiers[3], w, `${lesson.id}#${ex.id}`);
        }
  return tiers;
}

/** A level's place in course order (A1 0, A2 1, B1 2), and a lesson's or a card's. */
const rankOfLevel = (level: string) => courses.findIndex((c) => c.level === level);
const rankOfLesson = (lessonId: string) => rankOfLevel(courseOf(lessonId).level);
const rankOfRef = (ref: Ref) => rankOfLesson(ref.split("#")[0]);

/** Every course's words. */
const taughtWords = buildTiers(courses.length - 1);

/** The words of the courses up to one, for a test of its level: worked out when first asked. */
const cappedWords = new Map<number, Tier[]>();
function wordsUpTo(cap: number): Tier[] {
  let tiers = cappedWords.get(cap);
  if (!tiers) cappedWords.set(cap, (tiers = buildTiers(cap)));
  return tiers;
}

const sharedStart = (a: string, b: string) => {
  let k = 0;
  while (k < a.length && a[k] === b[k]) k++;
  return k;
};

/**
 * The card that teaches a word: an intro card with the word as written, else one with
 * another form of it (any of its readings, the usual first; an adverb's adjective counts;
 * of a lemma's cards the one whose form starts most like the word, ideš for ide, then the
 * first), and only then a grammar card's example, then a card whose note has it in bold;
 * last, the card of the word it's made from (a participle's verb). A negated form is also
 * looked up without its ne-. With a `level`, the cards of that level and below come first
 * (an A1 test's word opens the A1 card that teaches it, not a B1 card that has it as
 * written); a word only a later course teaches still finds that course's card.
 */
export function teachingCard(word: string, level?: string): Ref | null {
  const readings = analyze(word);
  const forms = readings.some((r) => r.via === "neg") ? [word, word.slice(2)] : [word];
  const lemmas = [...lemmasOf(word), ...adjectiveOf(readings)];
  const bases = readings.flatMap((r) => (r.base && r.via !== "neg" && r.via !== "naj" ? [r.base] : []));
  const exact = (tier: Tier) => forms.map((f) => tier.forms.get(f)).find(Boolean);
  const closest = (taught: { form: string; ref: Ref }[] | undefined) => {
    const score = (form: string) => Math.max(...forms.map((f) => sharedStart(f, form)));
    return taught?.reduce((best, t) => (score(t.form) > score(best.form) ? t : best)).ref;
  };
  const lemma = (tier: Tier) => lemmas.map((l) => closest(tier.lemmas.get(l))).find(Boolean);
  const base = (tier: Tier) => bases.map((b) => closest(tier.lemmas.get(b))).find(Boolean);
  const find = ([own, phrases, examples, notes]: Tier[]) =>
    exact(own) ?? exact(phrases) ?? lemma(own) ?? lemma(phrases) ?? exact(examples) ?? lemma(examples) ??
    exact(notes) ?? lemma(notes) ?? base(own) ?? base(phrases) ?? base(examples) ?? base(notes) ?? null;
  const cap = level === undefined ? -1 : rankOfLevel(level);
  return (cap >= 0 && cap < courses.length - 1 ? find(wordsUpTo(cap)) : null) ?? find(taughtWords);
}

/** Nouns, verbs and names aren't little words, though the course's accent-free list takes some for one (byt for byť, má for ma). */
const OPEN = new Set(["noun", "name", "verb"]);
const isLittle = (word: string) => {
  if (!littleWords.has(stripDiacritics(word))) return false;
  const usual = analyze(word).find((r) => r.lemma === lemmasOf(word)[0]);
  return !usual || !OPEN.has(usual.pos) || usual.lemma === "byť";
};

/**
 * The phrases the course teaches on an intro card of their own, clause by clause ("Ako sa
 * voláš?"; "Mám sa dobre" from "Mám sa dobre, a ty?"): two words or more, one of them not
 * a little word, in course order.
 */
const taughtPhrases = (() => {
  const out: { words: string[]; ref: Ref }[] = [];
  for (const entry of dictionary) {
    if (entry.kind !== "word") continue;
    for (const clause of entry.sk.toLocaleLowerCase("sk").split(/[,;:.!?…–]+/)) {
      const words = clause.match(/\p{L}+/gu) ?? [];
      if (words.length > 1 && words.some((w) => !isLittle(w))) out.push({ words, ref: `${entry.lessonId}#${entry.card}` });
    }
  }
  return out;
})();

const imperative = (word: string) => analyze(word).some((r) => r.slot.includes("imp."));

/**
 * A word of a text standing for a phrase's word: the same, or, past the little words, a
 * form of the same word in the same mood (volá for voláš; mám isn't maj).
 */
const alike = (word: string, taught: string) => {
  if (word === taught) return true;
  const key = alikeKey(word);
  return key !== null && key === alikeKey(taught);
};

/**
 * What `alike` compares past the same spelling: the word's first lemma and its mood, or
 * null for a little word or one without a lemma. Worked out once a word: every lesson
 * page with a text matches it against all the course's phrases (the build's slowest part).
 */
const alikeKeys = new Map<string, string | null>();
function alikeKey(word: string): string | null {
  let key = alikeKeys.get(word);
  if (key === undefined) {
    const lemma = isLittle(word) ? undefined : lemmasOf(word)[0];
    key = lemma ? `${lemma}\u0000${imperative(word)}` : null;
    alikeKeys.set(word, key);
  }
  return key;
}

/** The taught phrases (their places in `taughtPhrases`) by their first word, and by its `alikeKey`. */
const phrasesByFirst = (() => {
  const byWord = new Map<string, number[]>();
  const byKey = new Map<string, number[]>();
  const add = (map: Map<string, number[]>, key: string, i: number) => {
    const list = map.get(key);
    if (list) list.push(i);
    else map.set(key, [i]);
  };
  taughtPhrases.forEach(({ words: [first] }, i) => {
    add(byWord, first, i);
    const key = alikeKey(first);
    if (key !== null) add(byKey, key, i);
  });
  return { byWord, byKey };
})();

/** The taught phrases whose first word is alike `word`, in course order. */
function phrasesStarting(word: string) {
  const key = alikeKey(word);
  const places = new Set([
    ...(phrasesByFirst.byWord.get(word) ?? []),
    ...((key !== null && phrasesByFirst.byKey.get(key)) || []),
  ]);
  return [...places].sort((a, b) => a - b).map((i) => taughtPhrases[i]);
}

/**
 * The course's phrases a text says, as the text has them: its words in a row, only
 * spaces between (no comma, no sentence's end), each alike the phrase's. The longest
 * phrase at a place wins, then the one with more words the same, then the first taught.
 * Only phrases taught up to `cap` (a place in course order), when given.
 */
function phrasesIn(text: string, cap?: number): { words: string[]; ref: Ref }[] {
  const parts = text.split(/(\p{L}+)/u); // separators at even places, words at odd ones
  const found: { words: string[]; ref: Ref }[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const at = (k: number) => parts[i + 2 * k]?.toLocaleLowerCase("sk");
    const fits = ({ words }: { words: string[] }) =>
      words.every((w, k) => at(k) !== undefined && alike(at(k)!, w) && (k === 0 || /^ +$/.test(parts[i + 2 * k - 1])));
    const same = ({ words }: { words: string[] }) => words.filter((w, k) => at(k) === w).length;
    const best = phrasesStarting(at(0)!)
      .filter((p) => (cap === undefined || rankOfRef(p.ref) <= cap) && fits(p))
      .sort((a, b) => b.words.length - a.words.length || same(b) - same(a))[0];
    if (!best) continue;
    found.push({ words: best.words.map((_, k) => at(k)!), ref: best.ref });
    i += 2 * (best.words.length - 1);
  }
  return found;
}

/**
 * The cards some Slovak texts point at, and which phrase or word points where: a phrase
 * the course teaches as one link, each word to the card that teaches it. Names point
 * nowhere, nor do little words without a card of their own. `pointers` overrides a
 * word's card (null: none); `refs` are cards to include besides (a test's rules). With a
 * `level`, phrases come only from that level and below, and words from there first.
 */
export function textPointers(
  texts: string[],
  {
    names = [],
    pointers = {},
    refs: extra = [],
    level,
  }: { names?: string[]; pointers?: Record<string, Ref | null>; refs?: Ref[]; level?: string } = {},
): TestCourseData {
  const cap = level === undefined ? undefined : rankOfLevel(level);
  const refs = new Set<Ref>(extra);
  const words: Record<string, Ref> = {};
  const phrases = new Map<string, { words: string[]; ref: Ref }>();
  for (const text of texts) {
    for (const phrase of phrasesIn(text, cap)) {
      phrases.set(phrase.words.join(" "), phrase);
      refs.add(phrase.ref);
    }
    for (const { word, start, capital } of wordsOf(text)) {
      if (word in words) continue;
      // Names (capitalised past a sentence's start) point nowhere.
      if ((capital && !start) || properNames.has(word) || names.includes(word)) continue;
      // The test's own choice, else a little word's card (chosen by hand: the card that
      // teaches its job, so a little word without one points nowhere), else the card that
      // teaches the word.
      const ref =
        pointers[word] !== undefined
          ? pointers[word]
          : word in littleWordCards
            ? littleWordCards[word]
            : isLittle(word)
              ? null
              : teachingCard(word, level);
      if (ref) {
        words[word] = ref;
        refs.add(ref);
      }
    }
  }
  const cards: Record<Ref, TestCard> = {};
  for (const ref of refs) {
    const found = card(ref);
    if (found) cards[ref] = found;
  }
  // A word or phrase whose card didn't resolve points nowhere.
  for (const [word, ref] of Object.entries(words)) if (!cards[ref]) delete words[word];
  return {
    cards,
    words,
    // Longest first: the page takes the first that fits.
    phrases: [...phrases.values()].filter((p) => cards[p.ref]).sort((a, b) => b.words.length - a.words.length),
  };
}

/** The cards a test points at (its items' rules, its phrases' and words'), and which phrase or word points where. */
export function testCourseData(test: ModelTest): TestCourseData {
  return textPointers(slovakTexts(test), {
    names: test.names,
    pointers: test.pointers,
    refs: test.sections.flatMap(sectionRules),
    level: test.level,
  });
}

/** A test's course data, worked out once per server process (the course doesn't change while it runs). */
const resolved = new Map<string, TestCourseData>();
const fullData = (test: ModelTest) => {
  let data = resolved.get(test.id);
  if (!data) resolved.set(test.id, (data = testCourseData(test)));
  return data;
};

/** What a test's page gets: the links, where each card is taught, the rules' cards, the pictures to describe. */
export function testPageData(test: ModelTest): TestPageData {
  const { cards, words, phrases } = fullData(test);
  const rules = new Set(test.sections.flatMap(sectionRules));
  const pictures: TestPageData["pictures"] = {};
  for (const s of test.sections) {
    if (s.kind !== "write" || !s.picture) continue;
    const [lessonId, id] = s.picture.split("#");
    const picture = lessonIllustrations(lessonId)[id];
    if (picture) pictures[s.picture] = picture;
  }
  return {
    cards: Object.fromEntries(Object.entries(cards).filter(([ref]) => rules.has(ref))),
    places: Object.fromEntries(Object.entries(cards).map(([ref, c]) => [ref, c.place])),
    words,
    phrases,
    pictures,
  };
}

/** A card a test points at, in one native language, or null when the test doesn't point at it. */
export function testCard(test: ModelTest, ref: Ref, locale: Locale): LocaleCard | null {
  const found = fullData(test).cards[ref];
  return found ? { place: found.place, card: found.card[locale], ...(found.picture && { picture: found.picture }) } : null;
}

/** What each card a test points at teaches, in one native language: "ochutnať · to taste", or a grammar card's title. */
export function testLabels(test: ModelTest, locale: Locale): Record<Ref, string> {
  return Object.fromEntries(
    Object.entries(fullData(test).cards).map(([ref, { card }]) => {
      const c = card[locale];
      return [ref, c.type === "intro" ? `${stripMarkup(c.sk)} · ${stripMarkup(c.en)}` : c.title];
    }),
  );
}

