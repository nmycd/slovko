// Reads the data files (./data): one word per line, "#" starts a comment, "·" stands for
// "by rule". A malformed line throws with its file and line, so a typo can't go unnoticed.
import { NOUN_PATTERNS, type NounPattern, type NounSpec } from "./nouns";
import type { Pos } from "./types";
import type { VerbSpec } from "./verbs";

export type Line = { tokens: string[]; source: string };

/** A data block's lines, as tokens, with "file:line" for messages. */
export function lines(text: string, file: string): Line[] {
  return text.split("\n").flatMap((raw, i) => {
    const content = raw.replace(/#.*/, "").trim();
    return content ? [{ tokens: content.split(/\s+/), source: `${file}:${i}` }] : [];
  });
}

const fail = (line: Line, message: string): never => {
  throw new Error(`${line.source}: ${message} (${line.tokens.join(" ")})`);
};

/** Splits a line's tail into positional parts, key=value options and bare flags. */
function tail(tokens: string[]) {
  const parts: string[] = [];
  const options: Record<string, string> = {};
  const flags = new Set<string>();
  for (const token of tokens) {
    const eq = token.indexOf("=");
    if (eq > 0) options[token.slice(0, eq)] = token.slice(eq + 1);
    else if (Object.keys(options).length || /^[a-z]+$/.test(token) && FLAGS.has(token)) flags.add(token);
    else parts.push(token);
  }
  return { parts, options, flags };
}

const FLAGS = new Set(["pl", "p", "place", "sa", "si"]);

/** "Gpl" → "G.pl"; "Lsg" → "L.sg". */
const SLOT_KEY = /^([NGDALI])(sg|pl)$/;

export type NounLine = NounSpec & { person: boolean; source: string };

export function parseNouns(text: string, file: string, names = false): NounLine[] {
  return lines(text, file).map((line) => {
    const [lemma, pattern, ...rest] = line.tokens;
    if (!NOUN_PATTERNS.includes(pattern as NounPattern)) fail(line, `unknown pattern "${pattern}"`);
    const { parts, options, flags } = tail(rest);
    const overrides: Record<string, string[]> = {};
    let pluralPattern: NounPattern | undefined;
    for (const [key, value] of Object.entries(options)) {
      const slot = SLOT_KEY.exec(key);
      if (slot) overrides[`${slot[1]}.${slot[2]}`] = value.split("/");
      else if (key === "pl" && NOUN_PATTERNS.includes(value as NounPattern)) pluralPattern = value as NounPattern;
      else fail(line, `unknown option "${key}"`);
    }
    const given = (i: number) => (parts[i] && parts[i] !== "·" ? parts[i] : undefined);
    const animate = pattern === "chlap" || pattern === "hrdina";
    return {
      lemma: lemma.toLocaleLowerCase("sk"),
      pattern: pattern as NounPattern,
      genSg: given(0),
      nomPl: given(1),
      overrides,
      pluralOnly: flags.has("pl"),
      singularOnly: names && flags.has("place") && !flags.has("pl"),
      pluralPattern,
      // Names of people get a possessive, places don't; other nouns when they're people.
      person: names ? !flags.has("place") : animate || flags.has("p"),
      source: line.source,
    };
  });
}

export type VerbLine =
  | (VerbSpec & { pp?: string | null; source: string; base?: undefined })
  | { infinitive: string; base: string; source: string };

export function parseVerbs(text: string, file: string): VerbLine[] {
  return lines(text, file).map((line) => {
    const [infinitive, second, ...rest] = line.tokens;
    if (second?.startsWith("<")) return { infinitive, base: second.slice(1), source: line.source };
    const { parts, options } = tail(rest);
    const [pl3] = parts;
    if (!second || !pl3) fail(line, "needs the first person singular and third person plural");
    for (const key of Object.keys(options)) if (!["imp", "past", "pp"].includes(key)) fail(line, `unknown option "${key}"`);
    return {
      infinitive,
      sg1: second,
      pl3,
      imp: options.imp,
      past: options.past,
      pp: options.pp === "-" ? null : options.pp,
      source: line.source,
    };
  });
}

export type AdjectiveLine = { lemma: string; cmp?: string[] | null; source: string };

export function parseAdjectives(text: string, file: string): AdjectiveLine[] {
  return lines(text, file).map((line) => {
    const [lemma, ...rest] = line.tokens;
    const { options } = tail(rest);
    for (const key of Object.keys(options)) if (key !== "cmp") fail(line, `unknown option "${key}"`);
    const cmp = options.cmp === "-" ? null : options.cmp?.split("/");
    return { lemma, cmp, source: line.source };
  });
}

const POS = new Set<Pos>(["adverb", "preposition", "conjunction", "particle", "interjection", "pronoun", "numeral", "verb", "adjective", "noun"]);

/** An uninflected word; an adverb may name the adjective it's made from ("správne adverb <správny"). */
export type WordLine = { word: string; pos: Pos; base?: string; source: string };

export function parseOther(text: string, file: string): WordLine[] {
  return lines(text, file).map((line) => {
    const [word, pos, base] = line.tokens;
    if (!POS.has(pos as Pos)) fail(line, `unknown part of speech "${pos}"`);
    if (base !== undefined && !base.startsWith("<")) fail(line, `expected "<base" after the part of speech`);
    return { word, pos: pos as Pos, base: base?.slice(1), source: line.source };
  });
}

export type ClosedLine = { lemma: string; pos: Pos; forms: string[]; source: string };

/** Closed classes: "lemma pos: form form …". */
export function parseClosed(text: string, file: string): ClosedLine[] {
  return lines(text, file).map((line) => {
    const [lemma, posColon, ...forms] = line.tokens;
    const pos = posColon?.replace(/:$/, "");
    if (!POS.has(pos as Pos) || !posColon.endsWith(":")) fail(line, `expected "lemma pos: forms"`);
    return { lemma, pos: pos as Pos, forms, source: line.source };
  });
}

/**
 * Homographs: "form lemma lemma …" for one form, "* lemma lemma …" for every form the
 * lemmas share (cesta and cesto: cestu, ceste); the usual reading first.
 */
export function parseHomographs(text: string, file: string): { forms: Map<string, string[]>; pairs: string[][] } {
  const forms = new Map<string, string[]>();
  const pairs: string[][] = [];
  for (const line of lines(text, file)) {
    if (line.tokens.length < 3) fail(line, "needs a form (or *) and two lemmas");
    if (line.tokens[0] === "*") pairs.push(line.tokens.slice(1));
    else forms.set(line.tokens[0], line.tokens.slice(1));
  }
  return { forms, pairs };
}

/** A plain word list (ignore.ts). */
export const words = (text: string): Set<string> => new Set(text.split(/\s+/).filter((w) => w && !w.startsWith("#")));
