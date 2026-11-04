// Who speaks in which voice. A reading dialogue's lines are said by the course's voice (a
// man's) or, for women, the second voice (the one the model tests use; the owner,
// 2026-11-03: one woman's voice, ElevenLabs has no second one fit for teaching). Two women
// in one dialogue therefore sound alike, and so do two men. Client-safe.
import type { ReadExercise } from "./types";
import type { Voice } from "@/lib/model-test/types";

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

/** A speaker's voice; the narrator's (null) is the course's. */
export const speakerVoice = (speaker: string | null | undefined): Voice =>
  speaker && WOMEN.has(speaker) ? "second" : "main";

/** A reading line as played: a string in the course's voice, or a woman's line in the second voice. */
export type ReadingLine = string | { text: string; voice: "second" };

/** A reading text's lines as "Listen" plays them: its title, then each sentence in its speaker's voice. */
export function readingLines(ex: Pick<ReadExercise, "title" | "text" | "speakers">): ReadingLine[] {
  const lines: ReadingLine[] = ex.text.map((text, i) =>
    speakerVoice(ex.speakers?.[i]) === "second" ? { text, voice: "second" } : text,
  );
  return ex.title ? [ex.title, ...lines] : lines;
}

/**
 * A dialogue two voices can carry, so it can be heard before it's read: at least one woman
 * and one man speak in it (the others sound alike).
 */
export function twoVoiced(ex: Pick<ReadExercise, "speakers">): boolean {
  const speakers = (ex.speakers ?? []).filter((s): s is string => !!s);
  return speakers.some((s) => WOMEN.has(s)) && speakers.some((s) => MEN.has(s));
}
