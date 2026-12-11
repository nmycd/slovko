// Not "@/lib/course", which builds every course in every language as it loads: this
// route's first request after idling took 7–8 s with it (2026-11-06).
import { draftTextSet, singleWords, speakableSet, tileExercises, womenReadingVoices } from "@/lib/course/audio";
import { isTileStyle, LESSON_TILE_STYLE, tileWords, WORD_CLIPS } from "@/lib/course/helpers";
import { isElevenLabsConfigured, secondVoiceId, thirdVoiceId } from "@/lib/elevenlabs";
import { testLineVoices, voiceIdOf } from "@/lib/model-test/lines";
import {
  generateAndCache,
  liveGenerationEnabled,
  readCached,
  readCachedAudio,
  tileCachePath,
  wordCachePath,
} from "@/lib/tts-cache";

// GET /api/tts?text=Dobrý%20deň.
// GET /api/tts?text=je&in=u3-l1%23build-kde-je-kupelna&v=3  (a word tile in its exercise;
//   `v` only busts browser caches when the clips are made again)
// GET /api/tts?text=je&in=…&style=a  (dev mode: the tile in one of `tileStyles`, no fallback)
// GET /api/tts?text=ma&v=1  (a single word: its clip from a take of words said one at a time)
// GET /api/tts?text=…&voice=second&v=2  (a line of a model test's recording, or a woman's line
//   of a reading dialogue, in the second voice; `v` only busts caches when that voice changes)
// GET /api/tts?text=…&voice=third&v=1  (a woman's line of a reading dialogue, or Lucia's in a
//   model test, in the third voice)
// Only course phrases are accepted, and a tile only in its own exercise; a draft's text (a
// reading text or a lesson not approved yet) only from the cache (`generate:audio
// --readings` or `--drafts` fills it). Audio comes
// from the Supabase Storage cache (filled ahead of time by `npm run generate:audio`); a
// missing phrase is generated on the fly unless TTS_LIVE_GENERATION=false. A tile plays
// its clip in `LESSON_TILE_STYLE`, or the word's own clip until that's made; tile clips
// are never generated here. Phrase responses are immutable so browsers cache them too.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const text = params.get("text") ?? "";
  const exercise = params.get("in");
  const style = params.get("style");

  if (exercise !== null) {
    const ex = tileExercises.get(exercise);
    if (!ex || !tileWords(ex).includes(text) || (style !== null && !isTileStyle(style))) {
      return Response.json({ error: "Unknown tile" }, { status: 400 });
    }
    if (style !== null) {
      const clip = await readCached(tileCachePath(exercise, ex.answers[0], text, style));
      return clip
        ? audio(clip, "public, max-age=604800")
        : Response.json({ error: "Not cut in this style" }, { status: 404 });
    }
    const clip = LESSON_TILE_STYLE && (await readCached(tileCachePath(exercise, ex.answers[0], text, LESSON_TILE_STYLE)));
    // Kept a week, not forever: a sentence that changes keeps its URL.
    if (clip) return audio(clip, "public, max-age=604800");
  }

  // A woman's line of a reading dialogue, in her voice (lib/course/cast): only from the cache.
  // Until a batch has voiced it, the other woman's voice or the course voice stands in, kept
  // an hour so hers takes over.
  const woman = params.get("voice");
  if (exercise === null && (woman === "second" || woman === "third") && womenReadingVoices.get(text)?.has(woman)) {
    const clip = await readCachedAudio(text, woman === "third" ? thirdVoiceId : secondVoiceId);
    if (clip) return audio(clip, "public, max-age=31536000, immutable");
    const stand =
      (woman === "third" && (await readCachedAudio(text, secondVoiceId))) || (await readCachedAudio(text));
    return stand ? audio(stand, "public, max-age=3600") : Response.json({ error: "Audio not available" }, { status: 503 });
  }

  // A line of a model test's recording, in its voice: only from the cache, like a draft reading.
  // Only in a voice the test says it in: a lesson's card with the same words, in the course
  // voice, goes on below (the A1 level check's waitress asks "Spolu alebo osobitne?" in the
  // second voice, as A1's unit 6 card does in the course voice).
  const asked = params.get("voice");
  const voice = asked === "second" || asked === "third" ? asked : "main";
  if (exercise === null && testLineVoices.get(text)?.has(voice)) {
    const clip = await readCachedAudio(text, voiceIdOf(voice));
    return clip ? audio(clip, "public, max-age=31536000, immutable") : Response.json({ error: "Audio not available" }, { status: 503 });
  }

  if (!speakableSet.has(text)) {
    // A draft's text plays its clip once a batch has made it, and is never voiced here.
    const clip = draftTextSet.has(text) && (await readCachedAudio(text));
    if (clip) return audio(clip, "public, max-age=31536000, immutable");
    return draftTextSet.has(text)
      ? Response.json({ error: "Audio not available" }, { status: 503 })
      : Response.json({ error: "Unknown phrase" }, { status: 400 });
  }
  // A single word said one at a time, cut from a take of several.
  const word = exercise === null && WORD_CLIPS && singleWords.has(text);
  if (word) {
    const clip = await readCached(wordCachePath(text));
    if (clip) return audio(clip, "public, max-age=604800");
  }
  let clip = await readCachedAudio(text);
  if (!clip) {
    if (!isElevenLabsConfigured() || !liveGenerationEnabled()) {
      // The client falls back to the browser's speech synthesis.
      return Response.json({ error: "Audio not available" }, { status: 503 });
    }
    try {
      clip = await generateAndCache(text);
    } catch (err) {
      console.error(err);
      return Response.json({ error: "TTS failed" }, { status: 502 });
    }
  }
  // A stand-in for a tile's or a word's own clip is kept an hour, so that one takes over soon.
  return audio(clip, exercise !== null || word ? "public, max-age=3600" : "public, max-age=31536000, immutable");
}

// Every clip is public (nothing here depends on who asks), so the CDN may keep it as long
// as a browser does: `cache-control` alone reaches browsers only, and without
// `cdn-cache-control` each new learner's request ran this function and fetched the clip
// from Supabase again. Vercel empties its cache on each deployment.
function audio(clip: ArrayBuffer, cacheControl: string): Response {
  return new Response(clip, {
    headers: { "content-type": "audio/mpeg", "cache-control": cacheControl, "cdn-cache-control": cacheControl },
  });
}
