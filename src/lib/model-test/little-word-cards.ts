import type { Ref } from "./types";

// The card a little word points at (prepositions, pronouns, forms of byť, joining and
// question words), chosen by hand: letters can't find these (do isn't a form of dom),
// and an intro card that merely contains one teaches something else. Mostly the grammar
// card that teaches the word's job, else the intro card that teaches the word; null for
// none (a word with no card of its own, or one whose uses no single card covers). Keyed by
// the word as written, accents included: the course's list of little words has none, so
// byt (a flat), bolí (hurts) and má (has) look like byť, boli and ma there.

const LOCATIVE = "u8-l5#grammar-where-locative-case";
const GENITIVE = "a2-u5-l12#grammar-genitive-koho-coho";
const WHERE = "u6-l5#grammar-where-pred-za";
const OBJECT_PRONOUNS = "u5-l4#grammar-me-you-him";
const DATIVE_PRONOUNS = "a2-u3-mi-mne#grammar-dative-pronouns";
const BYT = "u2-l2#grammar-byt-be";
const PAST_BYT = "u7-l5#grammar-irregular-past-forms";
const WHICH = "u3-l6#grammar-ktory-which-one";
const ESTE_UZ = "u7-l6#grammar-este-uz";

export const littleWordCards: Record<string, Ref | null> = {
  // Prepositions: the case each takes.
  v: LOCATIVE,
  na: "u10-l3#grammar-prepositions-choose-case",
  do: GENITIVE,
  z: GENITIVE,
  od: GENITIVE,
  u: GENITIVE,
  bez: GENITIVE,
  o: "u7-l2#grammar-at-one-at", // a time: o piatej
  pri: "u8-l6#grammar-o-po-pri",
  s: "u6-l3#grammar-s-instrumental",
  pred: WHERE,
  pod: WHERE,
  k: "a2-u3-k-ujovi#grammar-k-ku",
  za: "u5-l6#dakujem-za-darcek", // za = for
  cez: "u8-l2#cez-vikend",
  po: null, // po anglicky and po + the locative: no one card
  // Pronouns.
  sa: "u9-l2#grammar-verbs-sa",
  si: "u9-l4#grammar-si-yourself",
  ma: OBJECT_PRONOUNS,
  ťa: OBJECT_PRONOUNS,
  ju: OBJECT_PRONOUNS,
  vás: OBJECT_PRONOUNS,
  ňu: "u5-l4#grammar-pre-accusative",
  mi: DATIVE_PRONOUNS,
  ti: DATIVE_PRONOUNS,
  nám: DATIVE_PRONOUNS,
  tebe: "a2-u3-mi-mne#grammar-mne-tebe-jemu",
  nami: "u6-l5#grammar-me-you",
  nich: "u8-l6#grammar-pronouns-o-mne",
  ja: BYT,
  ty: "u2-l2#grammar-ty-or-vy",
  on: "u2-l3#grammar-people-he-she",
  môj: "u3-l4#grammar-my-your-our",
  to: "u2-l3#co-je-to",
  toto: WHICH,
  tá: WHICH,
  // Byť.
  je: BYT,
  som: BYT,
  sú: BYT,
  ste: BYT,
  bol: PAST_BYT,
  bola: PAST_BYT,
  boli: PAST_BYT,
  nie: "u2-l5#grammar-not-byt-nie",
  // Joining words, question words and the like.
  keď: "a2-u7-l16#grammar-ked-kym-aspect",
  lebo: "a2-u4-l13#grammar-lebo-preto",
  že: "a2-u6-l6#grammar-reported-ze",
  aby: "a2-u6-l7#grammar-reported-aby",
  už: ESTE_UZ,
  ešte: ESTE_UZ,
  ale: "u3-l2#maly-ale-pekny",
  alebo: "u6-l4#spolu-alebo-osobitne",
  kedy: "u5-l6#kedy-prides-o",
  kde: "u3-l1#kde-je-kuchyna",
  čo: "u2-l3#co-je-to",
  ako: "u1-l3#ako-sa-mas",
  prečo: "u7-l4#preco",
  tu: "u2-telefon#tu-je-emma",
  len: "a2-u1-l6#to-bol-len",
  áno: "u1-l2#ano-prosim",
  a: null,
  aj: null,
  tak: null,
  tam: null,
  // Not little words, though the course's list (without accents) takes them for some.
  byt: "u3-l5#byt",
  bolí: "a2-u5-l9#grammar-boli-or-bolia",
  má: "u5-l6#lucia-ma-dnes",
};
