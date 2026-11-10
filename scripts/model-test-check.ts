// A model test's words (DEBT.md, "Model test"; CONTENT-PIPELINE.md, "Model tests"): every
// word the page shows is linked to the card that teaches it, inside a linked phrase, or
// glossed. Names and little words without a card are left as they are.
//
//   npm run -s model-test:check                  # the A2 test
//   npm run -s model-test:check -- a2-mock-1     # another test, by id (src/lib/model-test/tests.ts)
//   npm run -s model-test:check -- --all         # every test, one after another (what CI runs)
//   npm run -s model-test:check -- --links       # also every link: phrase or word → card
//
// Answer options aren't checked: the page links and glosses nothing in them. Whether every
// word is in the word table is morph:check's job (it reads the test too). Also: every task's
// instructions translated (src/lib/model-test/instructions.ts), and Emma and Lucia in their
// own voices (src/lib/course/cast.ts), and no word linked to a card above the test's level.
// Exits with code 1 when a shown word is neither linked nor glossed, an instruction isn't
// translated, a word links above the level, or a line is in the wrong voice.
import { spawnSync } from "node:child_process";
import { stripDiacritics } from "../src/lib/answers";
import { ANCHORED } from "../src/lib/course/cast";
import { courses } from "../src/lib/course/courses";
import { stripMarkup } from "../src/lib/course/helpers";
import { littleWords } from "../src/lib/course/little-words";
import { properNames } from "../src/lib/course/names";
import { untranslated } from "../src/lib/model-test/instructions";
import { heard, recordingsOf } from "../src/lib/model-test/lines";
import { testCourseData, wordsOf } from "../src/lib/model-test/resolve";
import { modelTests } from "../src/lib/model-test/tests";
import type { ModelTest, Ref } from "../src/lib/model-test/types";

const args = process.argv.slice(2);

// --all: every test in the registry, each in a run of its own (the checks below read one
// test), so a new test is checked without being named anywhere. Fails if any of them does.
if (args.includes("--all")) {
  const rest = args.filter((a) => a !== "--all" && !(a in modelTests));
  const failed = Object.keys(modelTests).filter((id) => {
    console.log(`\n== ${id}`);
    const run = spawnSync(process.execPath, [...process.execArgv, __filename, id, ...rest], { stdio: "inherit" });
    return run.status !== 0;
  });
  if (failed.length) console.error(`\nFailed: ${failed.join(", ")}`);
  process.exit(failed.length ? 1 : 0);
}

const test = modelTests[args.find((a) => a in modelTests) ?? "a2"];
const data = testCourseData(test);

/** The Slovak the page shows with links and glosses (SlovakText): not options, base words or values. */
function shownTexts(t: ModelTest): { section: string; text: string }[] {
  const out: { section: string; text: string }[] = [];
  for (const s of t.sections) {
    const add = (...texts: (string | undefined)[]) => {
      for (const text of texts) if (text) out.push({ section: s.id, text: text.replace(/__/g, "") });
    };
    switch (s.kind) {
      case "notices":
        for (const n of s.notices) add(n.title, ...(n.lines ?? []), ...(n.table ? [...n.table.head, ...n.table.rows.flat()] : []));
        for (const i of s.items) add(i.sk);
        break;
      case "questions":
      case "story":
      case "gaps":
        for (const i of s.items) add(i.sentence, i.before, i.after);
        break;
      case "form":
        add(...s.text, ...s.fields.map((f) => f.label));
        break;
      case "odd":
        for (const i of s.items) add(i.group);
        break;
      case "compare":
        for (const i of s.items) add(i.adjective, ...i.things.map((x) => x.label));
        break;
      case "pick":
        for (const i of s.items) add(i.before, i.after);
        break;
      case "truth":
        add(...s.text, ...s.items.map((i) => i.sk));
        break;
      case "choice":
        for (const i of s.items) add(i.stem, ...(i.sign ?? []));
        break;
      // A recording's lines show (linked and glossed) once its task is checked.
      case "read":
        add(...s.text);
        for (const i of s.items) add(i.stem);
        break;
      case "listen-match":
        add(...s.options.map((o) => o.text), ...s.items.flatMap((i) => heard(i.recording)));
        break;
      case "listen-gaps":
        for (const c of s.clips) add(...heard(c.recording), ...c.items.flatMap((i) => [i.sentence, i.before, i.after]));
        break;
      case "listen-choice":
        for (const i of s.items) add(...heard(i.recording), i.stem);
        break;
      case "listen-truth":
        add(...heard(s.recording), ...s.items.map((i) => i.sk));
        break;
      case "listen-questions":
        add(...heard(s.recording));
        for (const i of s.items) add(i.stem);
        break;
      case "write":
        add(...(s.mail?.text ?? []), ...s.prompts, s.start, ...s.model);
        break;
    }
  }
  return out;
}

const glosses = test.sections.flatMap((s) => s.glosses ?? []);
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Character ranges of a text that a gloss or a linked phrase covers. */
function covered(text: string): [number, number][] {
  const ranges: [number, number][] = [];
  for (const g of glosses)
    for (const m of text.matchAll(new RegExp(`(?<!\\p{L})${escape(g.sk)}(?!\\p{L})`, "giu"))) ranges.push([m.index, m.index + m[0].length]);
  for (const p of data.phrases)
    for (const m of text.matchAll(new RegExp(`(?<!\\p{L})${p.words.map(escape).join(" +")}(?!\\p{L})`, "giu")))
      ranges.push([m.index, m.index + m[0].length]);
  return ranges;
}

const bare = new Map<string, string>();
for (const { section, text } of shownTexts(test)) {
  const ranges = covered(text);
  const starts = [...text.matchAll(/\p{L}+/gu)].map((m) => m.index);
  wordsOf(text).forEach(({ word, start, capital }, i) => {
    if (data.words[word] || ranges.some(([a, b]) => starts[i] >= a && starts[i] < b)) return;
    if ((capital && !start) || properNames.has(word) || test.names?.includes(word) || littleWords.has(stripDiacritics(word))) return;
    if (!bare.has(word)) bare.set(word, section);
  });
}

const label = (ref: Ref) => {
  const c = data.cards[ref];
  const card = c.card.en;
  return `${card.type === "grammar" ? `[G] ${card.title}` : stripMarkup(card.sk)}  (${c.place.level} u${c.place.unit} l${c.place.lesson})`;
};
if (args.includes("--links")) {
  console.log(`Phrases (${data.phrases.length}):`);
  for (const p of data.phrases) console.log(`  ${p.words.join(" ").padEnd(30)} → ${label(p.ref)}`);
  console.log(`\nWords (${Object.keys(data.words).length}):`);
  for (const [w, ref] of Object.entries(data.words).sort(([a], [b]) => a.localeCompare(b, "sk")))
    console.log(`  ${w.padEnd(18)} → ${label(ref)}`);
  console.log();
}
console.log(
  `${test.title}: ${data.phrases.length} phrases and ${Object.keys(data.words).length} words linked, ${glosses.length} glossed; ` +
    `${bare.size} shown words neither linked nor glossed`,
);
for (const [word, section] of bare) console.log(`  ${word.padEnd(18)} (task ${section}): gloss it, or point it at a card (pointers)`);

const missing = untranslated([
  ...(test.parts ?? []).map((p) => p.titleEn),
  ...test.sections.flatMap((s) => [
    s.taskEn,
    ...(s.kind === "compare" ? [s.note] : []),
    ...(s.kind === "write" ? s.criteria.map((c) => c.en) : []),
  ]),
]);
if (missing.length) console.log(`\nInstructions not translated into every language (instructions.ts):`);
for (const en of missing) console.log(`  ${en}`);

// Nothing links above the test's level: its learner may not have that course yet, and a
// word only a later course teaches is one this level's test shouldn't ask for. Point it
// at this level's card (pointers), or gloss it (the page shows a glossed word's meaning,
// not its link).
const rank = (level: string) => courses.findIndex((c) => c.level === level);
const glossed = new Set(test.sections.flatMap((s) => s.glosses ?? []).map((g) => g.sk.toLocaleLowerCase("sk")));
const tooHigh: [string, Ref][] = [
  ...data.phrases.map((p): [string, Ref] => [p.words.join(" "), p.ref]),
  ...Object.entries(data.words),
].filter(([w, ref]) => !glossed.has(w) && rank(data.cards[ref].place.level) > rank(test.level));
if (tooHigh.length) console.log(`\nLinked to a card above ${test.level} (point it at a card of ${test.level} or below, or gloss it):`);
for (const [w, ref] of tooHigh) console.log(`  ${w.padEnd(18)} → ${label(ref)}`);

// Emma and Lucia sound the same as in the course's dialogues (lib/course/cast).
const miscast = recordingsOf(test)
  .flat()
  .filter((l) => l.who && l.who in ANCHORED && (l.voice ?? "main") !== ANCHORED[l.who]);
if (miscast.length) console.log(`\nLines not in their speaker's voice (cast.ts, ANCHORED):`);
for (const l of miscast) console.log(`  ${l.who} (${l.voice ?? "main"}, not ${ANCHORED[l.who!]}): ${l.sk}`);
process.exit(bare.size || missing.length || tooHigh.length || miscast.length ? 1 : 0);
