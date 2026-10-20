// Adjectives: gender × case × number, the masculine animate plural apart, plus the
// comparative (declined like a soft adjective). The superlative is naj- + the
// comparative, found by a lookup rule (./index), not stored.
import { join, rhythmic, shorten } from "./spelling";

export type AdjectiveType = "hard" | "soft" | "ov" | "in";

/** Endings by slot: gender (m, f, n; "ma" where a masculine animate form differs), case, number. */
const HARD: Record<string, string> = {
  "m.N.sg": "ý", "m.G.sg": "ého", "m.D.sg": "ému", "m.A.sg": "ý", "ma.A.sg": "ého", "m.L.sg": "om", "m.I.sg": "ým",
  "f.N.sg": "á", "f.G.sg": "ej", "f.D.sg": "ej", "f.A.sg": "ú", "f.L.sg": "ej", "f.I.sg": "ou",
  "n.N.sg": "é", "n.A.sg": "é",
  "ma.N.pl": "í", "N.pl": "é", "G.pl": "ých", "D.pl": "ým", "ma.A.pl": "ých", "A.pl": "é", "L.pl": "ých", "I.pl": "ými",
};

const SOFT: Record<string, string> = {
  "m.N.sg": "í", "m.G.sg": "ieho", "m.D.sg": "iemu", "m.A.sg": "í", "ma.A.sg": "ieho", "m.L.sg": "om", "m.I.sg": "ím",
  "f.N.sg": "ia", "f.G.sg": "ej", "f.D.sg": "ej", "f.A.sg": "iu", "f.L.sg": "ej", "f.I.sg": "ou",
  "n.N.sg": "ie", "n.A.sg": "ie",
  "ma.N.pl": "í", "N.pl": "ie", "G.pl": "ích", "D.pl": "ím", "ma.A.pl": "ích", "A.pl": "ie", "L.pl": "ích", "I.pl": "ími",
};

/** Possessives made from a noun: otcov, otcovho…; mamin, maminho… */
const POSSESSIVE: Record<string, string> = {
  "m.N.sg": "", "m.G.sg": "ho", "m.D.sg": "mu", "m.A.sg": "", "ma.A.sg": "ho", "m.L.sg": "om", "m.I.sg": "ým",
  "f.N.sg": "a", "f.G.sg": "ej", "f.D.sg": "ej", "f.A.sg": "u", "f.L.sg": "ej", "f.I.sg": "ou",
  "n.N.sg": "o", "n.A.sg": "o",
  "ma.N.pl": "i", "N.pl": "e", "G.pl": "ých", "D.pl": "ým", "ma.A.pl": "ých", "A.pl": "e", "L.pl": "ých", "I.pl": "ými",
};

/** The type a citation form shows: -ý/-y hard, -í/-i soft (budúci, after a long syllable), -ov/-in possessive. */
export function adjectiveType(lemma: string): AdjectiveType | null {
  if (/[ýy]$/.test(lemma)) return "hard";
  if (/[íi]$/.test(lemma)) return "soft";
  if (lemma.endsWith("ov")) return "ov";
  if (lemma.endsWith("in")) return "in";
  return null;
}

/**
 * Every form of an adjective, slot by slot. Neuter G, D, L, I are the masculine forms.
 * `short`: every ending short, as an active participle has them (píšuci, píšuceho).
 */
export function adjectiveForms(
  lemma: string,
  type: AdjectiveType = adjectiveType(lemma) ?? "hard",
  short = false,
): Map<string, string[]> {
  const slots = new Map<string, string[]>();
  if (type === "ov" || type === "in") {
    for (const [slot, e] of Object.entries(POSSESSIVE)) slots.set(slot, [lemma + e]);
    return slots;
  }
  // A soft adjective's stem keeps its soft consonant, spelled plain before í: tretí → treť-
  // (treťom, tretia).
  const stem = type === "soft" ? lemma.slice(0, -1).replace(/[dtnl]$/, (c) => ({ d: "ď", t: "ť", n: "ň", l: "ľ" })[c]!) : lemma.slice(0, -1);
  const table = type === "soft" ? SOFT : HARD;
  for (const [slot, e] of Object.entries(table)) slots.set(slot, [join(stem, short ? shorten(e) : rhythmic(stem, e))]);
  return slots;
}

/**
 * The comparative: given in the data when it isn't stem + -ejší (lepší, väčší, starší,
 * drahší, vyšší); declined like a soft adjective, prefixed "cmp." in its slots.
 */
export function comparativeForms(lemma: string, given?: string[]): Map<string, string[]> {
  const slots = new Map<string, string[]>();
  const comparatives = given ?? (adjectiveType(lemma) === "hard" ? [lemma.slice(0, -1) + "ejší"] : []);
  for (const cmp of comparatives) {
    for (const [slot, forms] of adjectiveForms(cmp, "soft")) {
      slots.set(`cmp.${slot}`, [...(slots.get(`cmp.${slot}`) ?? []), ...forms]);
    }
  }
  return slots;
}
