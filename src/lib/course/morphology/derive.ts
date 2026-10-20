// Words made from other words, generated alongside them as derived readings: a verb's
// participles and verbal noun, the adverb of an adjective in -ský/-cký, and the possessive
// made from a person's name or noun. Each knows its base, so a reader can tell "pokazený,
// from pokaziť" from a word of its own.
import { adjectiveForms } from "./adjectives";
import { nounForms } from "./nouns";
import type { Draft, Pos, Via } from "./types";
import { activeParticiple, passiveParticiple } from "./verbs";

const draft = (lemma: string, pos: Pos, slots: Map<string, string[]>, via: Via, base: string, source: string): Draft => ({
  lemma,
  pos,
  slots,
  via,
  base,
  source,
});

/** A verb's passive and active participles and its verbal noun (písaný, píšuci, písanie). */
export function verbDerivatives(infinitive: string, pl3: string, source: string, pp?: string | null): Draft[] {
  const out: Draft[] = [];
  const passive = pp === undefined ? passiveParticiple(infinitive) : pp;
  if (passive) {
    out.push(draft(passive, "adjective", adjectiveForms(passive, "hard"), "pp", infinitive, source));
    // The verbal noun: the participle's stem + -ie (písaný → písanie, pitý → pitie).
    const noun = passive.replace(/ý$/, "ie");
    out.push(draft(noun, "noun", nounForms({ lemma: noun, pattern: "vysvedčenie" }), "vn", infinitive, source));
  }
  const active = activeParticiple(pl3);
  // Its endings are all short (volajúci, volajúceho; píšuci, píšuceho).
  out.push(draft(active, "adjective", adjectiveForms(active, "soft", true), "ap", infinitive, source));
  return out;
}

/** The adverb of an adjective in -ský/-cký: slovenský → slovensky, francúzsky → francúzsky (po francúzsky). */
export function adverbOf(adjective: string, source: string): Draft | null {
  if (!/[sc]k[ýy]$/.test(adjective)) return null;
  const adverb = adjective.slice(0, -1) + "y";
  return draft(adverb, "adverb", new Map([["adv", [adverb]]]), "adv", adjective, source);
}

/**
 * The possessive of a person: a man's from his oblique stem + -ov (otec → otcov, Marek
 * → Marekov, kolega → kolegov), a woman's from her stem + -in (mama → mamin, Lucia →
 * Luciin, Zuzka → Zuzkin).
 */
export function possessiveOf(noun: string, stem: string, feminine: boolean, source: string): Draft {
  const possessive = stem + (feminine ? "in" : "ov");
  return draft(possessive, "adjective", adjectiveForms(possessive, feminine ? "in" : "ov"), "poss", noun, source);
}
