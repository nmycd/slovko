// The word-form index: every form of every word in ./data, generated on first use, so
// "is X a form of Y?" is a lookup. analyze() gives every reading of a form (empty when the
// table doesn't know it); ne- and naj- are found by rule (nemám = mať, najlepší = dobrý).
// The design, its decisions and what to do when it's wrong: ../WORD-FORMS.md.
import { adjectiveForms, adjectiveType, comparativeForms } from "./adjectives";
import { CLOSED } from "./closed";
import { ADJECTIVES } from "./data/adjectives";
import { HOMOGRAPHS } from "./data/homographs";
import { IGNORE } from "./data/ignore";
import { NAMES } from "./data/names";
import { NOUNS } from "./data/nouns";
import { OTHER } from "./data/other";
import { VERBS } from "./data/verbs";
import { adverbOf, possessiveOf, verbDerivatives } from "./derive";
import { nounForms } from "./nouns";
import {
  parseAdjectives,
  parseClosed,
  parseHomographs,
  parseNouns,
  parseOther,
  parseVerbs,
  words,
  type NounLine,
  type VerbLine,
} from "./parse";
import type { Analysis, Draft, Lexeme, Pos } from "./types";
import { passiveParticiple, verbForms, type VerbSpec } from "./verbs";

export type { Analysis, Lexeme, Pos, Via } from "./types";

type Table = {
  lexemes: Lexeme[];
  /** Lemma → its lexemes (a homograph lemma may have two). */
  byLemma: Map<string, Lexeme[]>;
  /** Form → readings: own forms first, derived after. */
  index: Map<string, Analysis[]>;
  homographs: { forms: Map<string, string[]>; pairs: string[][] };
  ignore: Set<string>;
};

let table: Table | null = null;

const lower = (s: string) => s.toLocaleLowerCase("sk");

/** A noun line's lexemes: the noun, and a person's possessive. */
function nounLexemes(line: NounLine, pos: Pos): Draft[] {
  const forms = nounForms(line);
  const out: Draft[] = [{ lemma: line.lemma, pos, slots: forms, source: line.source }];
  if (line.person && !line.pluralOnly) {
    const feminine = ["žena", "ulica"].includes(line.pattern);
    // The oblique stem: the genitive singular less its ending.
    const genitive = forms.get("G.sg")?.[0] ?? line.lemma;
    const stem = feminine ? line.lemma.replace(/a$/, "") : genitive.replace(/[au]$/, "");
    out.push(possessiveOf(line.lemma, stem, feminine, line.source));
  }
  return out;
}

type Spec = VerbSpec & { pp?: string | null };

/**
 * A verb line's lexemes: the verb, its participles and verbal noun. A prefixed verb
 * borrows its base's parts with the prefix (zavolať <volať), its passive participle too
 * (vypiť: vypitý, from pitý).
 */
function verbLexemes(line: VerbLine, specs: Map<string, Spec>): Draft[] {
  let spec: Spec;
  if (line.base !== undefined) {
    const base = specs.get(line.base);
    if (!base) throw new Error(`${line.source}: no verb "${line.base}" to borrow from (it must come first)`);
    const prefix = line.infinitive.slice(0, line.infinitive.length - line.base.length);
    if (prefix + line.base !== line.infinitive) throw new Error(`${line.source}: "${line.infinitive}" isn't a prefix + "${line.base}"`);
    const pp = base.pp === undefined ? passiveParticiple(base.infinitive) : base.pp;
    spec = {
      infinitive: line.infinitive,
      sg1: prefix + base.sg1,
      pl3: prefix + base.pl3,
      imp: base.imp === "-" ? "-" : base.imp && prefix + base.imp,
      past: base.past && prefix + base.past,
      pp: pp && prefix + pp,
    };
  } else {
    spec = line;
  }
  specs.set(line.infinitive, spec);
  const forms = verbForms({ ...spec, imp: spec.imp === "-" ? undefined : spec.imp });
  if (spec.imp === "-") for (const slot of ["imp.2sg", "imp.1pl", "imp.2pl"]) forms.delete(slot);
  return [{ lemma: line.infinitive, pos: "verb", slots: forms, source: line.source }, ...verbDerivatives(line.infinitive, spec.pl3, line.source, spec.pp)];
}

function build(): Table {
  const lexemes: Draft[] = [];
  for (const line of parseClosed(CLOSED, "closed.ts")) {
    lexemes.push({ lemma: line.lemma, pos: line.pos, slots: new Map([["form", line.forms]]), source: line.source });
  }
  for (const line of parseNouns(NOUNS, "data/nouns.ts")) lexemes.push(...nounLexemes(line, "noun"));
  for (const line of parseNouns(NAMES, "data/names.ts", true)) lexemes.push(...nounLexemes(line, "name"));
  for (const line of parseAdjectives(ADJECTIVES, "data/adjectives.ts")) {
    const type = adjectiveType(line.lemma);
    if (!type) throw new Error(`${line.source}: "${line.lemma}" doesn't end like an adjective`);
    const slots = adjectiveForms(line.lemma, type);
    if (line.cmp !== null) for (const [slot, f] of comparativeForms(line.lemma, line.cmp)) slots.set(slot, f);
    lexemes.push({ lemma: line.lemma, pos: "adjective", slots, source: line.source });
    const adverb = adverbOf(line.lemma, line.source);
    if (adverb) lexemes.push(adverb);
  }
  const specs = new Map<string, Spec>();
  for (const line of parseVerbs(VERBS, "data/verbs.ts")) lexemes.push(...verbLexemes(line, specs));
  for (const line of parseOther(OTHER, "data/other.ts")) {
    // An adverb made from an adjective (správne, bližšie) reads as derived from it: the
    // adjective's neuter is often spelled the same.
    const derived = line.base ? { via: "adv" as const, base: line.base } : {};
    lexemes.push({ lemma: line.word, pos: line.pos, slots: new Map([[line.pos, [line.word]]]), source: line.source, ...derived });
  }

  // Forms are lowercase (names too); slot maps become form → slots.
  const byLemma = new Map<string, Lexeme[]>();
  const index = new Map<string, Analysis[]>();
  for (const { slots, ...lexeme } of lexemes) {
    const byForm = new Map<string, string[]>();
    for (const [slot, forms] of slots) {
      for (const form of forms) {
        const key = lower(form);
        byForm.set(key, [...(byForm.get(key) ?? []), slot]);
      }
    }
    const lexemeByForm: Lexeme = { ...lexeme, forms: byForm };
    byLemma.set(lexeme.lemma, [...(byLemma.get(lexeme.lemma) ?? []), lexemeByForm]);
    for (const [form, slots] of byForm) {
      const readings = index.get(form) ?? [];
      readings.push({
        lemma: lexeme.lemma,
        pos: lexeme.pos,
        slot: slots.join("|"),
        ...(lexeme.via && { via: lexeme.via, base: lexeme.base }),
      });
      index.set(form, readings);
    }
  }
  // Own readings before derived ones.
  for (const readings of index.values()) readings.sort((a, b) => Number(Boolean(a.via)) - Number(Boolean(b.via)));
  return {
    lexemes: [...byLemma.values()].flat(),
    byLemma,
    index,
    homographs: parseHomographs(HOMOGRAPHS, "data/homographs.ts"),
    ignore: words(IGNORE),
  };
}

function get(): Table {
  return (table ??= build());
}

const NEGATABLE = new Set<Pos>(["verb", "adjective", "adverb"]);

/**
 * Every reading of a form, own ones first, then derived (a participle, a possessive), then
 * by rule: a negated verb, adjective or adverb (nemám → mať, via neg), a superlative
 * (najlepší → dobrý, via naj). Empty when the table doesn't know the form.
 */
export function analyze(form: string): Analysis[] {
  const { index } = get();
  const key = lower(form);
  const readings = [...(index.get(key) ?? [])];
  if (key.startsWith("ne") && key.length > 3) {
    for (const r of analyze(key.slice(2))) {
      if (NEGATABLE.has(r.pos) && r.via !== "neg") readings.push({ ...r, via: "neg", base: r.base ?? r.lemma });
    }
  }
  if (key.startsWith("naj") && key.length > 4) {
    for (const r of index.get(key.slice(3)) ?? []) {
      if (r.slot.includes("cmp.")) readings.push({ ...r, via: "naj", base: r.base ?? r.lemma });
    }
  }
  return readings;
}

/**
 * The order data/homographs.ts gives a form's lemmas (the usual first), or null when it
 * doesn't accept them as homographs.
 */
export function homographOrder(form: string, lemmas: string[]): string[] | null {
  const { forms, pairs } = get().homographs;
  const listed = forms.get(lower(form));
  if (listed) return listed;
  return pairs.find((pair) => lemmas.every((l) => pair.includes(l))) ?? null;
}

/** The lemmas a form may belong to, the usual first: own readings, a listed homograph's order, then derived. */
export function lemmasOf(form: string): string[] {
  const readings = analyze(form);
  const order = homographOrder(form, [...new Set(readings.map((r) => r.lemma))]) ?? [];
  const lemmas = [...new Set(readings.map((r) => r.lemma))];
  return lemmas.sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia < 0 ? order.length : ia) - (ib < 0 ? order.length : ib);
  });
}

/** Every form of a lemma (all its lexemes), lowercase. */
export function formsOf(lemma: string): string[] {
  return [...new Set((get().byLemma.get(lower(lemma)) ?? []).flatMap((l) => [...l.forms.keys()]))];
}

/** A lemma's lexemes: part of speech, forms (form → slots), where it's declared. */
export const lexemesOf = (lemma: string): Lexeme[] => get().byLemma.get(lower(lemma)) ?? [];

/** Every lexeme, own and derived. */
export const allLexemes = (): Lexeme[] => get().lexemes;


/** Tokens that aren't words to look up (abbreviations, units). */
export const ignored = (token: string): boolean => get().ignore.has(lower(token));
