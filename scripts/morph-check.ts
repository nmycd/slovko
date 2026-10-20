// The word-form table's checks (src/lib/course/morphology), against the course's own text:
//
//   npm run -s morph:check                    coverage of A1 and A2, unknown forms, ambiguities
//   npm run -s morph:check -- a2 u5           one level, or one unit of it
//   npm run -s morph:check -- --unknown       every form the table doesn't know, most used first
//   npm run -s morph:check -- --ambiguous     every attested form with two lemmas
//   npm run -s morph:check -- --form ženu     a form's readings
//   npm run -s morph:check -- --lemma žena    a lemma's forms, slot by slot
//   npm run -s morph:check -- --golden        the hand-checked forms in golden.txt
//
// The text is what the coverage gate reads (scripts/course-text.ts: sentences, cards,
// tiles, pairs, grammar tables without their English), plus reading texts, the bold
// Slovak of notes and grammar cards, and the A2 model test. Exits with code 1 on a golden
// failure or an attested form with two lemmas not listed in data/homographs.ts.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { levels } from "../src/lib/course/levels";
import type { Level } from "../src/lib/course/levels/types";
import type { Exercise } from "../src/lib/course/types";
import { analyze, homographOrder, ignored, lexemesOf } from "../src/lib/course/morphology";
import { a2Test } from "../src/lib/model-test/a2";
import { slovakTexts } from "../src/lib/model-test/resolve";
import { properNames } from "../src/lib/course/names";
import { strip, tokens, vocabTexts } from "./course-text";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const failures: string[] = [];

// ------------------------------------------------------------- golden

/** A lexeme's forms by slot (the index keeps them by form). */
function bySlot(lemma: string): Map<string, Set<string>> {
  const slots = new Map<string, Set<string>>();
  for (const lexeme of lexemesOf(lemma)) {
    if (lexeme.lemma !== lemma) continue;
    for (const [form, names] of lexeme.forms) {
      for (const slot of names) slots.set(slot, new Set([...(slots.get(slot) ?? []), form]));
    }
  }
  return slots;
}

function golden() {
  const file = join(import.meta.dirname, "../src/lib/course/morphology/golden.txt");
  let checked = 0;
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((raw, i) => {
      const line = raw.replace(/#.*/, "").trim();
      if (!line) return;
      const where = `golden.txt:${i + 1}`;
      const [first, ...rest] = line.split(/\s+/);
      if (first === "?" || first === "!") {
        const [form, lemma] = rest;
        const found = analyze(form).some((a) => a.lemma === lemma || a.base === lemma);
        checked++;
        if (found !== (first === "?")) failures.push(`${where}: ${form} ${first === "?" ? "isn't" : "is"} read as ${lemma}`);
        return;
      }
      const slots = bySlot(first);
      if (!slots.size) {
        failures.push(`${where}: no word "${first}" in the table`);
        return;
      }
      for (const pair of rest) {
        const [slot, expected] = pair.split("=");
        const want = new Set(expected.split("/"));
        const got = slots.get(slot) ?? new Set();
        checked++;
        if (want.size !== got.size || [...want].some((f) => !got.has(f))) {
          failures.push(`${where}: ${first} ${slot}: want ${[...want].join("/")}, got ${[...got].join("/") || "nothing"}`);
        }
      }
    });
  console.log(`golden: ${checked} checks, ${failures.length} failing`);
}

// ------------------------------------------------------------- course text

/** A word as the course shows it, and where first. */
type Seen = { count: number; where: string; unit: number; level: string };

/** Slovak a learner reads beyond the gate's rows: reading texts, bold Slovak in notes and grammar text. */
function moreTexts(e: Exercise): string[] {
  // Whole bold words only: a bold ending inside a word (telefonuj**eš**) isn't one.
  const bold = (s?: string) => [...(s ?? "").matchAll(/(?<!\p{L})\*\*([^*]+)\*\*(?!\p{L})/gu)].map((m) => m[1]);
  switch (e.type) {
    case "read":
      return [e.title ?? "", ...e.text, ...(e.glosses ?? []).map((g) => g.sk)];
    case "intro":
      return bold(e.note).filter((b) => !b.startsWith("-"));
    case "grammar":
      return [...e.body.flatMap(bold), ...(e.table?.head ?? []).flatMap(bold)];
    default:
      return [];
  }
}

/** Text without what's in brackets: English ("brat (brother)") and pronunciation ("[uš teras]"). */
const withoutBrackets = (text: string) => text.replace(/\([^)]*\)|\[[^\]]*\]/g, " ");

/**
 * The course's English words, from fields that hold only English (meanings, translations,
 * English titles and options, reading questions): a grammar table's cell made only of
 * these, with no Slovak letter, is a translation column ("about", "a cup of tea").
 */
const english = (() => {
  const words = new Set<string>();
  const add = (s?: string) => {
    for (const w of (s ?? "").toLowerCase().match(/[a-z']+/g) ?? []) words.add(w);
  };
  for (const level of [levels.a1, levels.a2]) {
    for (const u of level.units) {
      add(u.titleEn);
      for (const l of u.lessons) {
        add(l.titleEn);
        for (const e of l.exercises) {
          if ("en" in e && typeof e.en === "string") add(e.en);
          if (e.type === "build" && e.promptLang === "en") add(e.prompt);
          if (e.type === "choice" && e.optionsLang === "en") e.options.forEach(add);
          if (e.type === "choice") add(e.question);
          if (e.type === "match") e.pairs.forEach((p) => add(p.en));
          if (e.type === "grammar") e.examples?.forEach((x) => add(x.en));
          if (e.type === "read") e.questions.forEach((q) => add(q.question));
        }
      }
    }
  }
  return words;
})();

const SLOVAK_LETTER = /[áäčďéíĺľňóôŕšťúýž]/i;

/** A grammar cell to leave out: a translation (all English words), or an ending on its own ("-ami"). */
const notSlovak = (cell: string) =>
  /^\s*-/.test(cell) ||
  (!SLOVAK_LETTER.test(cell) && (cell.toLowerCase().match(/[a-z']+/g) ?? []).every((w) => english.has(w)));

/** Words capitalised past a sentence's start: names, most likely (lowercase). */
const nameLike = new Set<string>();

function noteNames(text: string) {
  for (const m of text.matchAll(/\p{L}+/gu)) {
    const before = text.slice(0, m.index).trimEnd();
    if (/^\p{Lu}/u.test(m[0]) && before && !/[.!?:–—‖"„(]$/.test(before)) nameLike.add(m[0].toLocaleLowerCase("sk"));
  }
}

function courseWords(level: Level, unit?: number): Map<string, Seen> {
  const seen = new Map<string, Seen>();
  const add = (text: string, where: string, unitNumber: number) => {
    noteNames(strip(text));
    for (const token of tokens(strip(withoutBrackets(text)))) {
      const s = seen.get(token);
      if (s) s.count++;
      else seen.set(token, { count: 1, where, unit: unitNumber, level: level.name });
    }
  };
  for (const u of level.units) {
    if (unit !== undefined && u.number !== unit) continue;
    for (const l of u.lessons) {
      for (const e of l.exercises) {
        const texts = [...vocabTexts(e), ...moreTexts(e)];
        for (const text of e.type === "grammar" ? texts.filter((t) => !notSlovak(strip(t))) : texts) {
          add(text, `${l.id}#${e.id}`, u.number);
        }
      }
    }
  }
  return seen;
}

/** A form's distinct lemmas among its own readings (derived readings are the same word seen another way). */
const ownLemmas = (form: string) => [...new Set(analyze(form).filter((a) => !a.via).map((a) => a.lemma))];

function coverage() {
  const levelArg = args.find((a) => /^a[12]$/i.test(a))?.toLowerCase();
  const unitArg = args.find((a) => /^(?:a\d-)?u\d+$/.test(a));
  const unit = unitArg ? Number(unitArg.replace(/^.*u/, "")) : undefined;
  const chosen = levelArg ? [levels[levelArg]] : [levels.a1, levels.a2];

  const all = new Map<string, Seen>();
  for (const level of chosen) {
    for (const [form, s] of courseWords(level, unit)) {
      const was = all.get(form);
      if (was) was.count += s.count;
      else all.set(form, s);
    }
  }
  if (!levelArg && unit === undefined) {
    for (const text of slovakTexts(a2Test)) {
      noteNames(text);
      for (const token of tokens(text)) if (!all.has(token)) all.set(token, { count: 1, where: "test/a2", unit: 0, level: "test" });
    }
  }

  const skip = (form: string) => ignored(form);
  const isName = (form: string) => properNames.has(form) || nameLike.has(form);
  const missing = [...all].filter(([form]) => !skip(form) && analyze(form).length === 0);
  const unknown = missing.filter(([form]) => !isName(form));
  const unknownNames = missing.filter(([form]) => isName(form));
  const ambiguous = [...all].filter(([form]) => ownLemmas(form).length > 1);
  const unlisted = ambiguous.filter(([form]) => !homographOrder(form, ownLemmas(form)));

  const forms = [...all.keys()].filter((f) => !skip(f));
  const uses = [...all].filter(([f]) => !skip(f)).reduce((n, [, s]) => n + s.count, 0);
  const unknownUses = unknown.reduce((n, [, s]) => n + s.count, 0);
  const pct = (k: number, n: number) => `${n ? Math.round((100 * k) / n) : 0}%`;
  console.log(
    `${chosen.map((l) => l.name).join(" + ")}${unit !== undefined ? `, unit ${unit}` : ""}: ` +
      `${forms.length - unknown.length} of ${forms.length} forms known (${pct(forms.length - unknown.length, forms.length)}), ` +
      `${uses - unknownUses} of ${uses} uses (${pct(uses - unknownUses, uses)}); ` +
      `${ambiguous.length} ambiguous (${unlisted.length} not in homographs.ts); ${unknownNames.length} names not in the table`,
  );

  if (!levelArg && unit === undefined) {
    for (const level of chosen) {
      const row = level.units.map((u) => {
        const words = [...courseWords(level, u.number).keys()].filter((f) => !skip(f));
        const known = words.filter((f) => analyze(f).length > 0).length;
        return `u${u.number} ${pct(known, words.length)}`;
      });
      console.log(`  ${level.name}: ${row.join("  ")}`);
    }
  }

  if (flag("--unknown")) {
    console.log(`\nUnknown forms (${unknown.length}), most used first:`);
    for (const [form, s] of unknown.sort((a, b) => b[1].count - a[1].count)) {
      console.log(`  ${form.padEnd(18)} ×${String(s.count).padEnd(4)} ${s.level} ${s.where}`);
    }
    console.log(`\nNames not in the table (${unknownNames.length}): ${unknownNames.map(([f]) => f).sort().join(" ")}`);
  }
  if (flag("--ambiguous") || unlisted.length) {
    const list = flag("--ambiguous") ? ambiguous : unlisted;
    console.log(`\nForms with two or more lemmas${flag("--ambiguous") ? "" : ", not in homographs.ts"} (${list.length}):`);
    for (const [form, s] of list) console.log(`  ${form.padEnd(18)} ${ownLemmas(form).join(" | ")}   (${s.where})`);
  }
  for (const [form] of unlisted) failures.push(`${form}: ${ownLemmas(form).join(" | ")} (add to homographs.ts, or fix the data)`);
}

// ------------------------------------------------------------- lookups

function showForm(form: string) {
  const readings = analyze(form);
  if (!readings.length) console.log(`${form}: unknown`);
  for (const a of readings) {
    console.log(`${form}: ${a.lemma} (${a.pos}) ${a.slot}${a.via ? `  via ${a.via} from ${a.base}` : ""}`);
  }
}

function showLemma(lemma: string) {
  const lexemes = lexemesOf(lemma);
  if (!lexemes.length) console.log(`${lemma}: not in the table`);
  for (const lexeme of lexemes) {
    console.log(`${lexeme.lemma} (${lexeme.pos})${lexeme.via ? ` via ${lexeme.via} from ${lexeme.base}` : ""}, ${lexeme.source}`);
    for (const [slot, forms] of bySlot(lexeme.lemma)) console.log(`  ${slot.padEnd(14)} ${[...forms].join(" / ")}`);
  }
}

// ------------------------------------------------------------- run

if (flag("--golden")) golden();
else if (value("--form")) showForm(value("--form")!);
else if (value("--lemma")) showLemma(value("--lemma")!);
else coverage();
if (failures.length) console.log(`\n${failures.length} failing:`);
for (const f of failures) console.log(`  ${f}`);
process.exit(failures.length ? 1 : 0);
