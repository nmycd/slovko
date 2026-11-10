// Course translations: every base-language (English) field of the course has
// a stable key, e.g. "u1-l3.choice-dovidenia.question" (lesson, exercise id, field). Translations live in
// translations/<locale>/unitN.json as { key: { en: source, t: translation } };
// keeping the English source next to each translation lets the validator spot
// translations that went stale after the English changed.
//
// Slovak text is never translated, so the audio cache is unaffected.

import type { Exercise, Lesson, ReadQuestion, Unit } from "./types";

export type Field = string | string[] | string[][];
export type CatalogEntry = { en: Field; t: Field };
export type Catalog = Record<string, CatalogEntry>;

/** Every translatable field of a unit, keyed, with its English source. */
export function translatableFields(unit: Unit): Record<string, Field> {
  const fields: Record<string, Field> = {
    [`${unit.id}.titleEn`]: unit.titleEn,
    [`${unit.id}.topics`]: unit.topics,
    [`${unit.id}.grammar`]: unit.grammar,
  };
  for (const lesson of unit.lessons) {
    fields[`${lesson.id}.titleEn`] = lesson.titleEn;
    for (const ex of lesson.exercises) {
      for (const [field, value] of Object.entries(exerciseFields(ex))) {
        fields[`${lesson.id}.${ex.id}.${field}`] = value;
      }
    }
  }
  return fields;
}

function exerciseFields(ex: Exercise): Record<string, Field> {
  switch (ex.type) {
    case "intro":
      return {
        en: ex.en,
        ...(ex.note ? { note: ex.note } : {}),
        // A card of several words: each word's own meaning (word review asks them one by one).
        ...(ex.words?.length ? { words: ex.words.map((w) => w.en) } : {}),
      };
    case "listen":
    case "speak":
      return { en: ex.en };
    case "fill":
      return { en: ex.en, ...(ex.why ? { why: ex.why } : {}) };
    case "spell":
      // Added after translation, with the meaning already in the learner's language.
      return {};
    case "choice":
      return {
        question: ex.question,
        ...(ex.optionsLang === "en" ? { options: ex.options } : {}),
        ...(ex.why ? { why: ex.why } : {}),
      };
    case "build":
      return ex.promptLang === "en"
        ? { prompt: ex.prompt, ...(ex.traps?.length ? { traps: ex.traps.map((trap) => trap.why) } : {}) }
        : { answers: ex.answers, distractors: ex.distractors };
    case "match":
      return { pairs: ex.pairs.map((p) => p.en) };
    case "memorize":
      // Its words are the intro cards', already translated there.
      return {};
    case "read":
      // The text stays Slovak; the questions and their options are the learner's.
      return {
        questions: ex.questions.map((q) => q.question),
        ...Object.fromEntries(ex.questions.flatMap((q, i) => (q.options ? [[`questions.${i}.options`, q.options]] : []))),
        ...(ex.glosses?.length ? { glosses: ex.glosses.map((g) => g.en) } : {}),
      };
    case "grammar":
      return {
        title: ex.title,
        body: ex.body,
        ...(ex.table?.caption ? { "table.caption": ex.table.caption } : {}),
        ...(ex.table?.head ? { "table.head": ex.table.head } : {}),
        ...(ex.table ? { "table.rows": ex.table.rows } : {}),
        ...(ex.examples?.length ? { examples: ex.examples.map((e) => e.en) } : {}),
      };
  }
}

/**
 * True when a translation is filled in. Where the English source is empty
 * (e.g. a blank table header cell), the translation may be empty too.
 */
export function isTranslated(value: Field | undefined, source?: Field): boolean {
  if (value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0 || source === "";
  return (
    value.length > 0 &&
    value.every((v, i) => isTranslated(v as Field, Array.isArray(source) ? (source[i] as Field) : undefined))
  );
}

/** An empty translation with the same shape as the source (for new catalog entries). */
export function emptyLike(source: Field): Field {
  if (typeof source === "string") return "";
  return source.map((v) => (Array.isArray(v) ? v.map(() => "") : "")) as Field;
}

/** The unit with translations applied; untranslated fields stay English. */
export function localizeUnit(unit: Unit, catalog: Catalog): Unit {
  const tr = <T extends Field>(key: string, fallback: T): T => {
    const t = catalog[key]?.t;
    return (isTranslated(t, fallback) ? t : fallback) as T;
  };
  return {
    ...unit,
    titleEn: tr(`${unit.id}.titleEn`, unit.titleEn),
    topics: tr(`${unit.id}.topics`, unit.topics),
    grammar: tr(`${unit.id}.grammar`, unit.grammar),
    lessons: unit.lessons.map(
      (lesson): Lesson => ({
        ...lesson,
        titleEn: tr(`${lesson.id}.titleEn`, lesson.titleEn),
        exercises: lesson.exercises.map((ex) => localizeExercise(ex, (field, fallback) =>
          tr(`${lesson.id}.${ex.id}.${field}`, fallback),
        )),
      }),
    ),
  };
}

function localizeExercise(ex: Exercise, tr: <T extends Field>(field: string, fallback: T) => T): Exercise {
  switch (ex.type) {
    case "intro": {
      const meanings = ex.words?.length ? tr("words", ex.words.map((w) => w.en)) : [];
      return {
        ...ex,
        en: tr("en", ex.en),
        ...(ex.note ? { note: tr("note", ex.note) } : {}),
        ...(ex.words?.length ? { words: ex.words.map((w, i) => ({ ...w, en: meanings[i] ?? w.en })) } : {}),
      };
    }
    case "listen":
    case "speak":
      return { ...ex, en: tr("en", ex.en) };
    case "fill":
      return { ...ex, en: tr("en", ex.en), ...(ex.why ? { why: tr("why", ex.why) } : {}) };
    case "spell":
      return ex;
    case "choice":
      return {
        ...ex,
        question: tr("question", ex.question),
        options: ex.optionsLang === "en" ? tr("options", ex.options) : ex.options,
        ...(ex.why ? { why: tr("why", ex.why) } : {}),
      };
    case "build": {
      if (ex.promptLang !== "en") {
        return { ...ex, answers: tr("answers", ex.answers), distractors: tr("distractors", ex.distractors) };
      }
      const traps = ex.traps?.length ? tr("traps", ex.traps.map((trap) => trap.why)) : [];
      return {
        ...ex,
        prompt: tr("prompt", ex.prompt),
        ...(ex.traps?.length ? { traps: ex.traps.map((trap, i) => ({ ...trap, why: traps[i] ?? trap.why })) } : {}),
      };
    }
    case "memorize":
      return ex;
    case "read": {
      const questions = tr("questions", ex.questions.map((q) => q.question));
      const glosses = ex.glosses && tr("glosses", ex.glosses.map((g) => g.en));
      return {
        ...ex,
        questions: ex.questions.map((q, i): ReadQuestion => {
          const question = questions[i] ?? q.question;
          return q.options ? { ...q, question, options: tr(`questions.${i}.options`, q.options) } : { ...q, question };
        }),
        ...(ex.glosses && glosses ? { glosses: ex.glosses.map((g, i) => ({ ...g, en: glosses[i] ?? g.en })) } : {}),
      };
    }
    case "match": {
      const en = tr("pairs", ex.pairs.map((p) => p.en));
      return { ...ex, pairs: ex.pairs.map((p, i) => ({ ...p, en: en[i] ?? p.en })) };
    }
    case "grammar": {
      const examples = ex.examples && tr("examples", ex.examples.map((e) => e.en));
      return {
        ...ex,
        title: tr("title", ex.title),
        body: tr("body", ex.body),
        ...(ex.table
          ? {
              table: {
                ...ex.table,
                ...(ex.table.caption ? { caption: tr("table.caption", ex.table.caption) } : {}),
                ...(ex.table.head ? { head: tr("table.head", ex.table.head) } : {}),
                rows: tr("table.rows", ex.table.rows),
              },
            }
          : {}),
        ...(ex.examples && examples
          ? { examples: ex.examples.map((e, i) => ({ ...e, en: examples[i] ?? e.en })) }
          : {}),
      };
    }
  }
}
