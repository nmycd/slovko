// The word-form table's checks (src/lib/course/morphology):
//
//   npm run -s morph:check -- --golden    the hand-checked forms in golden.txt
//
// Exits with code 1 when anything fails.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { analyze, lexemesOf } from "../src/lib/course/morphology";

const args = process.argv.slice(2);
const failures: string[] = [];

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

if (args.includes("--golden")) golden();
else {
  console.error("Usage: npm run -s morph:check -- --golden");
  process.exit(2);
}
for (const f of failures) console.log(`  ${f}`);
process.exit(failures.length ? 1 : 0);
