// The exercises each lesson may bring back from earlier ones (./earlier; REWORK.md, part
// 4): worked out once per course, from the course itself, and handed to the lesson page in
// every language. Server only, like the course (./index).
//
// Which lessons give and take: vocabulary, grammar and review lessons that aren't drafts.
// Texts and writing practice do neither. All within one course: A2 takes nothing from A1
// (a learner may have started at A2, or own only A2).
//
//   near   Every exercise that can come back (`comesBack`) is offered once, to one of the
//          second to fifth ordinary lessons after its own, in turn: so each lesson is
//          offered all of the four lessons before the last, a quarter of each, and a missed
//          exercise has its place two to five lessons on.
//   far    From earlier units, at growing distances (one, two, four and eight units back):
//          four for an ordinary lesson, twelve for a review lesson, drawn by a lot fixed
//          per lesson, half of them (rounded up) from the exercises with a word the course
//          is about to drop.
//
// A word is about to be dropped where a single word taught on a card is used for the last
// time in the course (by the word table's first reading of it): an exercise of that lesson
// with the word in it carries triple weight in the device's lot, since bringing it back is
// the only way the word returns. Left out: an exercise whose sentence the taking lesson
// has itself, and a second candidate with the same sentence.
import { reviewWords } from "../review/items";
import { locales, type Locale } from "../i18n/locales";
import { localizedCourse } from ".";
import { courseOf, type CourseId } from "./courses";
import { comesBack, earlierKey, takes, type Earlier } from "./earlier";
import { fillSentence, stripMarkup } from "./helpers";
import { lessonIllustrations } from "./illustrations";
import { lemmasOf } from "./morphology";
import type { Exercise, Lesson } from "./types";
import { typingChance } from "./typing";

/** Ordinary lessons back that a lesson is offered exercises from: the second to the fifth. */
const NEAR = { from: 2, lessons: 4 };
/** Units back that far candidates come from. */
const FAR_UNITS = [1, 2, 4, 8];
/** Far candidates for an ordinary lesson, and for a review lesson. */
const FAR = 4;
const FAR_REVIEW = 12;
/** The first unit whose lessons take anything: A1's unit 1 takes nothing. */
const firstTaking = (course: CourseId) => (course === "a1" ? 2 : 1);

/** One exercise a lesson may bring back, by where it is. */
type Spec = { lessonId: string; id: string; reach: Earlier["reach"]; weight: number };

/** The Slovak an exercise has the learner read, hear or produce: not its wrong options. */
function slovakOf(ex: Exercise): string[] {
  switch (ex.type) {
    case "intro":
    case "listen":
    case "speak":
    case "spell":
      return [ex.sk];
    case "grammar":
      return (ex.examples ?? []).map((e) => e.sk);
    case "choice":
      return [ex.sk ?? "", ex.optionsLang === "sk" ? ex.options[ex.answer] : ""];
    case "fill":
      return [fillSentence(ex.before, ex.options[ex.answer], ex.after)];
    case "build":
      return [ex.promptLang === "sk" ? ex.prompt : ex.answers[0]];
    case "match":
      return ex.pairs.map((p) => p.sk);
    case "read":
      return [ex.title ?? "", ...ex.text];
    default:
      return [];
  }
}

const wordsOf = (texts: string[]) => texts.flatMap((t) => stripMarkup(t).split(/[^\p{L}]+/u)).filter(Boolean);
/** A word as the word table first reads it, or as it stands. */
const lemmaOf = (word: string) => lemmasOf(word)[0] ?? word.toLocaleLowerCase("sk");
/** An exercise's sentence, to tell the same one in two lessons. */
const sentenceOf = (ex: Exercise) => wordsOf(slovakOf(ex)).join(" ").toLocaleLowerCase("sk");

/** A number from a string, the same every time: the lot a lesson draws its far candidates by. */
function lot(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** Each lesson's candidates, for a course. */
function plan(course: CourseId): Map<string, Spec[]> {
  // The course's lessons in order, drafts aside; those that give and take.
  const all = localizedCourse(course, "en").flatMap((u) => u.lessons.filter((l) => !l.draft).map((lesson) => ({ lesson, unit: u.number })));
  const at = new Map(all.map(({ lesson }, i) => [lesson.id, i]));
  const lessons = all.filter(({ lesson }) => takes(lesson) > 0);
  const ordinary = lessons.filter(({ lesson }) => lesson.kind !== "review");

  // Where each word is used last, and which words a card teaches on their own.
  const lastUse = new Map<string, number>();
  const taught = new Set<string>();
  all.forEach(({ lesson }, i) => {
    for (const ex of lesson.exercises) {
      for (const word of wordsOf(slovakOf(ex))) lastUse.set(lemmaOf(word), i);
      for (const item of reviewWords(ex)) {
        const words = wordsOf([item.sk]);
        if (words.length === 1) taught.add(lemmaOf(words[0]));
      }
    }
  });

  // Every exercise that can come back, by lesson.
  type Candidate = { lessonId: string; id: string; unit: number; sentence: string; weight: number };
  const given = new Map<string, Candidate[]>(
    lessons.map(({ lesson, unit }) => [
      lesson.id,
      lesson.exercises.filter(comesBack).map((ex) => {
        const fading = wordsOf(slovakOf(ex)).some((w) => taught.has(lemmaOf(w)) && lastUse.get(lemmaOf(w)) === at.get(lesson.id));
        return { lessonId: lesson.id, id: ex.id, unit, sentence: sentenceOf(ex), weight: fading ? 3 : 1 };
      }),
    ]),
  );
  // What a lesson has itself, so the same sentence isn't brought back into it.
  const own = (lesson: Lesson) => new Set(lesson.exercises.flatMap((ex) => slovakOf(ex).map((t) => wordsOf([t]).join(" ").toLocaleLowerCase("sk"))));

  const out = new Map<string, Spec[]>(lessons.map(({ lesson }) => [lesson.id, []]));
  const offered = new Map<string, Candidate[]>(lessons.map(({ lesson }) => [lesson.id, []]));
  const offer = (to: { lesson: Lesson; unit: number }, c: Candidate, reach: Earlier["reach"], has: Set<string>) => {
    if (to.unit < firstTaking(course)) return false;
    const before = offered.get(to.lesson.id)!;
    if (c.sentence && (has.has(c.sentence) || before.some((b) => b.sentence === c.sentence))) return false;
    before.push(c);
    out.get(to.lesson.id)!.push({ lessonId: c.lessonId, id: c.id, reach, weight: c.weight });
    return true;
  };
  const owns = new Map(lessons.map(({ lesson }) => [lesson.id, own(lesson)]));

  // Near: each exercise to one of the second to fifth ordinary lessons after its own.
  for (const { lesson } of lessons) {
    const next = ordinary.findIndex((o) => at.get(o.lesson.id)! > at.get(lesson.id)!);
    if (next < 0) continue;
    given.get(lesson.id)!.forEach((c, i) => {
      const to = ordinary[next + NEAR.from - 1 + (i % NEAR.lessons)];
      if (to) offer(to, c, "near", owns.get(to.lesson.id)!);
    });
  }

  // Far: from earlier units, by the lesson's own lot.
  for (const to of lessons) {
    const units = FAR_UNITS.map((back) => to.unit - back).filter((u) => u >= 1);
    const count = to.lesson.kind === "review" ? FAR_REVIEW : FAR;
    units.forEach((unit, k) => {
      const share = Math.floor(count / units.length) + (k < count % units.length ? 1 : 0);
      const near = new Set(offered.get(to.lesson.id)!.map((c) => earlierKey(c.lessonId, c.id)));
      const pool = lessons
        .filter((l) => l.unit === unit)
        .flatMap((l) => given.get(l.lesson.id)!)
        .filter((c) => !near.has(earlierKey(c.lessonId, c.id)))
        .map((c) => ({ c, lot: lot(`${to.lesson.id}|${c.lessonId}#${c.id}`) }))
        .sort((a, b) => a.lot - b.lot)
        .map(({ c }) => c);
      // Half of them, rounded up, from the exercises with a word about to be dropped; then any.
      const order = [...pool.filter((c) => c.weight > 1).slice(0, Math.ceil(share / 2)), ...pool];
      let taken = 0;
      const seen = new Set<Candidate>();
      for (const c of order) {
        if (taken >= share) break;
        if (seen.has(c)) continue;
        seen.add(c);
        if (offer(to, c, "far", owns.get(to.lesson.id)!)) taken++;
      }
    });
  }
  return out;
}

const plans = new Map<CourseId, Map<string, Spec[]>>();
/** Where each lesson is, in a language: itself, its unit and its number there. */
const placed = new Map<string, Map<string, { lesson: Lesson; unit: number; number: number }>>();

function placeOf(course: CourseId, locale: Locale, lessonId: string) {
  const key = `${course}:${locale}`;
  let places = placed.get(key);
  if (!places) {
    places = new Map(
      localizedCourse(course, locale).flatMap((u) => u.lessons.map((lesson, i) => [lesson.id, { lesson, unit: u.number, number: i + 1 }] as const)),
    );
    placed.set(key, places);
  }
  return places.get(lessonId);
}

/**
 * The earlier exercises a lesson may bring back, in each native language (the same ones,
 * in the same order): what the lesson page hands the player. Empty for a lesson that takes
 * none. A word form among them is typed as often as the taking lesson types one it has met.
 */
export function earlierCandidates(lessonId: string): Record<Locale, Earlier[]> {
  const course = courseOf(lessonId).id;
  let specs = plans.get(course);
  if (!specs) plans.set(course, (specs = plan(course)));
  const mine = specs.get(lessonId) ?? [];
  return Object.fromEntries(
    locales.map((locale) => [
      locale,
      mine.flatMap((spec): Earlier[] => {
        const from = placeOf(course, locale, spec.lessonId);
        const ex = from?.lesson.exercises.find((e) => e.id === spec.id);
        if (!from || !ex) return [];
        const picture = lessonIllustrations(spec.lessonId)[spec.id];
        return [
          {
            lessonId: spec.lessonId,
            unit: from.unit,
            lesson: from.number,
            exercise: ex.type === "fill" && ex.form ? { ...ex, form: { ...ex.form, recycled: true, chance: typingChance(lessonId) } } : ex,
            ...(picture && { picture }),
            reach: spec.reach,
            weight: spec.weight,
          },
        ];
      }),
    ]),
  ) as Record<Locale, Earlier[]>;
}
