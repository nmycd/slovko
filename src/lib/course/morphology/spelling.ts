// Slovak sound and spelling rules the generators share.

const LONG_VOWELS = "áéíóúýôŕĺ";
const DIPHTHONGS = ["ia", "ie", "iu"];
const VOWELS = "aáäeéiíoóôuúyýŕĺ";

/** Whether a letter is a vowel (ŕ and ĺ count: they carry a syllable). */
export const isVowel = (ch: string): boolean => VOWELS.includes(ch);

/**
 * Whether the last syllable of `stem` is long: a long vowel or a diphthong (ia, ie, iu,
 * ô). The rhythmic law shortens an ending after one: krásny (not krásný), miesta.
 */
export function lastSyllableLong(stem: string): boolean {
  for (let i = stem.length - 1; i >= 0; i--) {
    const ch = stem[i];
    if (!isVowel(ch)) continue;
    if (LONG_VOWELS.includes(ch)) return true;
    // A short vowel: long only as the second letter of a diphthong (ia, ie, iu).
    return i > 0 && DIPHTHONGS.includes(stem[i - 1] + ch);
  }
  return false;
}

/** An ending with its first vowel short: ý→y, á→a, é→e, í→i, ú→u, ia→a, iu→u, ie→e. */
export const shorten = (ending: string): string =>
  ending.replace(/^i([aue])/, "$1").replace(/^[ýáéíú]/, (v) => ({ ý: "y", á: "a", é: "e", í: "i", ú: "u" })[v]!);

/** Shortens a long ending after a long syllable (the rhythmic law): krásny, miesta. */
export const rhythmic = (stem: string, ending: string): string => (lastSyllableLong(stem) ? shorten(ending) : ending);

const SOFTENED: Record<string, string> = { ď: "d", ť: "t", ň: "n", ľ: "l" };
const HARDENED: Record<string, string> = { d: "ď", t: "ť", n: "ň", l: "ľ" };

/**
 * Joins a stem and an ending as Slovak spells it: ď, ť, ň, ľ lose their mark before e, i
 * and the diphthongs (kaviareň → kaviarne, učiteľ → učitelia, deň → dni).
 */
export function join(stem: string, ending: string): string {
  const last = stem.at(-1) ?? "";
  if (SOFTENED[last] && /^[eéiíě]/.test(ending)) return stem.slice(0, -1) + SOFTENED[last] + ending;
  return stem + ending;
}

/** Marks a final d, t, n, l soft (the imperative: príď, plať, zostaň). */
export function soften(stem: string): string {
  const last = stem.at(-1) ?? "";
  return HARDENED[last] ? stem.slice(0, -1) + HARDENED[last] : stem;
}

/** Whether a stem ends in two consonants (dz, dž and ch count as one). */
export function endsInCluster(stem: string): boolean {
  const s = stem.replace(/ch$/, "x").replace(/d[zž]$/, "x");
  const a = s.at(-1) ?? "";
  const b = s.at(-2) ?? "";
  return a !== "" && b !== "" && !isVowel(a) && !isVowel(b);
}

/** k, h, ch, g become c, z, s, z before the -i of a masculine animate plural: Slovák → Slováci. */
export function palatalizeForI(stem: string): string {
  if (stem.endsWith("ch")) return stem.slice(0, -2) + "s";
  const last = stem.at(-1);
  if (last === "k") return stem.slice(0, -1) + "c";
  if (last === "h" || last === "g") return stem.slice(0, -1) + "z";
  return stem;
}

const LENGTHEN: Record<string, string> = { a: "á", e: "ie", i: "í", o: "ô", u: "ú", y: "ý", ä: "ia", r: "ŕ", l: "ĺ" };

/** Consonant pairs a word may end in once its vowel is lengthened: ciest, miest, dosiek. */
const FINAL_CLUSTERS = new Set(["st", "šť", "sk", "zd"]);

/**
 * The genitive plural with no ending: the stem's last syllable lengthened (žena → žien,
 * ruka → rúk, cesta → ciest, jablko → jabĺk, srdce → sŕdc), unless it's long already
 * (minúta → minút, miesto → miest). Most stems ending in two consonants take an inserted
 * vowel instead (sestra → sestier, okno → okien, lekárka → lekárok), and which one can't
 * be told from letters: for those this gives "" (no form), and the data says (Gpl=).
 */
export function zeroGenitivePlural(stem: string): string {
  let consonants = "";
  for (let i = stem.length - 1; i >= 0; i--) {
    const ch = stem[i];
    if (isVowel(ch)) {
      const run = consonants.replace(/^hc/, "x"); // ch read backwards
      if (run.length >= 2 && !FINAL_CLUSTERS.has([...consonants].reverse().join("").slice(0, 2))) return "";
      if (lastSyllableLong(stem)) return stem;
      return LENGTHEN[ch] ? stem.slice(0, i) + LENGTHEN[ch] + stem.slice(i + 1) : stem;
    }
    // A syllabic r or l between consonants (jablko: jabĺk, srdce: sŕdc).
    if ((ch === "r" || ch === "l") && i > 0 && !isVowel(stem[i - 1]) && i < stem.length - 1) {
      return stem.slice(0, i) + LENGTHEN[ch] + stem.slice(i + 1);
    }
    consonants += ch;
  }
  return stem;
}

/** Whether a consonant is soft for declension (stroj, ulica, srdce, dlaň take soft endings). */
export const isSoftConsonant = (stem: string): boolean => /(?:[čšžjďťňľc]|dz|dž)$/.test(stem);
