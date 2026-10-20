// Verbs: the infinitive, the present from its first person singular and third person
// plural (which decide the whole present), the past from the infinitive, the imperative
// from the third person plural. Anything a rule gets wrong is given in the data
// (imp=, past=).
import { endsInCluster, isVowel, rhythmic, soften } from "./spelling";

export type VerbSpec = {
  infinitive: string;
  /** First person singular present: volám, píšem, robím, viem. */
  sg1: string;
  /** Third person plural present: volajú, píšu, robia, vedia. */
  pl3: string;
  /** The imperative (2sg), when the rule from pl3 is wrong: buď, jedz, povedz, choď. */
  imp?: string;
  /** The masculine past, when the rule from the infinitive is wrong (or there's none): niesol, mohol, išiel. */
  past?: string;
};

/** The imperative from the third person plural: volajú → volaj, robia → rob, vidia → viď, začnú → začni. */
export function imperativeOf(pl3: string): string {
  if (pl3.endsWith("ajú")) return pl3.slice(0, -3) + "aj";
  if (pl3.endsWith("ujú")) return pl3.slice(0, -3) + "uj";
  if (pl3.endsWith("ejú")) return pl3.slice(0, -3) + "ej";
  if (pl3.endsWith("ijú")) return pl3.slice(0, -3) + "i";
  if (pl3.endsWith("yjú")) return pl3.slice(0, -3) + "y"; // umyjú → umy
  const stem = pl3.replace(/(?:ia|a|ú|u)$/, "");
  return endsInCluster(stem) ? stem + "i" : soften(stem);
}

/**
 * The masculine past from the infinitive: volať → volal, vidieť → videl, stretnúť →
 * stretol, minúť → minul; -nuť after a long syllable too (zvládnuť → zvládol).
 */
export function pastOf(infinitive: string): string | null {
  if (/n[uú]ť$/.test(infinitive)) {
    const stem = infinitive.slice(0, -3);
    return isVowel(stem.at(-1) ?? "") ? stem + "nul" : stem + "ol";
  }
  if (infinitive.endsWith("ieť")) return infinitive.slice(0, -3) + "el";
  if (/[aáiyuú]ť$/.test(infinitive)) return infinitive.slice(0, -1) + "l";
  return null;
}

/**
 * The past's other forms from the masculine: the stem before -l, less a vowel that only
 * the masculine has (niesol → niesla, išiel → išla, stretol → stretla; volal → volala).
 */
export function pastStem(masculine: string): string {
  if (/[^aeiouyáéíóúýôä]ol$/.test(masculine)) return masculine.slice(0, -2);
  if (/iel$/.test(masculine) && !/[aeiouy]iel$/.test(masculine)) return masculine.slice(0, -3);
  return masculine.slice(0, -1);
}

/** Every form of a verb, slot by slot ("inf", "pres.1sg"…, "past.m"…, "imp.2sg"…). */
export function verbForms(spec: VerbSpec): Map<string, string[]> {
  const slots = new Map<string, string[]>();
  const set = (slot: string, form: string | null) => {
    if (form) slots.set(slot, [...new Set([...(slots.get(slot) ?? []), form])]);
  };
  set("inf", spec.infinitive);

  const stem = spec.sg1.endsWith("m") ? spec.sg1.slice(0, -1) : spec.sg1;
  set("pres.1sg", spec.sg1);
  set("pres.2sg", stem + "š");
  set("pres.3sg", stem);
  set("pres.1pl", stem + "me");
  set("pres.2pl", stem + "te");
  set("pres.3pl", spec.pl3);

  const past = spec.past ?? pastOf(spec.infinitive);
  if (past) {
    const base = pastStem(past);
    set("past.m", past);
    set("past.f", base + "la");
    set("past.n", base + "lo");
    set("past.pl", base + "li");
  }

  const imp = spec.imp ?? imperativeOf(spec.pl3);
  set("imp.2sg", imp);
  set("imp.1pl", imp + "me");
  set("imp.2pl", imp + "te");
  return slots;
}

/**
 * The passive participle (an adjective): písať → písaný, robiť → robený, vidieť →
 * videný, zabudnúť → zabudnutý, piť → pitý. Null when the infinitive doesn't tell.
 */
export function passiveParticiple(infinitive: string): string | null {
  if (infinitive.endsWith("núť")) return infinitive.slice(0, -3) + "nutý";
  if (infinitive.endsWith("ieť")) return infinitive.slice(0, -3) + "ený";
  if (/[aá]ť$/.test(infinitive)) return infinitive.slice(0, -2) + "aný";
  if (infinitive.endsWith("iť")) {
    const stem = infinitive.slice(0, -2);
    // A one-consonant stem (piť, biť, šiť, žiť): -itý; otherwise -ený (robiť → robený, plniť → plnený).
    return stem.length > 1 ? stem + "ený" : stem + "itý";
  }
  if (/[yu]ť$/.test(infinitive)) return infinitive.slice(0, -1) + "tý";
  return null;
}

/** The active participle (an adjective, soft): volajú → volajúci, robia → robiaci, píšu → píšuci. */
export function activeParticiple(pl3: string): string {
  if (pl3.endsWith("ia")) return pl3 + "ci";
  if (/a$/.test(pl3)) return pl3 + "ci"; // stoja → stojaci
  const stem = pl3.slice(0, -1);
  return stem + rhythmic(stem, "úci");
}
