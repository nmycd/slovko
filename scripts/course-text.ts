// The course's Slovak as the coverage gate reads it (scripts/course-coverage.ts): rows
// of what the learner sees and where, and the words in them. Kept apart from the gate,
// which runs and exits on import, so other checks can read exactly the same text.

import type { Level } from "../src/lib/course/levels/types";
import type { Exercise, Unit } from "../src/lib/course/types";

/** A piece of Slovak the learner sees, with where it is. */
export type Row = { where: string; unit: number; type: string; text: string; prior: boolean };

export const strip = (s: string) => s.replace(/\*\*/g, "").normalize("NFC");

/**
 * The words a learner meets, as the A1 comparison counted them (research/comparison,
 * tools/vocab.js): Slovak sentences, cards, tiles and pairs, not notes or English.
 */
export function vocabTexts(e: Exercise): string[] {
  switch (e.type) {
    case "intro":
      return [e.sk];
    case "grammar":
      return [...(e.table?.rows.flat() ?? []), ...(e.examples ?? []).map((x) => x.sk)];
    case "choice":
      return [e.sk ?? "", ...(e.optionsLang === "sk" ? [e.options[e.answer]] : [])];
    case "build":
      return e.promptLang === "sk" ? [e.prompt] : e.answers;
    case "fill":
      return [`${e.before} ${e.options[e.answer]} ${e.after}`];
    case "match":
      return e.pairs.map((p) => p.sk);
    case "memorize":
      return [];
    case "read":
      // A reading text teaches nothing new: section 5 checks it uses only what came before.
      return [];
    default:
      return [e.sk];
  }
}

/** Everything a marker may find: the words above plus intro notes and grammar cards' titles and text (and lesson titles). */
export function markerTexts(e: Exercise): string[] {
  if (e.type === "intro") return [e.sk, e.note ?? ""];
  if (e.type === "grammar") return [e.title, ...e.body, ...vocabTexts(e)];
  return vocabTexts(e);
}

export function rows(units: Unit[], prior: boolean, pick: (e: Exercise) => string[], tag = "", titles = false) {
  const out: Row[] = [];
  for (const u of units)
    for (const l of u.lessons) {
      if (titles) out.push({ where: `${tag}${l.id}`, unit: u.number, type: "title", text: strip(`${l.title} ‖ ${l.titleEn}`), prior });
      for (const e of l.exercises) {
        const text = strip(pick(e).join(" ‖ "));
        if (text.trim()) out.push({ where: `${tag}${l.id}`, unit: u.number, type: e.type, text, prior });
      }
    }
  return out;
}

/** A level's rows in course order: the levels it knows first (prior, tagged "A1:"), then its own. */
export const levelRows = (level: Level, pick: (e: Exercise) => string[], titles = false) => [
  ...(level.knows ?? []).flatMap((p) => rows(p.units, true, pick, `${p.name}:`, titles)),
  ...rows(level.units, false, pick, "", titles),
];

export const norm = (s: string) => s.normalize("NFC").toLowerCase();
export const tokens = (s: string) => norm(s).replace(/\*\*/g, "").match(/\p{L}+/gu) ?? [];
