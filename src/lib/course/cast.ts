// Who speaks in which voice. A reading dialogue's lines are said by the course's voice (a
// man's) or, for women, one of two women's voices: the second voice (the one the model
// tests use) or the third (the owner's pick of 2026-11-03, so that two women in one
// dialogue don't sound alike). Emma always speaks in the second and Lucia in the third,
// the two main characters together in most women's dialogues; any other woman takes the
// one her dialogue leaves free (the second when both are taken). Two men sound alike.
// Client-safe.
import type { ReadExercise } from "./types";

/** The course's voice, or one of the two women's voices. */
export type ReadingVoice = "main" | "second" | "third";

/** Women and girls who speak in reading texts, as `speakers` names them. */
const WOMEN = new Set([
  "Agentka",
  "Babka",
  "Babka Helena",
  "Bara",
  "Emma",
  "Ivana a Jana",
  "Jana",
  "Kristína",
  "Lekárka",
  "Lucia",
  "Mama",
  "Martina",
  "Pani Bednárová",
  "Pani Gregorová",
  "Pani Horváthová",
  "Pani Šimková",
  "Petra",
  "Predavačka",
  "Redaktorka",
  "Reportérka",
  "Sofia",
  "Speváčka",
  "Teta Mirka",
  "Veronika",
]);

/** Men and boys who speak in reading texts. */
const MEN = new Set([
  "Čašník",
  "Daniel",
  "Filip",
  "Ľubo Hudák",
  "Marek",
  "Matej",
  "Michal",
  "Otec",
  "Pán Hudák",
  "Pán Kalina",
  "Pán Kováč",
  "Pán Mikula",
  "Pán Mráz",
  "Pán Šimko",
  "Peter",
  "Rasťo",
  "Samko",
  "Tomáš",
  "Ujo Pavol",
]);

/** Speakers that aren't people (a paper's or a shop's text, quoted), read like narration. */
const OTHERS = new Set(["Bulvár", "Obchod", "Seriózne noviny"]);

/** Whether a reading text's speaker is in the cast: a new name needs a line above. */
export const inCast = (speaker: string) => WOMEN.has(speaker) || MEN.has(speaker) || OTHERS.has(speaker);

/** The women who always speak in one voice, wherever they are. */
export const ANCHORED: Record<string, "second" | "third"> = { Emma: "second", Lucia: "third" };

/** Each speaker's voice in one dialogue (the narrator, null, and men in the course's). */
export function dialogueVoices(speakers: readonly (string | null)[]): Map<string, ReadingVoice> {
  const voices = new Map<string, ReadingVoice>();
  const women = [...new Set(speakers.filter((s): s is string => !!s && WOMEN.has(s)))];
  const taken = new Set<ReadingVoice>();
  for (const woman of women) {
    const anchored = ANCHORED[woman];
    if (!anchored) continue;
    voices.set(woman, anchored);
    taken.add(anchored);
  }
  for (const woman of women) {
    if (voices.has(woman)) continue;
    const voice = taken.has("second") && !taken.has("third") ? "third" : "second";
    voices.set(woman, voice);
    taken.add(voice);
  }
  for (const s of speakers) if (s && !voices.has(s)) voices.set(s, "main");
  return voices;
}

/** A reading line as played: a string in the course's voice, or a woman's line in hers. */
export type ReadingLine = string | { text: string; voice: "second" | "third" };

/** A reading text's lines as "Listen" plays them: its title, then each sentence in its speaker's voice. */
export function readingLines(ex: Pick<ReadExercise, "title" | "text" | "speakers">): ReadingLine[] {
  const voices = dialogueVoices(ex.speakers ?? []);
  const lines: ReadingLine[] = ex.text.map((text, i) => {
    const voice = voices.get(ex.speakers?.[i] ?? "") ?? "main";
    return voice === "main" ? text : { text, voice };
  });
  return ex.title ? [ex.title, ...lines] : lines;
}

/**
 * A dialogue its voices can carry, so it can be heard before it's read: its speakers speak
 * in at least two voices (a dialogue of two men, in one voice, can't be told apart).
 */
export function twoVoiced(ex: Pick<ReadExercise, "speakers">): boolean {
  return new Set(dialogueVoices(ex.speakers ?? []).values()).size >= 2;
}
