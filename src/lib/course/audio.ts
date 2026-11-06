// What the courses say aloud: the Slovak each one may play, which scripts/generate-audio.ts
// voices, and the lookups /api/tts checks a request against (and /api/stt its sentence).
//
// Read from the lessons as written plus their spelling cards, the only Slovak a course
// adds as it's played: the rest (names on tiles, typed forms, grammar cards in
// explanations, word pools, other languages) says nothing new aloud, and building it took
// a cold /api/tts 7–8 s (2026-11-06). So this module loads no translations, word table or
// names, and the route starts at once. `npm run validate:course` checks the lessons as
// played say nothing more.
import { readingLines } from "./cast";
import { courses, type CourseId } from "./courses";
import { isBareWord, speakableTexts, stripMarkup, tileWords } from "./helpers";
import { addSpelling } from "./spelling";
import type { BuildExercise, Lesson } from "./types";
import { allLessons, byCourse, courseLessons } from "./written";

/**
 * A course's lessons as written with their spelling cards (./spelling), drafts too: the
 * Slovak it plays. The cards' meanings are left out (`localizedCourse` has them).
 */
export const spokenLessons: Record<CourseId, Lesson[]> = byCourse((id) =>
  courseLessons(id).map((lesson) => addSpelling(lesson, () => undefined)),
);

/** A course's exercises, drafts left out, so they aren't voiced. */
const playedExercises = (id: CourseId) =>
  spokenLessons[id].filter((l) => !l.draft).flatMap((l) => l.exercises);

/** A course's reading and listening lessons, drafts too. */
const readings = (id: CourseId) => spokenLessons[id].filter((l) => l.kind === "reading" || l.kind === "listening");

/** Every course's value, as one set, course after course. */
const union = <T,>(sets: Record<CourseId, ReadonlySet<T>>): ReadonlySet<T> =>
  new Set(courses.flatMap((c) => [...sets[c.id]]));

/** Each course's Slovak strings that may be sent to text-to-speech (scripts/generate-audio.ts voices them). */
export const courseSpeakable: Record<CourseId, ReadonlySet<string>> = byCourse(
  (id) => new Set(playedExercises(id).flatMap(speakableTexts)),
);

/**
 * Every Slovak string in the courses that may be sent to text-to-speech.
 * The TTS route only accepts these, so the API key can't be used for
 * arbitrary text.
 */
export const speakableSet: ReadonlySet<string> = union(courseSpeakable);

/**
 * Each course's reading texts, drafts too: their headings and sentences, which
 * `generate:audio --readings` voices in one batch.
 */
export const courseReadings: Record<CourseId, ReadonlySet<string>> = byCourse(
  (id) => new Set(readings(id).flatMap((l) => l.exercises.flatMap(speakableTexts))),
);

/** One of the women's voices of reading dialogues (./cast). */
export type WomansVoice = "second" | "third";

/**
 * Each course's reading lines women say, drafts too, by the voice they're said in (./cast):
 * voiced by `generate:audio -- --readings --voice second|third`, served by the TTS route.
 */
export const courseWomenReadings: Record<CourseId, Record<WomansVoice, ReadonlySet<string>>> = byCourse((id) => {
  const lines = readings(id)
    .flatMap((l) => l.exercises.flatMap((ex) => (ex.type === "read" ? readingLines(ex) : [])))
    .flatMap((line) => (typeof line === "string" ? [] : [{ text: stripMarkup(line.text), voice: line.voice }]));
  const of = (voice: WomansVoice) => new Set(lines.filter((l) => l.voice === voice).map((l) => l.text));
  return { second: of("second"), third: of("third") };
});

/** A woman's reading line → the women's voices it's said in (one, unless two women say it). */
export const womenReadingVoices: ReadonlyMap<string, ReadonlySet<WomansVoice>> = (() => {
  const out = new Map<string, Set<WomansVoice>>();
  for (const course of courses)
    for (const voice of ["second", "third"] as const)
      for (const text of courseWomenReadings[course.id][voice]) out.set(text, (out.get(text) ?? new Set()).add(voice));
  return out;
})();

/**
 * Each course's draft lessons' texts, a whole draft lesson's as well as a draft reading
 * text's: `generate:audio -- --drafts` voices them in one batch (A2 unit 11, while it's
 * drafts).
 */
export const courseDraftTexts: Record<CourseId, ReadonlySet<string>> = byCourse(
  (id) =>
    new Set(
      spokenLessons[id].filter((l) => l.draft).flatMap((l) => l.exercises.flatMap(speakableTexts)),
    ),
);

/**
 * Draft texts no played exercise says (reading texts and lessons not approved yet): the
 * TTS route plays them from the cache once a batch has voiced them, but never pays to
 * voice one live.
 */
export const draftTextSet: ReadonlySet<string> = new Set(
  [...union(courseReadings), ...union(courseDraftTexts)].filter((text) => !speakableSet.has(text)),
);

/**
 * Word-order exercises with a Slovak answer, by lesson and id ("u3-l1#build-kde-je"):
 * their tiles have clips cut from their own sentence (see `tileWords`).
 */
export const tileExercises: ReadonlyMap<string, BuildExercise> = new Map(
  allLessons.flatMap((l) =>
    l.exercises.flatMap((ex) =>
      ex.type === "build" && ex.promptLang === "en" ? [[`${l.id}#${ex.id}`, ex] as const] : [],
    ),
  ),
);

/**
 * Each course's single words it plays on their own, anywhere but a word tile (tiles have
 * their own clips): each has a clip cut from a take of words said one at a time.
 */
export const courseSingleWords: Record<CourseId, ReadonlySet<string>> = byCourse(
  (id) =>
    new Set(
      playedExercises(id)
        .flatMap((ex) => (ex.type === "build" ? speakableTexts(ex).filter((t) => !tileWords(ex).includes(t)) : speakableTexts(ex)))
        .filter(isBareWord),
    ),
);

/** Every course's single words (see `courseSingleWords`). */
export const singleWords: ReadonlySet<string> = union(courseSingleWords);

/** The sentences of every course's speaking exercises: what /api/stt accepts as the expected answer. */
export const speakTargets: ReadonlySet<string> = new Set(
  courses.flatMap((c) => playedExercises(c.id).flatMap((ex) => (ex.type === "speak" ? [ex.sk] : []))),
);
