// The coverage gate (CONTENT-PIPELINE.md, stage 3): does a level teach what its
// textbook and the outside standards say it must?
//
//   npm run -s course:coverage                 # A1, every unit
//   npm run -s course:coverage -- u5           # one unit's sections, plus the level-wide ones
//   npm run -s course:coverage -- a1 --detail  # also list every missing glossary word and point
//   npm run -s course:coverage -- a2           # A2 (or --course a2; a2-u5 or u5 for one unit)
//   npm run -s course:coverage -- --find 'kartou|v hotovosti'   # where the course says it
//   npm run -s course:coverage -- --inventory research/inventory/a1-draft   # another inventory folder
//   npm run -s course:coverage -- --planned    # checklist items checked per unit, as planned in stage 1
//
// Four checks:
//   1. Glossary: each textbook lesson's glossary against the words the course uses,
//      overall and by everyday field (needs the local inventory).
//   2. Core words: the level's everyday fields against the whole course.
//   3. Points: each textbook lesson's grammar, situations and functions, found by
//      their markers (needs the local inventory).
//   4. Checklist: the outside standard's items, each where the level says it's taught.
//   5. Reading texts: each word of a text taught before it, or from the book's glossary
//      and glossed; at least 80 % of its distinct words taught.
//
// The inventory is derived from a copyrighted book, so it lives in git-ignored
// research/ and may be missing: then 1 and 3 are skipped with a note. Exits with
// code 1 when anything is flagged.

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { courseById, isCourseId } from "../src/lib/course/courses";
import { levels } from "../src/lib/course/levels";
import type { ChecklistItem, WordField } from "../src/lib/course/levels/types";
import { analyze, lemmasOf, type Analysis } from "../src/lib/course/morphology";
import { courseArg } from "./course-files";
import { levelRows, markerTexts, norm, strip, tokens, vocabTexts, type Row } from "./course-text";

/** A field or a lesson's points below this share is flagged (justified in CONTENT-PIPELINE.md, stage 3). */
const FIELD_MIN = 0.7;
/** Per-unit glossary fields with fewer entries than this aren't flagged: one word would swing them 25 %+. */
const FIELD_MIN_ENTRIES = 4;
/** A reading text whose distinct words are taught before it below this share is flagged (the owner's "80 %"). */
const READ_MIN = 0.8;

const { files, rest: args } = courseArg();
const flagValue = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const findPattern = flagValue("--find");
const inventoryArg = flagValue("--inventory");
const detail = args.includes("--detail");
/** Check each checklist item against its whole unit (u4-rodina → u4), as planned in stage 1: for a backtest. */
const planned = args.includes("--planned");
const plain = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--find" && args[i - 1] !== "--inventory");
const levelKey = (plain.find((a) => /^[abc][12]$/i.test(a)) ?? files.course.id).toLowerCase();
/** What the level's unit and lesson ids start with: "" for A1, "a2-" for A2. */
const prefix = isCourseId(levelKey) ? courseById(levelKey).prefix : "";
/** A unit's number from its id ("a2-u5", or "u5" on the command line), or NaN. */
const unitOf = (name: string, exact = true) =>
  Number(new RegExp(`^(?:${prefix})?u(\\d+)${exact ? "$" : "(?:-|$)"}`, "i").exec(name)?.[1] ?? NaN);
const onlyUnits = plain.map((a) => unitOf(a)).filter((n) => !Number.isNaN(n));

const level = levels[levelKey];
if (!level) {
  console.error(`No level "${levelKey}". Levels: ${Object.keys(levels).join(", ")}.`);
  process.exit(2);
}

// ---------------------------------------------------------------- course text
// Rows and tokens come from scripts/course-text.ts, shared with other checks.

const priorLevels = level.knows ?? [];
const vocabRows = levelRows(level, vocabTexts);
/** Markers and probes also see lesson titles: "Abeceda a výslovnosť" teaches the alphabet. */
const markRows = levelRows(level, markerTexts, true);

// --------------------------------------------------------------- regexes

/** `\b` that knows Slovak letters (JavaScript's own only knows a–z). */
const BOUNDARY = "(?:(?<=\\p{L})(?!\\p{L})|(?<!\\p{L})(?=\\p{L}))";
const regex = (source: string) => new RegExp(source.replace(/\\b/g, BOUNDARY), "iu");

/** The first row (in course order) that matches, or none. */
const firstHit = (re: RegExp, among: Row[] = markRows) => among.find((r) => re.test(r.text));

if (findPattern !== undefined) {
  const re = regex(findPattern);
  const hits = markRows.filter((r) => re.test(r.text));
  console.log(`${hits.length} hits for /${findPattern}/`);
  for (const h of hits.slice(0, 60)) console.log(`  ${h.where} [${h.type}] ${h.text.slice(0, 150)}`);
  process.exit(0);
}

// ------------------------------------------------------- word matching
// The comparison's stem matcher (research/comparison/tools/vocab.js), so the
// numbers are comparable: a word counts as used when a token starts with its
// first n − 2 letters (at least 4), plus verb stems and a few irregular forms.

/** Token → the first place it occurs, in course order. */
function tokenIndex(from: Row[]) {
  const index = new Map<string, Row>();
  for (const r of from) for (const t of tokens(r.text)) if (!index.has(t)) index.set(t, r);
  return index;
}

const IRREGULAR: Record<string, string[]> = {
  mať: ["mám", "máš", "má", "máme", "máte", "majú", "mal"],
  byť: ["som", "si", "je", "sme", "ste", "sú", "bol"],
  ísť: ["idem", "ideš", "ide", "ideme", "idete", "idú", "išiel", "išla", "išli", "choď"],
  jesť: ["jem", "ješ", "jeme", "jete", "jedia", "jedol", "jedla"],
  piť: ["pijem", "piješ", "pije", "pijú", "pil"],
  žiť: ["žijem", "žiješ", "žije", "žijú", "žil"],
  brať: ["beriem", "berieš", "berie", "berú", "bral"],
  spať: ["spím", "spíš", "spí", "spia", "spal"],
  stáť: ["stojí", "stojím", "stoja", "stál"],
  chcieť: ["chcem", "chceš", "chce", "chceme", "chcete", "chcú", "chcel"],
  môcť: ["môžem", "môžeš", "môže", "môžu", "mohol", "mohla"],
  vedieť: ["viem", "vieš", "vie", "vieme", "viete", "vedia", "vedel"],
  prísť: ["prídem", "prídeš", "príde", "prídu", "prišiel", "prišla"],
  odísť: ["odídem", "odíde", "odišiel", "odišla"],
  niesť: ["nesiem", "nesie", "niesol"],
  pes: ["psa", "psy", "psov"],
  deň: ["dňa", "dni", "dňoch"],
  otec: ["otca", "otcovia"],
  človek: ["ľudia", "človeka"],
  dieťa: ["deti", "dieťaťa"],
};

function variants(w: string) {
  const v = [w.slice(0, w.length <= 4 ? w.length : Math.max(4, w.length - 2))];
  if (IRREGULAR[w]) v.push(...IRREGULAR[w]);
  if (/ovať$/.test(w)) v.push(w.slice(0, -4) + "uj");
  else if (/ieť$/.test(w) && w.length >= 6) v.push(w.slice(0, -3) + "í", w.slice(0, -3) + "e");
  else if (/núť$/.test(w)) v.push(w.slice(0, -3) + "n");
  else if (/[aá]ť$/.test(w) && w.length >= 6) v.push(w.slice(0, -2));
  else if (/iť$/.test(w) && w.length >= 5) v.push(w.slice(0, -2) + "í", w.slice(0, -2) + "i");
  if (/ec$/.test(w) && w.length >= 5) v.push(w.slice(0, -2) + "c");
  if (/eň$/.test(w) && w.length >= 5) v.push(w.slice(0, -2) + "n", w.slice(0, -2) + "ň");
  if (/ok$/.test(w) && w.length >= 6) v.push(w.slice(0, -2) + "k");
  return v;
}

/** Where the course first uses a word (any form), or undefined. */
function findWord(index: Map<string, Row>, word: string) {
  // Tokens are runs of letters, so a hyphenated word ("e-mail") is matched by its last part.
  const w = norm(word).replace(/^.*-(?=\p{L}{3,}$)/u, "");
  const vs = variants(w);
  for (const [t, row] of index)
    for (const st of vs) if (IRREGULAR[w]?.includes(st) ? t === st : t.startsWith(st)) return row;
  return undefined;
}

const LITTLE = new Set(
  "sa si na v vo z zo s so do o a k ku po pre za od pri je to mi ti sú som nie ne sk sg pl form neform".split(" "),
);

/** An entry counts as used when all its content words are: "platiť kartou" needs both. */
function entryUsed(index: Map<string, Row>, entry: string) {
  const words = tokens(entry).filter((w) => !LITTLE.has(w) && w.length >= 2);
  const missing = words.filter((w) => !findWord(index, w));
  return { used: missing.length === 0, missing, words };
}

const vocabIndex = tokenIndex(vocabRows);

// The same, by lemma (the word table, src/lib/course/morphology), printed beside the
// legacy counts in parts 1 and 2 ("· lemma 12/15") until it replaces them; the legacy
// matcher still decides their flags. A form adds its usual reading (je: byť), and an
// adverb its adjective (pomaly: pomalý).
const usualLemmas = (form: string) => {
  const usual = lemmasOf(form)[0];
  if (!usual) return [];
  const adverb = analyze(form).find((r) => r.lemma === usual && r.via === "adv");
  return adverb?.base ? [usual, adverb.base] : [usual];
};
const vocabLemmas = new Set(vocabRows.flatMap((r) => tokens(r.text).flatMap(usualLemmas)));
/** A book or field word the course teaches in some form: any of its readings (it comes without context). */
const lemmaUsed = (word: string) =>
  analyze(word).some((r) => vocabLemmas.has(r.lemma) || (r.via === "adv" && !!r.base && vocabLemmas.has(r.base)));
const entryUsedByLemma = (entry: string) => tokens(entry).filter((w) => !LITTLE.has(w) && w.length >= 2).every(lemmaUsed);

/** Also intro notes and grammar-card text: a word found only here is mentioned, not taught. */
const mentionIndex = tokenIndex(markRows);
const mentioned = (word: string) => {
  const row = findWord(mentionIndex, word);
  return row ? `${word} (mentioned in ${row.where})` : word;
};

// ----------------------------------------------------------- reporting

const flags: string[] = [];
const pct = (k: number, n: number) => (n ? `${Math.round((100 * k) / n)}%` : "–");
const shown = (unit: number) => !onlyUnits.length || onlyUnits.includes(unit);
const heading = (s: string) => console.log(`\n${s}\n${"─".repeat(Math.min(78, s.length))}`);

console.log(`Coverage gate, ${level.name}: ${level.units.length} units, ${level.units.reduce((n, u) => n + u.lessons.length, 0)} lessons`);
if (priorLevels.length) console.log(`Words from ${priorLevels.map((p) => p.name).join(", ")} count as known.`);

// Decisions from the coverage review (stage 4): "id<TAB>verdict<TAB>note", next to the inventory.
type Verdict = "taught" | "skip" | "open" | "missing";
const decisions = new Map<string, { verdict: Verdict; note: string }>();

function readTsv(file: string) {
  return readFileSync(file, "utf8")
    .split("\n")
    .slice(1)
    .filter((l) => l.trim() && !l.startsWith("#"))
    .map((l) => l.split("\t"));
}

const inventory = level.textbook && resolve(inventoryArg ?? level.textbook.inventory);
const haveInventory = !!inventory && existsSync(inventory);
if (level.textbook && !haveInventory)
  console.log(
    `\nNo textbook inventory at ${inventoryArg ?? level.textbook.inventory} (it's local only: CONTENT-PIPELINE.md, stage 1).` +
      `\nGlossary and points checks skipped; core words and the checklist still run.`,
  );
if (haveInventory && existsSync(join(inventory!, "decisions.tsv")))
  for (const [id, verdict, note = ""] of readTsv(join(inventory!, "decisions.tsv")))
    if (id && verdict) decisions.set(id.trim(), { verdict: verdict.trim() as Verdict, note: note.trim() });

/** The field(s) a glossary entry belongs to, by its words. */
const fieldOf = new Map<string, WordField[]>();
for (const f of level.fields)
  for (const w of f.words) fieldOf.set(norm(w), [...(fieldOf.get(norm(w)) ?? []), f]);

// ------------------------------------------------------- 1. glossary

if (haveInventory) {
  heading(`1. Textbook glossary, by lesson (fields under ${FIELD_MIN * 100}% with ${FIELD_MIN_ENTRIES}+ entries are flagged)`);
  console.log("A word counts as taught when the course uses it anywhere. \"!\" = flagged.");
  let all = 0,
    allUsed = 0,
    allByLemma = 0;
  for (const { lesson, unit } of level.textbook!.lessons) {
    const file = join(inventory!, `glossary-L${lesson}.tsv`);
    if (!existsSync(file)) {
      if (shown(unit)) console.log(`  L${lesson}: no glossary-L${lesson}.tsv`);
      continue;
    }
    const entries = readTsv(file)
      .map(([sk, , , section = "word", field]) => ({ sk: sk?.trim() ?? "", section: section.trim() || "word", field: field?.trim() }))
      .filter((g) => g.sk && !/ = /.test(g.sk));
    const results = entries.map((g) => ({ ...g, ...entryUsed(vocabIndex, g.sk), byLemma: entryUsedByLemma(g.sk) }));
    const used = results.filter((r) => r.used).length;
    const usedByLemma = results.filter((r) => r.byLemma).length;
    all += results.length;
    allUsed += used;
    allByLemma += usedByLemma;
    if (!shown(unit)) continue;
    const phrases = results.filter((r) => r.section === "phrase");
    const byField = new Map<string, { n: number; k: number; kl: number; missing: string[] }>();
    for (const r of results) {
      if (r.section === "phrase") continue;
      // A field's core words only: "mäso" is food, "bravčové mäso" isn't counted.
      const names = r.field
        ? [r.field]
        : r.words.length
          ? (fieldOf.get(r.words[0]) ?? [])
              .map((f) => f.name)
              .filter((name) => r.words.every((w) => fieldOf.get(w)?.some((f) => f.name === name)))
          : [];
      for (const name of names) {
        const b = byField.get(name) ?? { n: 0, k: 0, kl: 0, missing: [] };
        b.n++;
        if (r.used) b.k++;
        if (r.byLemma) b.kl++;
        else b.missing.push(r.sk);
        byField.set(name, b);
      }
    }
    console.log(
      `\n${prefix}u${unit} ← L${lesson}: ${results.length} entries, ${used} taught (${pct(used, results.length)}); ` +
        `phrases ${phrases.filter((r) => r.used).length}/${phrases.length}` +
        ` · lemma ${usedByLemma} (${pct(usedByLemma, results.length)}); ${phrases.filter((r) => r.byLemma).length}/${phrases.length}`,
    );
    const cells: string[] = [];
    for (const f of level.fields) {
      const b = byField.get(f.name);
      if (!b) continue;
      const low = b.n >= FIELD_MIN_ENTRIES && b.k / b.n < FIELD_MIN;
      const decided = decisions.get(`L${lesson}:${f.name}`);
      if (low && !(decided && decided.verdict !== "open" && decided.verdict !== "missing"))
        flags.push(`glossary L${lesson} ${f.name}: ${b.k}/${b.n}`);
      cells.push(
        `${low ? "!" : " "}${f.name} ${b.k}/${b.n} · lemma ${b.kl}/${b.n}${low ? ` (missing ${b.missing.map(mentioned).join(", ")})` : ""}`,
      );
    }
    for (const c of cells) console.log(`   ${c}`);
    if (detail) {
      console.log(`   not taught: ${results.filter((r) => !r.used).map((r) => (r.section === "phrase" ? `[${r.sk}]` : r.sk)).join(", ")}`);
      const onlyLemma = results.filter((r) => r.byLemma && !r.used).map((r) => r.sk);
      const onlyLegacy = results.filter((r) => r.used && !r.byLemma).map((r) => r.sk);
      if (onlyLemma.length) console.log(`   · taught by lemma only: ${onlyLemma.join(", ")}`);
      if (onlyLegacy.length) console.log(`   · taught by letters only: ${onlyLegacy.join(", ")}`);
    }
  }
  if (!onlyUnits.length)
    console.log(
      `\nAll lessons: ${all} entries, ${allUsed} taught (${pct(allUsed, all)}). Not gated: see stage 3.` +
        ` · lemma ${allByLemma} (${pct(allByLemma, all)})`,
    );
}

// ------------------------------------------------------- 2. core words

heading(`2. Core words by field, whole course (under ${FIELD_MIN * 100}% is flagged)`);
if (!level.fields.length) {
  console.log(`No fields for ${level.name} yet: fill them in src/lib/course/levels/${level.key}.ts.`);
  flags.push(`fields ${level.name}: none`);
}
for (const f of level.fields) {
  const missing = f.words.filter((w) => !findWord(vocabIndex, w));
  const k = f.words.length - missing.length;
  const missingByLemma = f.words.filter((w) => !entryUsedByLemma(w));
  const kl = f.words.length - missingByLemma.length;
  const low = k / f.words.length < FIELD_MIN;
  const decided = decisions.get(`field:${f.name}`);
  const excused = decided && (decided.verdict === "skip" || decided.verdict === "taught");
  if (low && !excused) flags.push(`core words ${f.name}: ${k}/${f.words.length}`);
  console.log(
    `${low ? (excused ? "~" : "!") : " "} ${f.name.padEnd(30)} ${String(k).padStart(2)}/${String(f.words.length).padEnd(2)} ${pct(k, f.words.length).padStart(4)}` +
      ` · lemma ${String(kl).padStart(2)} ${pct(kl, f.words.length).padStart(4)}` +
      `${f.control ? "  (control)" : ""}${missing.length ? `  missing: ${missing.map(mentioned).join(", ")}` : ""}`,
  );
  if (detail) {
    const onlyLemma = missing.filter((w) => !missingByLemma.includes(w));
    const onlyLegacy = missingByLemma.filter((w) => !missing.includes(w));
    if (onlyLemma.length) console.log(`    · taught by lemma only: ${onlyLemma.join(", ")}`);
    if (onlyLegacy.length) console.log(`    · taught by letters only: ${onlyLegacy.join(", ")}`);
  }
}

// ------------------------------------------------------- 3. points

type Point = { id: string; kind: string; point: string; pages: string; markers: string };
const VERDICT_ORDER = ["taught", "skip", "missing", "open high", "open medium", "open low", "open unrated"];

if (haveInventory) {
  heading("3. Textbook points: grammar, situations, functions (every miss must be decided)");
  console.log('A point is found when each of its marker groups matches somewhere in the course. "!" = flagged.');
  const totals = { n: 0, found: 0, decided: 0, flagged: 0 };
  const verdicts: Record<string, number> = {};
  for (const { lesson, unit } of level.textbook!.lessons) {
    const file = join(inventory!, `points-L${lesson}.tsv`);
    if (!existsSync(file)) {
      if (shown(unit)) console.log(`  L${lesson}: no points-L${lesson}.tsv`);
      continue;
    }
    const points: Point[] = readTsv(file).map(([id, kind, point, pages, markers]) => ({
      id: id.trim(),
      kind: kind?.trim(),
      point: point?.trim(),
      pages: pages?.trim(),
      markers: markers?.trim() ?? "",
    }));
    const lines: string[] = [];
    let found = 0,
      decided = 0;
    for (const p of points) {
      let hits: (Row | undefined)[];
      try {
        hits = p.markers.split(" ; ").map((m) => firstHit(regex(m.trim())));
      } catch (err) {
        flags.push(`points ${p.id}: bad marker (${(err as Error).message})`);
        lines.push(`!  ${p.id} bad marker: ${p.markers}`);
        continue;
      }
      const isFound = p.markers !== "" && hits.every(Boolean);
      const d = decisions.get(p.id);
      if (d) {
        // An open gap's note may start with its importance ("high: …"), counted apart.
        const key = d.verdict === "open" ? `open ${/^(high|medium|low):/.exec(d.note)?.[1] ?? "unrated"}` : d.verdict;
        verdicts[key] = (verdicts[key] ?? 0) + 1;
      }
      // A decision overrides the markers: "taught" (under another form) and "skip" count,
      // "missing" (the markers matched something else) and "open" (a known gap) don't.
      const ok = d ? d.verdict === "taught" || d.verdict === "skip" : isFound;
      if (isFound) found++;
      if (ok && !isFound) decided++;
      if (!ok) flags.push(`points ${p.id} (${prefix}u${unit}): ${p.point}`);
      const where = isFound ? [...new Set(hits.map((h) => h!.where))].join(", ") : "";
      if (!ok || detail || d)
        lines.push(
          `${ok ? (isFound ? " ✓" : " ~") : "! "} ${p.id.padEnd(7)} ${p.kind.padEnd(13)} ${p.point}` +
            (isFound ? `  [${where}]` : `  [${p.markers}]`) +
            (d ? `\n             ${d.verdict}: ${d.note}` : ""),
        );
    }
    totals.n += points.length;
    totals.found += found;
    totals.decided += decided;
    totals.flagged += lines.filter((l) => l.startsWith("!")).length;
    if (!shown(unit)) continue;
    const flagged = lines.filter((l) => l.startsWith("!")).length;
    console.log(`\n${prefix}u${unit} ← L${lesson}: ${points.length} points, ${found} found (${pct(found, points.length)}), ${decided} decided otherwise, ${flagged} flagged`);
    for (const l of lines) console.log(`  ${l}`);
  }
  if (!onlyUnits.length)
    console.log(
      `\nAll lessons: ${totals.n} points, ${totals.found} found (${pct(totals.found, totals.n)}), ` +
        `${totals.decided} decided otherwise, ${totals.flagged} flagged. ` +
        `Decisions: ${
          Object.entries(verdicts)
            .sort(([a], [b]) => VERDICT_ORDER.indexOf(a) - VERDICT_ORDER.indexOf(b))
            .map(([v, n]) => `${v} ${n}`)
            .join(", ") || "none"
        }.`,
    );
}

// ------------------------------------------------------- 4. checklist

heading(`4. ${level.name} checklist from outside standards`);
if (!level.checklist.length) {
  console.log(`No checklist for ${level.name} yet: fill it in src/lib/course/levels/${level.key}.ts before writing units.`);
  flags.push(`checklist ${level.name}: empty`);
}
const lessonIds = new Set(level.units.flatMap((u) => u.lessons.map((l) => l.id)));
const unitNumbers = new Set(level.units.map((u) => u.number));

function checkItem(item: ChecklistItem): { mark: string; note: string; flagged: boolean } {
  if (!item.in.length) return { mark: "!", note: "not placed in any unit", flagged: true };
  const problems: string[] = [];
  const scope: Row[] = [];
  const places = planned
    ? [...new Set(item.in.map((p) => p.replace(new RegExp(`^((?:${prefix})?u\\d+)-.*`), "$1")))]
    : item.in;
  for (const place of places) {
    const unit = unitOf(place); // "a2-u5", or "u5" in the level's own file
    if (!Number.isNaN(unit)) {
      if (!unitNumbers.has(unit)) problems.push(`${place} doesn't exist yet`);
      else scope.push(...markRows.filter((r) => !r.prior && r.unit === unit));
    } else if (!lessonIds.has(place)) problems.push(`no lesson ${place}`);
    else scope.push(...markRows.filter((r) => !r.prior && r.where === place));
  }
  if (!problems.length && !scope.length) problems.push(`nothing written in ${places.join(", ")} yet`);
  if (item.probe && scope.length)
    for (const group of item.probe.split(" ; "))
      if (!firstHit(regex(group.trim()), scope)) problems.push(`/${group.trim()}/ not found in ${places.join(", ")}`);
  if (problems.length) return { mark: "!", note: problems.join("; "), flagged: true };
  if (item.open) return { mark: "~", note: `open: ${item.open}`, flagged: true };
  return { mark: "✓", note: "", flagged: false };
}

for (const kind of ["grammar", "situation", "topic", "can-do"] as const) {
  const items = level.checklist.filter((i) => i.kind === kind);
  if (!items.length) continue;
  const relevant = items.filter(
    (i) => !onlyUnits.length || i.in.some((p) => onlyUnits.includes(unitOf(p, false))),
  );
  if (!relevant.length) continue;
  console.log(`\n${kind}`);
  for (const item of relevant) {
    const r = checkItem(item);
    if (r.flagged) flags.push(`checklist ${item.id}: ${r.note}`);
    console.log(
      `${r.mark === "✓" ? " " : r.mark} ${item.id.padEnd(22)} ${item.item}  [${item.in.join(", ") || "–"}]` +
        (r.note ? `\n${" ".repeat(25)}${r.note}` : ""),
    );
  }
}
const counted = level.checklist.map(checkItem);
if (!onlyUnits.length && level.checklist.length)
  console.log(
    `\n${counted.filter((r) => r.mark === "✓").length} of ${level.checklist.length} items covered, ` +
      `${counted.filter((r) => r.mark === "~").length} open, ${counted.filter((r) => r.mark === "!").length} failing.`,
  );
if (Object.keys(level.sources).length)
  console.log(`\nSources: ${Object.entries(level.sources).map(([k, v]) => `${k} = ${v}`).join("; ")}`);

// ------------------------------------------------------- 5. reading texts
// A text's word is taught when the course used it before, in that form or as another form
// of the same word, looked up in the word table (src/lib/course/morphology: múzea is
// múzeum, nemám is mať; cestuje isn't cesto). An adverb and its adjective count as one
// word (pomaly, pomalý). Another word made from a taught one (a participle, a verbal noun,
// a possessive) is a new word: it needs a gloss, shown "from X".
//
// A word the table doesn't know falls back to the letter matcher below, marked
// "unverified" (add it to the table: AUTHORING.md). A shared start isn't enough for that
// matcher: veľmi isn't veľký, študentskú isn't študentka. So a form is a stem of at least
// three letters plus an ending from the list below (case, number, gender, person, tense,
// comparison), and a word made from another is a new word.

const cross = (heads: string[], tails: string[]) => heads.flatMap((h) => tails.map((t) => h + t));
/** Hard adjectives' endings, and the same shortened after a long syllable (piaty, piateho). */
const ADJ_HARD = ["ý", "á", "é", "ého", "ému", "om", "ým", "ú", "ou", "ej", "í", "ých", "ými"];
const ADJ_SOFT = ["í", "ia", "ie", "ieho", "iemu", "om", "ím", "iu", "ou", "ej", "ích", "ími"];
const ENDINGS = new Set([
  // nouns, dievča (dieťaťu), pronouns (môjho, nášmu, mojich, našim)
  ...["", "a", "á", "e", "é", "i", "í", "o", "u", "ú", "y", "ou", "om", "ov", "ej", "ám", "am", "ách", "ach", "ami"],
  ...["och", "ovi", "ovia", "mi", "ia", "ie", "iu", "ím", "iam", "iach", "iami"],
  ...["aťa", "aťu", "ati", "aťom", "atá", "at", "atám", "atách", "atami", "ho", "mu", "ich", "im", "imi"],
  // adjectives and their comparatives
  ...ADJ_HARD, ...["y", "eho", "emu", "ym", "ych", "ymi"], ...ADJ_SOFT, ...cross(["ejš", "š"], ADJ_SOFT),
  // verbs: infinitive, present, past, imperative. Not the past in -el of -ieť verbs
  // (bolieť: bolí, bolela), which isn't made from the infinitive like the others.
  ...["ť", "ať", "áť", "iť", "ieť", "uť", "úť", "ovať", "m", "š", "me", "te", "jú", "ajú", "ejú"],
  ...["ám", "áš", "áme", "áte", "aš", "ame", "ate", "em", "eš", "eme", "ete", "ím", "íš", "íme", "íte"],
  ...["im", "iš", "ime", "ite", "iem", "ieš", "ieme", "iete", "ujem", "uješ", "uje", "ujeme", "ujete", "ujú"],
  ...["jem", "ješ", "je", "jeme", "jete", "núť", "nuť", "nem", "neš", "ne", "neme", "nete", "nú", "ni", "nime", "nite"],
  ...["l", "la", "lo", "li", "al", "ala", "alo", "ali", "il", "ila", "ilo", "ili", "ol", "ul", "ula", "ulo", "uli"],
  ...["oval", "ovala", "ovalo", "ovali", "j", "jme", "jte", "aj", "ajme", "ajte", "uj", "ujme", "ujte"],
]);
/** Possessives made from a name (Marekov, Emmina), paired only with the name: Marek, Emma. */
const POSSESSIVE = new Set(cross(["ov", "in"], ["", "a", "o", "ho", "mu", "om", "ým", "u", "ou", "ej", "i", "e", "ých", "ými"]));
/** Prepositions and other words without endings match only themselves: pred isn't predám, veľa isn't veľmi. */
const UNINFLECTED = new Set(
  ("bez cez pod nad pred pri pre medzi okolo oproti proti vedľa podľa počas kvôli okrem napriek namiesto blízko " +
    "ale alebo ako kde kedy kam tam tak teraz potom dnes ešte len tiež trochu veľa veľmi spolu hneď sem von vraj").split(" "),
);
const irregularOf = new Map(Object.entries(IRREGULAR).flatMap(([word, forms]) => [word, ...forms].map((f) => [f, word])));
/** Forms of one irregular word (deň, dni). */
const irregular = (a: string, b: string) => irregularOf.has(a) && irregularOf.get(a) === irregularOf.get(b);
/** Irregular forms of three letters (sme, bol) are too short for a stem: bol takes only -a, -o, -i (bola), so bolí isn't bol. */
const shortIrregular = (w: string) => w.length <= 3 && irregularOf.has(w) && !(w in IRREGULAR);

const SOFT: Record<string, string> = { ď: "d", ť: "t", ň: "n", ľ: "l" };
const LONG: Record<string, string> = { í: "i", á: "a", ú: "u", ý: "y", ie: "e", ia: "a", ô: "o", é: "e" };
const SHORTENED: Record<string, string> = { í: "i", á: "a", ú: "u", ý: "y", é: "e", ó: "o" };

/**
 * What's left of two words after their stem, when it isn't an ending on each: ď ť ň ľ
 * spelled d t n l before e and i (učiteľ, učitelia); a fleeting vowel (pondelok, pondelka;
 * sestra, sestier; kaviareň, kaviarne); a vowel lengthened in the genitive plural (hodina,
 * hodín); k h ch → c z s before -i (Slovák, Slováci; všetky, všetci).
 */
function alternation(r1: string, r2: string) {
  const hardened = SOFT[r1[0]] === r2[0] && /^[eií]/.test(r2.slice(1));
  if (hardened && ENDINGS.has(r1.slice(1)) && ENDINGS.has(r2.slice(1))) return true;
  const fleeting = /^(?:o|e|ie|ô)(\p{L})$/u.exec(r1);
  if (fleeting && (fleeting[1] === r2[0] || (SOFT[fleeting[1]] === r2[0] && /^[eií]/.test(r2.slice(1)))) && ENDINGS.has(r2.slice(1)))
    return true;
  const longer = /^(í|á|ú|ý|ie|ia|ô|é)([^aáäeéiíoóôuúyý]+)$/u.exec(r1);
  if (longer && r2.startsWith(LONG[longer[1]] + longer[2]) && ENDINGS.has(r2.slice(1 + longer[2].length))) return true;
  return [["k", "c"], ["h", "z"], ["ch", "s"]].some(
    ([from, to]) => r1.startsWith(from) && ENDINGS.has(r1.slice(from.length)) && r2 === `${to}i`,
  );
}

const prefixLength = (a: string, b: string) => {
  let k = 0;
  while (k < a.length && k < b.length && a[k] === b[k]) k++;
  return k;
};
/** A shared start of all but the last two letters of the shorter word, and at least three. */
const sharesStart = (a: string, b: string) => prefixLength(a, b) >= Math.max(3, Math.min(a.length, b.length) - 2);

/**
 * Two forms of one word, as near as letters tell: the same; forms of one irregular word
 * (deň, dni); or sharing a start (above) in which a stem of three letters or more ends,
 * followed by an ending on each (vstáva and vstávam, prednáške and prednášky, Emmou and
 * Emma) or one of the alternations above. The stem's last vowel may differ in length
 * (učím, učiť).
 */
function sameWord(a: string, b: string) {
  if (a === b || irregular(a, b)) return true;
  if (UNINFLECTED.has(a) || UNINFLECTED.has(b)) return false;
  for (const [x, y] of [[a, b], [b, a]])
    if (shortIrregular(x)) return x.endsWith("l") && y.length === x.length + 1 && y.startsWith(x) && "aoi".includes(y.at(-1)!);
  const k = prefixLength(a, b);
  const lengthOnly = k < a.length && k < b.length && (SHORTENED[a[k]] === b[k] || SHORTENED[b[k]] === a[k]);
  if (lengthOnly && k + 1 >= Math.max(3, Math.min(a.length, b.length) - 2) && ENDINGS.has(a.slice(k + 1)) && ENDINGS.has(b.slice(k + 1)))
    return true;
  if (!sharesStart(a, b)) return false;
  for (let s = k; s >= 3; s--) {
    const [ra, rb] = [a.slice(s), b.slice(s)];
    if (ENDINGS.has(ra) && ENDINGS.has(rb)) return true;
    if ((POSSESSIVE.has(ra) && (rb === "" || rb === "a")) || (POSSESSIVE.has(rb) && (ra === "" || ra === "a"))) return true;
    if (alternation(ra, rb) || alternation(rb, ra)) return true;
  }
  return false;
}

heading("5. Reading texts: each word taught before the text, or from the book's glossary and glossed");
{
  // Words the learner has met so far, in course order: taught (vocabulary), and also
  // only mentioned (in a note or a grammar card's text); as forms and as lemmas. A form
  // with two readings adds only its usual one (je: byť, not jesť); an adverb adds its
  // adjective too (teplo: teplý).
  type Met = { forms: Set<string>; lemmas: Set<string> };
  const learn = (into: Met, words: string[]) => {
    for (const w of words) {
      into.forms.add(w);
      for (const lemma of usualLemmas(w)) into.lemmas.add(lemma);
    }
    return into;
  };
  const taught = learn({ forms: new Set(), lemmas: new Set() }, vocabRows.filter((r) => r.prior).flatMap((r) => tokens(r.text)));
  const met = learn({ forms: new Set(), lemmas: new Set() }, markRows.filter((r) => r.prior).flatMap((r) => tokens(r.text)));
  // A negated form (nebola, nezvonil) is also looked up without its ne-.
  const forms = (w: string, readings: Analysis[]) =>
    readings.some((r) => r.via === "neg") || (!readings.length && w.startsWith("ne") && w.length > 4) ? [w, w.slice(2)] : [w];
  type Before = { form: string } | { lemma: string } | { from: string } | { stem: string };
  /**
   * How a text's word was met before: in this form, as another form of its lemma (any of
   * its readings), as the word it's made from (it's still new), or, when the table doesn't
   * know it, by letters (unverified). Undefined: not met.
   */
  const metAs = ({ forms: words, lemmas }: Met, w: string): Before | undefined => {
    const readings = analyze(w);
    for (const f of forms(w, readings)) if (words.has(f)) return { form: f };
    if (!readings.length) {
      const before = [...words];
      for (const f of forms(w, readings)) if (before.some((t) => irregular(t, f))) return { form: f };
      for (const f of forms(w, readings)) {
        const stem = before.find((t) => sameWord(t, f));
        if (stem) return { stem };
      }
      return undefined;
    }
    const lemma =
      readings.find((r) => lemmas.has(r.lemma))?.lemma ??
      readings.find((r) => r.via === "adv" && lemmas.has(r.base!))?.base;
    if (lemma) return { lemma };
    const from = readings.find((r) => r.base && lemmas.has(r.base))?.base;
    return from ? { from } : undefined;
  };
  const isTaught = (b: Before | undefined) => !!b && !("from" in b);

  // The book's glossaries are a text's extended vocabulary: words from its unit's book
  // lesson and earlier ones (an earlier level's all count), shown glossed. Only their
  // Slovak is read: the book's English stays out of the course.
  const glossaryWords = (dir: string | undefined, lessons: number[]) =>
    lessons.flatMap((n) => {
      const file = dir && join(dir, `glossary-L${n}.tsv`);
      return file && existsSync(file) ? readTsv(file).flatMap(([sk = ""]) => tokens(sk)) : [];
    });
  const priorGlossary = priorLevels.flatMap((p) =>
    p.textbook ? glossaryWords(resolve(p.textbook.inventory), p.textbook.lessons.map((l) => l.lesson)) : [],
  );
  const glossaryFor = new Map<number, string[]>();
  const glossary = (unit: number) => {
    if (!glossaryFor.has(unit)) {
      const lessons = (level.textbook?.lessons ?? []).filter((l) => l.unit <= unit).map((l) => l.lesson);
      const words = [...new Set([...priorGlossary, ...glossaryWords(haveInventory ? inventory! : undefined, lessons)])];
      glossaryFor.set(unit, words.filter((w) => w.length >= 2 && !LITTLE.has(w)));
    }
    return glossaryFor.get(unit)!;
  };
  // The glossary's words and their lemmas (every reading: the book gives no context).
  const glossaryLemmasFor = new Map<number, Set<string>>();
  const glossaryLemmas = (unit: number) => {
    if (!glossaryLemmasFor.has(unit))
      glossaryLemmasFor.set(unit, new Set(glossary(unit).flatMap((g) => [g, ...analyze(g).map((r) => r.lemma)])));
    return glossaryLemmasFor.get(unit)!;
  };
  // Looser than "taught": a word made from a glossary word (plávanie from plávať) may be glossed too.
  const inGlossary = (unit: number, w: string) => {
    const readings = analyze(w);
    if (readings.length) {
      const words = glossaryLemmas(unit);
      return words.has(w) || readings.some((r) => words.has(r.lemma) || (!!r.base && words.has(r.base)));
    }
    return forms(w, readings).some((f) =>
      glossary(unit).some(
        (g) => findWord(new Map([[f, undefined as unknown as Row]]), g) !== undefined || f === g || sharesStart(f, g) || irregular(f, g),
      ),
    );
  };
  if (!haveInventory)
    console.log("No textbook inventory: glossed words aren't checked against the book's glossary.");

  let texts = 0;
  for (const u of level.units)
    for (const l of u.lessons)
      for (const e of l.exercises) {
        if (e.type === "read") {
          texts++;
          const where = `${l.id}#${e.id}`;
          const words = [...new Set(tokens(strip([e.title ?? "", ...e.text].join(" "))))].filter(
            (w) => w.length >= 2 && !LITTLE.has(w),
          );
          const glossed = new Set((e.glosses ?? []).flatMap((g) => tokens(g.sk)));
          const problems: string[] = [];
          const shownGlossed: string[] = [];
          // Words with two readings that count as taught by the less usual one (--detail).
          const readAs: string[] = [];
          for (const w of words) {
            // A word taught in another form may still be glossed (bolela, after bolí): the
            // writer decides whether the learner will know it.
            const before = metAs(taught, w);
            const from = before && "from" in before ? ` (made from ${before.from})` : "";
            const usual = lemmasOf(w)[0];
            if (before && "lemma" in before && usual && before.lemma !== usual && analyze(w).some((r) => r.lemma === before.lemma))
              readAs.push(`${w}: ${before.lemma}, not ${usual}`);
            if (before && "form" in before && glossed.has(w)) problems.push(`${w} is glossed but taught before`);
            else if (!isTaught(before) && !glossed.has(w))
              problems.push(
                `${w} isn't taught before it${from}${isTaught(metAs(met, w)) ? " (only in a note)" : ""}: ` +
                  (!haveInventory || inGlossary(u.number, w) ? "gloss it" : "not in the book's glossary either"),
              );
            // Only a new word needs the book's glossary; one taught in another form is glossed by choice.
            else if (glossed.has(w) && haveInventory && !isTaught(before) && !inGlossary(u.number, w))
              problems.push(`${w} is glossed, but not in the book's glossary up to this unit`);
            else if (glossed.has(w))
              shownGlossed.push(
                !before || "form" in before
                  ? w
                  : "lemma" in before
                    ? `${w} (${before.lemma} taught before)`
                    : "from" in before
                      ? `${w} (from ${before.from})`
                      : `${w} (${before.stem} taught before, unverified)`,
              );
          }
          const taughtCount = words.length - shownGlossed.length - problems.length;
          if (words.length && taughtCount / words.length < READ_MIN)
            problems.push(
              `only ${Math.round((100 * taughtCount) / words.length)} % of its words are taught before it ` +
                `(under ${100 * READ_MIN} %): gloss fewer, or say it with taught words`,
            );
          for (const p of problems) flags.push(`reading ${where}: ${p}`);
          if (shown(u.number)) {
            console.log(
              `${problems.length ? "!" : " "} ${where}${l.draft ? " (draft)" : ""}: ${e.text.length} sentences, ` +
                `${e.questions.length} questions, ${words.length} words, ${taughtCount} taught before it` +
                (shownGlossed.length ? `, glossed: ${shownGlossed.join(", ")}` : ""),
            );
            for (const p of problems) console.log(`    ${p}`);
            if (detail && readAs.length) console.log(`    read as: ${readAs.join("; ")}`);
          }
        }
        learn(taught, tokens(strip(vocabTexts(e).join(" "))));
        learn(met, tokens(strip(markerTexts(e).join(" "))));
      }
  if (!texts) console.log("No reading texts yet.");
}

// ------------------------------------------------------------- result

heading(flags.length ? `${flags.length} flagged` : "✓ nothing flagged");
for (const f of flags) console.log(`  ${f}`);
process.exit(flags.length ? 1 : 0);
