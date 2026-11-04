// Pre-generates every course phrase with ElevenLabs into the Supabase
// Storage cache that /api/tts serves from, then the word tiles' clips in the style
// lessons play (scripts/tile-audio.ts), then single words said one at a time
// (scripts/word-audio.ts).
//
//   npm run generate:audio -- --dry-run   # what's missing and how many characters it costs
//   npm run generate:audio                # generate missing clips (safe to re-run; resumes)
//   npm run generate:audio -- --prune     # also delete clips no longer used
//                                         # (old voice/model, removed phrases)
//   npm run generate:audio -- --course a2 # the A2 course's audio (A1's without it)
//   npm run generate:audio -- --readings  # only the reading texts, drafts too (no tiles or words)
//   npm run generate:audio -- --drafts    # only draft lessons' texts, any kind (no tiles or words):
//                                         # a draft's single words too, said on their own
//   npm run generate:audio -- --readings --voice second   (or third)
//                                         # only women's lines of reading dialogues in that voice
//                                         # (src/lib/course/cast.ts says who speaks in which)
//   npm run generate:audio -- --tests     # only the model tests' recordings, each line in its voice
//                                         # (--test a2-mock-1: one test's; --voice second: one voice's,
//                                         # main, second or third)
//   npm run generate:audio -- --budget 100000
//                                         # stop at this many characters: phrases first, in
//                                         # course order, then tiles and words with what's left
//
// The cache is every course's: --prune keeps what any course uses, whichever is named.
//
// One step only:
//   --tiles-only                          # just the word tiles
//   --words-only                          # just the single words (scripts/word-audio.ts)
//
// Word tiles (and --recut, --budget, --save for single words too):
//   --only u3-,u1-l3#build-volam-sa-tomas # just these exercises (key prefixes)
//   --styles                              # also cut every clip in styles A–D for dev mode (free)
//   --styles e1                           # …or in these styles; E1 and E2 voice the words one by one ($)
//   --recut                               # cut every clip again from its stored take (free)
//   --revoice                             # voice again stored word-by-word takes that ran words together ($)
//   --budget 7000                         # voice nothing more after this many characters
//   --seed 2                              # new tile takes with another seed, to redo one that sounds wrong
//   --words-only --redo kytica,ho         # voice these single words again, in new takes
//   --save <dir>                          # also write takes and clips there, with a page to listen on
//
// Refuses to spend credits on the placeholder voice: set ELEVENLABS_VOICE_ID first.

import { loadEnvConfig } from "@next/env";
// Read no environment, so they may load first.
import { isTileStyle, tileStyle, tileStyles, type TileStyle } from "../src/lib/course/helpers";
import { courseArg } from "./course-files";

// Must run before importing modules that read the environment when loaded.
loadEnvConfig(process.cwd());

const { files, rest: argv } = courseArg();
const args = new Set(argv);
const value = (flag: string) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : undefined;
};
const dryRun = args.has("--dry-run");
const prune = args.has("--prune");
// One step only: the word tiles, or the single words, or the reading texts (phrases, drafts
// included, voiced in one batch). Otherwise phrases, then tiles and words.
const readings = args.has("--readings");
const drafts = args.has("--drafts");
const only =
  args.has("--tiles-only") ? "tiles" : args.has("--words-only") ? "words" : readings || drafts ? "readings" : null;
const phrasesStep = only === null || only === "readings";
const CONCURRENCY = 3;

/** The styles `--styles` asks for: those named, or the free ones (cut from the sentence). */
function styles() {
  if (!args.has("--styles")) return [];
  const named = value("--styles");
  if (!named || named.startsWith("--")) return (Object.keys(tileStyles) as TileStyle[]).filter((s) => !tileStyle(s).words);
  const list = named.split(",");
  const unknown = list.filter((s) => !isTileStyle(s));
  if (unknown.length) throw new Error(`Unknown style: ${unknown.join(", ")}`);
  return list as TileStyle[];
}

async function main() {
  const {
    allLessons,
    courseLessons,
    courseReadings,
    courseSingleWords,
    courseSpeakable,
    courseDraftTexts,
    courseWomenReadings,
    draftTextSet,
    speakableSet,
    womenReadingVoices,
  } = await import("../src/lib/course");
  const { thirdVoiceId } = await import("../src/lib/elevenlabs");
  const course = files.course.id;
  const { isElevenLabsConfigured, ttsModel, voiceId, withRetries } = await import("../src/lib/elevenlabs");
  const cache = await import("../src/lib/tts-cache");
  const { linesOf, testLineVoices, voiceIdOf } = await import("../src/lib/model-test/lines");
  const { generateTiles } = await import("./tile-audio");
  const { generateWords } = await import("./word-audio");

  if (!cache.isTtsCacheConfigured()) throw new Error("Supabase (URL + secret key) is not configured.");
  if (!isElevenLabsConfigured()) throw new Error("ELEVENLABS_API_KEY is not set.");

  const phrases = [...(drafts ? courseDraftTexts : readings ? courseReadings : courseSpeakable)[course]];
  const cached = await cache.listCachedPaths();
  const missing = phrasesStep ? phrases.filter((text) => !cached.has(cache.ttsCachePath(text))) : [];
  // Every course's, so pruning never takes another course's clips, nor a draft text's, nor a
  // model test's recordings (in each of their voices).
  const wanted = new Set([
    ...[...speakableSet, ...draftTextSet].map((text) => cache.ttsCachePath(text)),
    ...[...testLineVoices].flatMap(([text, voices]) => [...voices].map((v) => cache.ttsCachePath(text, voiceIdOf(v)))),
    ...[...womenReadingVoices].flatMap(([text, voices]) =>
      [...voices].map((v) => cache.ttsCachePath(text, v === "third" ? thirdVoiceId : voiceIdOf("second"))),
    ),
  ]);
  const unused = [...cached].filter((path) => !wanted.has(path));

  // --tests: only the model tests' recordings, each line in its voice (src/lib/model-test/lines.ts).
  // --test <id> keeps one test's lines, --voice main|second|third one voice's.
  // --readings --voice second|third: only the course's reading lines women say in that voice
  // (src/lib/course/cast.ts); the course voice's clips of them stay, as their stand-ins.
  const womansVoice = readings ? value("--voice") : undefined;
  if (womansVoice !== undefined && womansVoice !== "second" && womansVoice !== "third") {
    throw new Error("--readings --voice takes second or third.");
  }
  const womenLines = womansVoice !== undefined;
  if (args.has("--tests") || womenLines) {
    const test = value("--test");
    const only = value("--voice");
    if (!womenLines && only !== undefined && only !== "main" && only !== "second" && only !== "third") {
      throw new Error("--voice takes main, second or third.");
    }
    const lines = womenLines
      ? [...courseWomenReadings[course][womansVoice]].map((text) => ({
          text,
          voice: womansVoice === "third" ? thirdVoiceId : voiceIdOf("second"),
        }))
      : linesOf(test)
          .filter((l) => only === undefined || l.voice === only)
          .map((l) => ({ text: l.sk, voice: voiceIdOf(l.voice) }));
    if (test && !lines.length) throw new Error(`No lines for --test ${test} (src/lib/model-test/tests.ts).`);
    const todo = lines.filter((l) => !cached.has(cache.ttsCachePath(l.text, l.voice)));
    const cap = value("--budget") ? Number(value("--budget")) : Infinity;
    let spent = 0;
    const batch = todo.filter((l) => (spent + l.text.length <= cap ? ((spent += l.text.length), true) : false));
    console.log(
      `${womenLines ? `${files.course.level} women's reading lines (${womansVoice} voice)` : "model tests"} · ${lines.length} lines · ` +
        `${lines.length - todo.length} cached · ${todo.length} missing`,
    );
    console.log(`characters to generate: ${spent.toLocaleString("en")}${batch.length < todo.length ? ` (${todo.length - batch.length} left past the budget)` : ""}`);
    if (dryRun) return;
    if (!process.env.ELEVENLABS_VOICE_ID) throw new Error("Set ELEVENLABS_VOICE_ID to the chosen Slovak voice before generating.");
    let made = 0;
    let lost = 0;
    const queue = [...batch];
    const work = async () => {
      for (let line = queue.shift(); line; line = queue.shift()) {
        try {
          await withRetries(() => cache.generateAndCache(line.text, line.voice));
          console.log(`[${String(++made).padStart(4)}/${batch.length}] ${line.voice === voiceId ? "" : line.voice === thirdVoiceId ? "(3) " : "(2) "}${line.text}`);
        } catch (err) {
          lost++;
          console.error(`✗ ${line.text}: ${(err as Error).message}`);
        }
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, work));
    console.log(`\ngenerated ${made}, failed ${lost}`);
    return;
  }
  const characters = missing.reduce((n, text) => n + text.length, 0);

  // --budget caps the whole run: the missing phrases in course order, so the earliest units
  // come out whole, then tiles and words with what's left. Tiles and words wait while
  // phrases are still missing.
  const budget = value("--budget") ? Number(value("--budget")) : Infinity;
  if (Number.isNaN(budget)) throw new Error("--budget takes a number of characters.");
  const toVoice: string[] = [];
  let phraseCharacters = 0;
  for (const text of missing) {
    if (phraseCharacters + text.length > budget) break;
    toVoice.push(text);
    phraseCharacters += text.length;
  }
  const phrasesLeft = missing.length - toVoice.length;

  console.log(`${files.course.level} · voice ${voiceId} · model ${ttsModel}`);
  if (phrasesStep) {
    console.log(`${phrases.length} phrases · ${phrases.length - missing.length} cached · ${missing.length} missing`);
    console.log(`characters to generate: ${characters.toLocaleString("en")}`);
    if (phrasesLeft) {
      console.log(
        `within the budget: ${toVoice.length} phrases, ${phraseCharacters.toLocaleString("en")} characters; ` +
          `${phrasesLeft} left for a later run, then tiles and words`,
      );
    }
    console.log(`unused clips in cache: ${unused.length}${prune ? " (will be deleted)" : ""}`);
  }
  const tilesAndWords = !phrasesStep || !phrasesLeft;
  const tileOptions = {
    dryRun,
    prune,
    recut: args.has("--recut"),
    only: value("--only")?.split(",").filter(Boolean) ?? [],
    lessons: new Set(courseLessons(course).map((l) => l.id)),
    save: value("--save"),
    styles: styles(),
    revoice: args.has("--revoice"),
    budget: budget - phraseCharacters,
    seed: value("--seed") ? Number(value("--seed")) : 1,
  };
  if (!Number.isInteger(tileOptions.seed)) throw new Error("--seed takes a whole number.");
  const wordOptions = {
    dryRun,
    recut: tileOptions.recut,
    budget: tileOptions.budget,
    save: tileOptions.save,
    seed: tileOptions.seed,
    redo: value("--redo")?.split(",").filter(Boolean) ?? [],
  };
  if (dryRun) {
    if (!tilesAndWords) return;
    if (only === null || only === "tiles") await generateTiles(allLessons, tileOptions);
    if (only === null || only === "words") await generateWords([...courseSingleWords[course]], wordOptions);
    return;
  }

  if (!process.env.ELEVENLABS_VOICE_ID) {
    throw new Error("Set ELEVENLABS_VOICE_ID to the chosen Slovak voice before generating.");
  }

  let done = 0;
  let failed = 0;
  const queue = [...toVoice];

  async function worker() {
    for (let text = queue.shift(); text !== undefined; text = queue.shift()) {
      try {
        await withRetries(() => cache.generateAndCache(text));
        done++;
        console.log(`[${String(done).padStart(4)}/${toVoice.length}] ${text}`);
      } catch (err) {
        failed++;
        console.error(`✗ ${text}: ${(err as Error).message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  if (prune && phrasesStep) {
    await cache.removeCachedPaths(unused);
    console.log(`deleted ${unused.length} unused clips`);
  }
  if (phrasesStep) console.log(`\ngenerated ${done}, failed ${failed}`);

  if (!tilesAndWords) console.log(`budget reached in the phrases: tiles and words wait for a later run`);
  else {
    if (only === null || only === "tiles") failed += await generateTiles(allLessons, tileOptions);
    if (only === null || only === "words") failed += await generateWords([...courseSingleWords[course]], wordOptions);
  }
  if (failed) process.exit(1);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
