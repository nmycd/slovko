// The lines every model test's recordings say, and in which voices: what /api/tts serves
// for a test (from the cache only: `generate:audio -- --tests` fills it) and what that
// batch voices. Server only. Kept apart from ./resolve, which reads the whole course in
// every language: /api/tts loads this when it starts.
import { secondVoiceId, thirdVoiceId, voiceId } from "@/lib/elevenlabs";
import { modelTests } from "./tests";
import type { ModelTest, Recording, Voice } from "./types";

/** What a recording says, line by line. */
export const heard = (recording: Recording): string[] => recording.map((l) => l.sk);

/** Every recording a test plays. */
export const recordingsOf = (test: ModelTest): Recording[] =>
  test.sections.flatMap((s) =>
    s.kind === "listen-match" || s.kind === "listen-choice"
      ? s.items.map((i) => i.recording)
      : s.kind === "listen-gaps"
        ? s.clips.map((c) => c.recording)
        : s.kind === "listen-truth" || s.kind === "listen-questions"
          ? [s.recording]
          : [],
  );

/** Every line a test's recordings say, with its voice: what `generate:audio --tests` voices and /api/tts serves. */
export function testLines(test: ModelTest): { sk: string; voice: Voice }[] {
  return recordingsOf(test)
    .flat()
    .map((l) => ({ sk: l.sk, voice: l.voice ?? "main" }));
}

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
