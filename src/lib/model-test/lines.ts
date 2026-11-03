// The lines every model test's recordings say, and in which voices: what /api/tts serves
// for a test (from the cache only: `generate:audio -- --tests` fills it) and what that
// batch voices. Server only.
import { secondVoiceId, voiceId } from "@/lib/elevenlabs";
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

/** The ElevenLabs voice id of a recording's voice. */
export const voiceIdOf = (voice: Voice) => (voice === "second" ? secondVoiceId : voiceId);
