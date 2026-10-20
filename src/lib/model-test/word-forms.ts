// Whether two Slovak words are forms of one word, as near as letters tell: the coverage
// gate's matcher (scripts/course-coverage.ts, section 5), copied here for the model test's
// word pointers (an experiment; see DEBT.md). Keep the two in step, or share them, if the
// test stays.

const IRREGULAR: Record<string, string[]> = {
  mať: ["mám", "máš", "má", "máme", "máte", "majú", "mal"],
  byť: ["som", "si", "je", "sme", "ste", "sú", "bol"],
  ísť: ["idem", "ideš", "ide", "ideme", "idete", "idú", "išiel", "išla", "išli", "choď"],
  jesť: ["jem", "ješ", "jeme", "jete", "jedia", "jedol", "jedla"],
  piť: ["pijem", "piješ", "pije", "pijú", "pil"],
  žiť: ["žijem", "žiješ", "žije", "žijú", "žil"],
  brať: ["beriem", "berieš", "berie", "berú", "bral"],
  spať: ["spím", "spíš", "spí", "spia", "spal"],
  stáť: ["stojí", "stojím", "stoja", "stál"],
  chcieť: ["chcem", "chceš", "chce", "chceme", "chcete", "chcú", "chcel"],
  môcť: ["môžem", "môžeš", "môže", "môžu", "mohol", "mohla"],
  vedieť: ["viem", "vieš", "vie", "vieme", "viete", "vedia", "vedel"],
  prísť: ["prídem", "prídeš", "príde", "prídu", "prišiel", "prišla"],
  odísť: ["odídem", "odíde", "odišiel", "odišla"],
  niesť: ["nesiem", "nesie", "niesol"],
  pes: ["psa", "psy", "psov"],
  deň: ["dňa", "dni", "dňoch"],
  otec: ["otca", "otcovia"],
  človek: ["ľudia", "človeka"],
  dieťa: ["deti", "dieťaťa"],
};

const cross = (heads: string[], tails: string[]) => heads.flatMap((h) => tails.map((t) => h + t));
/** Hard adjectives' endings, and the same shortened after a long syllable (piaty, piateho). */
const ADJ_HARD = ["ý", "á", "é", "ého", "ému", "om", "ým", "ú", "ou", "ej", "í", "ých", "ými"];
const ADJ_SOFT = ["í", "ia", "ie", "ieho", "iemu", "om", "ím", "iu", "ou", "ej", "ích", "ími"];
const ENDINGS = new Set([
  // nouns, dievča (dieťaťu), pronouns (môjho, nášmu, mojich, našim)
  ...["", "a", "á", "e", "é", "i", "í", "o", "u", "ú", "y", "ou", "om", "ov", "ej", "ám", "am", "ách", "ach", "ami"],
  ...["och", "ovi", "ovia", "mi", "ia", "ie", "iu", "ím", "iam", "iach", "iami"],
  ...["aťa", "aťu", "ati", "aťom", "atá", "at", "atám", "atách", "atami", "ho", "mu", "ich", "im", "imi"],
  // adjectives and their comparatives
  ...ADJ_HARD, ...["y", "eho", "emu", "ym", "ych", "ymi"], ...ADJ_SOFT, ...cross(["ejš", "š"], ADJ_SOFT),
  // verbs: infinitive, present, past, imperative. Not the past in -el of -ieť verbs
  // (bolieť: bolí, bolela), which isn't made from the infinitive like the others.
  ...["ť", "ať", "áť", "iť", "ieť", "uť", "úť", "ovať", "m", "š", "me", "te", "jú", "ajú", "ejú"],
  ...["ám", "áš", "áme", "áte", "aš", "ame", "ate", "em", "eš", "eme", "ete", "ím", "íš", "íme", "íte"],
  ...["im", "iš", "ime", "ite", "iem", "ieš", "ieme", "iete", "ujem", "uješ", "uje", "ujeme", "ujete", "ujú"],
  ...["jem", "ješ", "je", "jeme", "jete", "núť", "nuť", "nem", "neš", "ne", "neme", "nete", "nú", "ni", "nime", "nite"],
  ...["l", "la", "lo", "li", "al", "ala", "alo", "ali", "il", "ila", "ilo", "ili", "ol", "ul", "ula", "ulo", "uli"],
  ...["oval", "ovala", "ovalo", "ovali", "j", "jme", "jte", "aj", "ajme", "ajte", "uj", "ujme", "ujte"],
]);
/** Possessives made from a name (Marekov, Emmina), paired only with the name: Marek, Emma. */
const POSSESSIVE = new Set(cross(["ov", "in"], ["", "a", "o", "ho", "mu", "om", "ým", "u", "ou", "ej", "i", "e", "ých", "ými"]));
/** Prepositions and other words without endings match only themselves: pred isn't predám, veľa isn't veľmi. */
const UNINFLECTED = new Set(
  ("bez cez pod nad pred pri pre medzi okolo oproti proti vedľa podľa počas kvôli okrem napriek namiesto blízko " +
    "ale alebo ako kde kedy kam tam tak teraz potom dnes ešte len tiež trochu veľa veľmi spolu hneď sem von vraj").split(" "),
);
const irregularOf = new Map(Object.entries(IRREGULAR).flatMap(([word, forms]) => [word, ...forms].map((f) => [f, word])));
/** Forms of one irregular word (deň, dni). */
const irregular = (a: string, b: string) => irregularOf.has(a) && irregularOf.get(a) === irregularOf.get(b);
/** Irregular forms of three letters (sme, bol) are too short for a stem: bol takes only -a, -o, -i (bola), so bolí isn't bol. */
const shortIrregular = (w: string) => w.length <= 3 && irregularOf.has(w) && !(w in IRREGULAR);

const SOFT: Record<string, string> = { ď: "d", ť: "t", ň: "n", ľ: "l" };
const LONG: Record<string, string> = { í: "i", á: "a", ú: "u", ý: "y", ie: "e", ia: "a", ô: "o", é: "e" };
const SHORTENED: Record<string, string> = { í: "i", á: "a", ú: "u", ý: "y", é: "e", ó: "o" };

/**
 * What's left of two words after their stem, when it isn't an ending on each: ď ť ň ľ
 * spelled d t n l before e and i (učiteľ, učitelia); a fleeting vowel (pondelok, pondelka;
 * sestra, sestier; kaviareň, kaviarne); a vowel lengthened in the genitive plural (hodina,
 * hodín); k h ch → c z s before -i (Slovák, Slováci; všetky, všetci).
 */
function alternation(r1: string, r2: string) {
  const hardened = SOFT[r1[0]] === r2[0] && /^[eií]/.test(r2.slice(1));
  if (hardened && ENDINGS.has(r1.slice(1)) && ENDINGS.has(r2.slice(1))) return true;
  const fleeting = /^(?:o|e|ie|ô)(\p{L})$/u.exec(r1);
  if (fleeting && (fleeting[1] === r2[0] || (SOFT[fleeting[1]] === r2[0] && /^[eií]/.test(r2.slice(1)))) && ENDINGS.has(r2.slice(1)))
    return true;
  const longer = /^(í|á|ú|ý|ie|ia|ô|é)([^aáäeéiíoóôuúyý]+)$/u.exec(r1);
  if (longer && r2.startsWith(LONG[longer[1]] + longer[2]) && ENDINGS.has(r2.slice(1 + longer[2].length))) return true;
  return [["k", "c"], ["h", "z"], ["ch", "s"]].some(
    ([from, to]) => r1.startsWith(from) && ENDINGS.has(r1.slice(from.length)) && r2 === `${to}i`,
  );
}

const prefixLength = (a: string, b: string) => {
  let k = 0;
  while (k < a.length && k < b.length && a[k] === b[k]) k++;
  return k;
};
/** A shared start of all but the last two letters of the shorter word, and at least three. */
const sharesStart = (a: string, b: string) => prefixLength(a, b) >= Math.max(3, Math.min(a.length, b.length) - 2);

/**
 * Two forms of one word, as near as letters tell: the same; forms of one irregular word
 * (deň, dni); or sharing a start (above) in which a stem of three letters or more ends,
 * followed by an ending on each (vstáva and vstávam, prednáške and prednášky, Emmou and
 * Emma) or one of the alternations above. The stem's last vowel may differ in length
 * (učím, učiť).
 */
function sameWord(a: string, b: string) {
  if (a === b || irregular(a, b)) return true;
  if (UNINFLECTED.has(a) || UNINFLECTED.has(b)) return false;
  for (const [x, y] of [[a, b], [b, a]])
    if (shortIrregular(x)) return x.endsWith("l") && y.length === x.length + 1 && y.startsWith(x) && "aoi".includes(y.at(-1)!);
  const k = prefixLength(a, b);
  const lengthOnly = k < a.length && k < b.length && (SHORTENED[a[k]] === b[k] || SHORTENED[b[k]] === a[k]);
  if (lengthOnly && k + 1 >= Math.max(3, Math.min(a.length, b.length) - 2) && ENDINGS.has(a.slice(k + 1)) && ENDINGS.has(b.slice(k + 1)))
    return true;
  if (!sharesStart(a, b)) return false;
  for (let s = k; s >= 3; s--) {
    const [ra, rb] = [a.slice(s), b.slice(s)];
    if (ENDINGS.has(ra) && ENDINGS.has(rb)) return true;
    if ((POSSESSIVE.has(ra) && (rb === "" || rb === "a")) || (POSSESSIVE.has(rb) && (ra === "" || ra === "a"))) return true;
    if (alternation(ra, rb) || alternation(rb, ra)) return true;
  }
  return false;
}

/** A verb's present stem, which its infinitive doesn't start with: cestovať → cestuj-, bolieť → bolí-. */
function presentStems(w: string): string[] {
  if (/ovať$/.test(w)) return [w.slice(0, -4) + "uj"];
  if (/ieť$/.test(w) && w.length >= 6) return [w.slice(0, -3) + "í", w.slice(0, -3) + "e"];
  if (/núť$/.test(w)) return [w.slice(0, -3) + "n"];
  if (/iť$/.test(w) && w.length >= 5) return [w.slice(0, -2) + "í"];
  return [];
}

/**
 * A verb's passive participle, the adjective made from it, without its ending: pokaziť →
 * pokazen- (pokazený), písať → písan- (písaný), vidieť → viden- (videný). The gate counts
 * it a new word; here it points at its verb.
 */
function participleStems(w: string): string[] {
  if (/ieť$/.test(w) && w.length >= 6) return [w.slice(0, -3) + "en"];
  if (/iť$/.test(w) && w.length >= 5) return [w.slice(0, -2) + "en"];
  if (/[aá]ť$/.test(w) && w.length >= 5) return [w.slice(0, -1) + "n"];
  return [];
}

/**
 * Whether `form` is a form of the taught word `taught` (both lowercase), and how sure:
 * the length of the start they share, 0 when they aren't. Also counted: forms of a verb's
 * present (cestuje, of cestovať), its participle (pokazený, of pokaziť), and a noun in
 * -um, which drops it before an ending (múzea, of múzeum).
 */
export function formOf(form: string, taught: string): number {
  if (sameWord(form, taught)) return prefixLength(form, taught) || 1;
  for (const stem of presentStems(taught)) if (form.startsWith(stem) && ENDINGS.has(form.slice(stem.length))) return stem.length;
  for (const stem of participleStems(taught)) if (form.startsWith(stem) && ADJ_HARD.includes(form.slice(stem.length))) return stem.length;
  if (/um$/.test(taught) && taught.length >= 5) {
    const stem = taught.slice(0, -2);
    if (form.startsWith(stem) && ENDINGS.has(form.slice(stem.length))) return stem.length;
  }
  return 0;
}
