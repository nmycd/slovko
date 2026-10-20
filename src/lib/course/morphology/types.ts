// Slovak word forms: the words the course uses, each with its forms generated from a few
// principal parts (./data), so "is X a form of Y?" is a lookup, not a guess from letters.
// Client-safe: no Node APIs, relative imports only.

export type Pos =
  | "noun"
  | "adjective"
  | "verb"
  | "pronoun"
  | "numeral"
  | "adverb"
  | "preposition"
  | "conjunction"
  | "particle"
  | "interjection"
  | "name";

/**
 * How a form is reached when it isn't one of its lemma's own forms: a negated verb,
 * adjective or adverb (ne-), a superlative (naj-), a passive or active participle, a
 * verbal noun, an adverb made from an adjective, or a possessive made from a noun or name.
 */
export type Via = "neg" | "naj" | "pp" | "ap" | "vn" | "adv" | "poss";

/** One reading of a form: its lemma, part of speech and slot ("G.pl", "pres.3sg", "f.N.sg"). */
export type Analysis = {
  lemma: string;
  pos: Pos;
  slot: string;
  /** Set when the form is derived; `base` is then the word it's made from. */
  via?: Via;
  base?: string;
};

/** A lemma with every form generated: form → the slots it fills. */
export type Lexeme = {
  lemma: string;
  pos: Pos;
  forms: Map<string, string[]>;
  /** Derived lexemes (participles, verbal nouns…): how, and from which lemma. */
  via?: Via;
  base?: string;
  /** Where it was declared ("nouns.ts:12"), for error messages and the checker. */
  source: string;
};

/** A lexeme as the generators make it: slot → the forms that fill it. */
export type Draft = Omit<Lexeme, "forms"> & { slots: Map<string, string[]> };
