// Nouns: 6 cases × singular and plural (no vocative), from the citation form, a pattern
// and, where the pattern needs them, the genitive singular and nominative plural.
import { endsInCluster, join, palatalizeForI, rhythmic, zeroGenitivePlural } from "./spelling";

export type NounPattern =
  | "chlap"
  | "hrdina"
  | "dub"
  | "stroj"
  | "žena"
  | "ulica"
  | "dlaň"
  | "kosť"
  | "mesto"
  | "srdce"
  | "vysvedčenie"
  | "dievča"
  | "múzeum";

export const NOUN_PATTERNS: readonly NounPattern[] = [
  "chlap",
  "hrdina",
  "dub",
  "stroj",
  "žena",
  "ulica",
  "dlaň",
  "kosť",
  "mesto",
  "srdce",
  "vysvedčenie",
  "dievča",
  "múzeum",
];

const CASES = ["N", "G", "D", "A", "L", "I"] as const;
type Case = (typeof CASES)[number];

/**
 * A pattern's endings. "-": the citation form itself; "0": no ending (the genitive plural,
 * see zeroGenitivePlural); "~": the ending shortens after a long syllable (the rhythmic
 * law); "=G": the same as the genitive (masculine animate accusative).
 */
type Endings = Record<Case, string>;
type Paradigm = { nominative: string; sg: Endings; pl: Endings };

const PARADIGMS: Record<NounPattern, Paradigm> = {
  chlap: {
    nominative: "",
    sg: { N: "-", G: "a", D: "ovi", A: "=G", L: "ovi", I: "om" },
    pl: { N: "i", G: "ov", D: "om", A: "=G", L: "och", I: "mi" },
  },
  hrdina: {
    nominative: "a",
    sg: { N: "a", G: "u", D: "ovi", A: "u", L: "ovi", I: "om" },
    pl: { N: "ovia", G: "ov", D: "om", A: "=G", L: "och", I: "ami" },
  },
  dub: {
    nominative: "",
    sg: { N: "-", G: "a", D: "u", A: "-", L: "e", I: "om" },
    pl: { N: "y", G: "ov", D: "om", A: "y", L: "och", I: "mi" },
  },
  stroj: {
    nominative: "",
    sg: { N: "-", G: "a", D: "u", A: "-", L: "i", I: "om" },
    pl: { N: "e", G: "ov", D: "om", A: "e", L: "och", I: "mi" },
  },
  žena: {
    nominative: "a",
    sg: { N: "a", G: "y", D: "e", A: "u", L: "e", I: "ou" },
    pl: { N: "y", G: "0", D: "~ám", A: "y", L: "~ách", I: "ami" },
  },
  ulica: {
    nominative: "a",
    sg: { N: "a", G: "e", D: "i", A: "u", L: "i", I: "ou" },
    pl: { N: "e", G: "0", D: "~iam", A: "e", L: "~iach", I: "ami" },
  },
  dlaň: {
    nominative: "",
    sg: { N: "-", G: "e", D: "i", A: "-", L: "i", I: "ou" },
    pl: { N: "e", G: "í", D: "~iam", A: "e", L: "~iach", I: "ami" },
  },
  kosť: {
    nominative: "",
    sg: { N: "-", G: "i", D: "i", A: "-", L: "i", I: "ou" },
    pl: { N: "i", G: "í", D: "iam", A: "i", L: "iach", I: "ami" },
  },
  mesto: {
    nominative: "o",
    sg: { N: "o", G: "a", D: "u", A: "o", L: "e", I: "om" },
    pl: { N: "~á", G: "0", D: "~ám", A: "~á", L: "~ách", I: "ami" },
  },
  srdce: {
    nominative: "e",
    sg: { N: "e", G: "a", D: "u", A: "e", L: "i", I: "om" },
    pl: { N: "~ia", G: "0", D: "~iam", A: "~ia", L: "~iach", I: "ami" },
  },
  vysvedčenie: {
    nominative: "ie",
    sg: { N: "ie", G: "ia", D: "iu", A: "ie", L: "í", I: "ím" },
    pl: { N: "ia", G: "í", D: "iam", A: "ia", L: "iach", I: "iami" },
  },
  dievča: {
    nominative: "a",
    sg: { N: "-", G: "aťa", D: "aťu", A: "-", L: "ati", I: "aťom" },
    pl: { N: "atá", G: "at", D: "atám", A: "atá", L: "atách", I: "atami" },
  },
  múzeum: {
    nominative: "um",
    sg: { N: "um", G: "a", D: "u", A: "um", L: "u", I: "om" },
    pl: { N: "á", G: "í", D: "ám", A: "á", L: "ách", I: "ami" },
  },
};

/** Feminine nouns in -ia (kancelária, Lucia): the ulica pattern with i kept before every ending. */
const IA: Paradigm = {
  nominative: "ia",
  sg: { N: "ia", G: "ie", D: "ii", A: "iu", L: "ii", I: "iou" },
  pl: { N: "ie", G: "ií", D: "iám", A: "ie", L: "iách", I: "iami" },
};

export type NounSpec = {
  lemma: string;
  pattern: NounPattern;
  /** The genitive singular, when the pattern can't tell it (dub: -a or -u; a fleeting vowel: otca). */
  genSg?: string;
  /** The nominative plural, when the pattern can't tell it (chlap: učitelia, otcovia). */
  nomPl?: string;
  /** Slot overrides ("G.pl" → forms), from Gpl=… in the data. */
  overrides?: Record<string, string[]>;
  /** Plural only (noviny, peniaze): the citation form is the nominative plural. */
  pluralOnly?: boolean;
  /** Singular only (a place: Slovensko, Viedeň). */
  singularOnly?: boolean;
  /** The plural follows another pattern (pes: animate in the singular, psy like dub). */
  pluralPattern?: NounPattern;
};

const VELAR = /(?:k|g|h|ch)$/;

/** The oblique stem: from the genitive singular when it's given, else the citation form less its ending. */
function stemOf(spec: NounSpec, paradigm: Paradigm): string {
  const { lemma, genSg } = spec;
  if (spec.pluralOnly) {
    const ending = paradigm.pl.N.replace("~", "");
    return lemma.endsWith(ending) ? lemma.slice(0, lemma.length - ending.length) : lemma;
  }
  if (genSg) {
    const ending = paradigm.sg.G;
    let stem = genSg.endsWith(ending) ? genSg.slice(0, genSg.length - ending.length) : genSg.replace(/[aiuey]$/, "");
    // A soft final consonant (ň, ď, ť, ľ) is spelled plain before e and i: kaviareň,
    // kaviarne. Take the mark back from the citation form.
    const last = lemma.at(-1);
    if (last && "ďťňľ".includes(last) && stem.at(-1) === { ď: "d", ť: "t", ň: "n", ľ: "l" }[last]) {
      stem = stem.slice(0, -1) + last;
    }
    return stem;
  }
  return lemma.endsWith(paradigm.nominative) ? lemma.slice(0, lemma.length - paradigm.nominative.length) : lemma;
}

/** One ending on a stem ("" when there's no telling: a genitive plural the data must give). */
function ending(stem: string, raw: string, lemma: string): string {
  if (raw === "-") return lemma;
  if (raw === "0") return zeroGenitivePlural(stem);
  const e = raw.startsWith("~") ? rhythmic(stem, raw.slice(1)) : raw;
  return join(stem, e);
}

/** Every form of a noun, slot by slot ("N.sg" → forms). */
export function nounForms(spec: NounSpec): Map<string, string[]> {
  const base = PARADIGMS[spec.pattern];
  const paradigm = spec.pattern === "ulica" && spec.lemma.endsWith("ia") ? IA : base;
  const stem = stemOf(spec, paradigm);
  const slots = new Map<string, string[]>();
  const set = (slot: string, forms: string[]) => slots.set(slot, [...new Set(forms)]);

  if (!spec.pluralOnly) {
    for (const c of CASES) {
      const raw = paradigm.sg[c];
      if (raw === "=G") continue;
      let form = ending(stem, raw, spec.lemma);
      // Masculine inanimate: -u in the locative after k, g, h, ch (vo vlaku); also neuter
      // (v jablku, na ihrisku).
      if (c === "L" && (spec.pattern === "dub" || spec.pattern === "mesto") && VELAR.test(stem)) form = join(stem, "u");
      if (c === "G" && spec.genSg) form = spec.genSg;
      set(`${c}.sg`, [form]);
    }
    if (paradigm.sg.A === "=G") set("A.sg", slots.get("G.sg")!);
  }

  const pl = spec.pluralPattern ? PARADIGMS[spec.pluralPattern] : paradigm;
  for (const c of spec.singularOnly ? [] : CASES) {
    const raw = pl.pl[c];
    if (raw === "=G") continue;
    let form = ending(stem, raw, spec.lemma);
    if (c === "N" && spec.pattern === "chlap" && !spec.pluralPattern) form = join(palatalizeForI(stem), "i");
    if (c === "N" && spec.nomPl) form = spec.nomPl;
    if (c === "N" && spec.pluralOnly) form = spec.lemma;
    // -ami, not -mi, after two consonants: mostami, parkami; for people only after a
    // consonant and c (otcami, chlapcami): študentmi, učiteľmi.
    if (c === "I" && raw === "mi") {
      const animate = spec.pattern === "chlap" && !spec.pluralPattern;
      if (animate ? /[^aeiouyáéíóúýôä]c$/.test(stem) : endsInCluster(stem)) form = join(stem, "ami");
    }
    if (form) set(`${c}.pl`, [form]);
  }
  if (pl.pl.A === "=G" && slots.has("G.pl")) set("A.pl", slots.get("G.pl")!);

  for (const [slot, forms] of Object.entries(spec.overrides ?? {})) {
    set(slot, forms);
    // An accusative that follows the genitive follows its override too.
    if (slot === "G.sg" && paradigm.sg.A === "=G") set("A.sg", forms);
    if (slot === "G.pl" && pl.pl.A === "=G") set("A.pl", forms);
  }
  return slots;
}
