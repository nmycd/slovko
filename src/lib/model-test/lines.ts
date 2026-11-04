// The lines every model test's recordings say, and in which voices: what /api/tts serves
// for a test (from the cache only: `generate:audio -- --tests` fills it) and what that
// batch voices. Server only.
import { secondVoiceId, thirdVoiceId, voiceId } from "@/lib/elevenlabs";
import { testLines } from "./resolve";
import { modelTests } from "./tests";
import type { Voice } from "./types";

/** A line's text → the voices it's said in. */
export const testLineVoices: ReadonlyMap<string, ReadonlySet<Voice>> = (() => {
  const out = new Map<string, Set<Voice>>();
  for (const test of Object.values(modelTests))
    for (const { sk, voice } of testLines(test)) out.set(sk, (out.get(sk) ?? new Set()).add(voice));
  return out;
})();

/** One test's lines (every test's without `id`), each in its voice: what `generate:audio -- --tests` voices. */
export function linesOf(id?: string): { sk: string; voice: Voice }[] {
  const tests = id ? [modelTests[id]].filter(Boolean) : Object.values(modelTests);
  const seen = new Set<string>();
  return tests
    .flatMap(testLines)
    .filter((l) => !seen.has(`${l.voice}|${l.sk}`) && !!seen.add(`${l.voice}|${l.sk}`));
}

/** The ElevenLabs voice id of a recording's voice. */
export const voiceIdOf = (voice: Voice) =>
  voice === "second" ? secondVoiceId : voice === "third" ? thirdVoiceId : voiceId;
