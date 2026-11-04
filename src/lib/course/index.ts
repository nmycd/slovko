// The full content of every course. Import this from server code only (pages, route
// handlers): client components get what they need as props, so the browser
// never downloads every unit. Client-safe helpers live in ./helpers, and the list of
// courses (ids, paths, Premium, launch) in ./courses.
import type { DictionaryEntry } from "../dictionary";
import { isReviewable, reviewItemId, type ReviewItem } from "../review/items";
import { locales, type Locale } from "../i18n/locales";
import * as a2 from "./a2";
import * as b1 from "./b1";
import { courseOf, courses, type Course, type CourseId } from "./courses";
import { isBareWord, speakableTexts, stripMarkup, tileWords } from "./helpers";
import { lessonIllustrations } from "./illustrations";
import { readingLines, twoVoiced } from "./cast";
import { lexicon } from "./lexicon";
import { analyze, lemmasOf, lexemesOf } from "./morphology";
import { addSpelling } from "./spelling";
import { namesIn, withTileCase } from "./tile-case";
import { localizeUnit, type Catalog } from "./translatable";
import type {
  BuildExercise,
  Exercise,
  ExerciseId,
  Lesson,
  MemoWord,
  RuleCard,
  TypedForm,
  Unit,
  UnitOutline,
} from "./types";
import { unit1 } from "./units/unit1";
import { unit2 } from "./units/unit2";
import { unit3 } from "./units/unit3";
import { unit4 } from "./units/unit4";
import { unit5 } from "./units/unit5";
import { unit6 } from "./units/unit6";
import { unit7 } from "./units/unit7";
import { unit8 } from "./units/unit8";
import { unit9 } from "./units/unit9";
import { unit10 } from "./units/unit10";
import uk1 from "./translations/uk/unit1.json";
import uk2 from "./translations/uk/unit2.json";
import uk3 from "./translations/uk/unit3.json";
import uk4 from "./translations/uk/unit4.json";
import uk5 from "./translations/uk/unit5.json";
import uk6 from "./translations/uk/unit6.json";
import uk7 from "./translations/uk/unit7.json";
import uk8 from "./translations/uk/unit8.json";
import uk9 from "./translations/uk/unit9.json";
import uk10 from "./translations/uk/unit10.json";
import ru1 from "./translations/ru/unit1.json";
import ru2 from "./translations/ru/unit2.json";
import ru3 from "./translations/ru/unit3.json";
import ru4 from "./translations/ru/unit4.json";
import ru5 from "./translations/ru/unit5.json";
import ru6 from "./translations/ru/unit6.json";
import ru7 from "./translations/ru/unit7.json";
import ru8 from "./translations/ru/unit8.json";
import ru9 from "./translations/ru/unit9.json";
import ru10 from "./translations/ru/unit10.json";
import uz1 from "./translations/uz/unit1.json";
import uz2 from "./translations/uz/unit2.json";
import uz3 from "./translations/uz/unit3.json";
import uz4 from "./translations/uz/unit4.json";
import uz5 from "./translations/uz/unit5.json";
import uz6 from "./translations/uz/unit6.json";
import uz7 from "./translations/uz/unit7.json";
import uz8 from "./translations/uz/unit8.json";
import uz9 from "./translations/uz/unit9.json";
import uz10 from "./translations/uz/unit10.json";
import ka1 from "./translations/ka/unit1.json";
import ka2 from "./translations/ka/unit2.json";
import ka3 from "./translations/ka/unit3.json";
import ka4 from "./translations/ka/unit4.json";
import ka5 from "./translations/ka/unit5.json";
import ka6 from "./translations/ka/unit6.json";
import ka7 from "./translations/ka/unit7.json";
import ka8 from "./translations/ka/unit8.json";
import ka9 from "./translations/ka/unit9.json";
import ka10 from "./translations/ka/unit10.json";

export type * from "./types";
export * from "./helpers";
export * from "./courses";

type TranslatedLocale = Exclude<Locale, "en">;
type Content = { units: Unit[]; catalogs: Record<TranslatedLocale, Catalog[]> };

// A1 follows the A1 syllabus of Krížom-krážom (Lekcia 1–10). Lesson content is
// original; the book sets the topic, vocabulary and grammar order. Its translation
// catalogs are in unit order (see ./translatable and scripts/sync-translations.ts).
const a1: Content = {
  units: [unit1, unit2, unit3, unit4, unit5, unit6, unit7, unit8, unit9, unit10],
  catalogs: {
    uk: [uk1, uk2, uk3, uk4, uk5, uk6, uk7, uk8, uk9, uk10] as Catalog[],
    ru: [ru1, ru2, ru3, ru4, ru5, ru6, ru7, ru8, ru9, ru10] as Catalog[],
    uz: [uz1, uz2, uz3, uz4, uz5, uz6, uz7, uz8, uz9, uz10] as Catalog[],
    ka: [ka1, ka2, ka3, ka4, ka5, ka6, ka7, ka8, ka9, ka10] as Catalog[],
  },
};

// A2 lives in ./a2, B1 in ./b1 (see AUTHORING.md, "More than one course").
const content: Record<CourseId, Content> = { a1, a2, b1 };

/** A value for each course. */
function byCourse<T>(make: (id: CourseId) => T): Record<CourseId, T> {
  return Object.fromEntries(courses.map((c) => [c.id, make(c.id)])) as Record<CourseId, T>;
}

/** Each course's units as written (no spelling cards): for ids and order. */
export const courseUnits: Record<CourseId, Unit[]> = byCourse((id) => content[id].units);

/** A course's lessons as written, in order. `findLesson` gives a lesson as played. */
export function courseLessons(id: CourseId): Lesson[] {
  return courseUnits[id].flatMap((u) => u.lessons);
}

/** Every course's lessons as written, course after course. */
export const allLessons: Lesson[] = courses.flatMap((c) => courseLessons(c.id));

/** Each fill's `TypedForm` (or none), by "lessonId#exerciseId": the options are Slovak, the same in every language. */
const typedForms = new Map<string, TypedForm | null>();

/**
 * How likely a met form is typed in each lesson (`TypedForm.chance`): 0.4 in A1's first
 * lesson, rising evenly lesson by lesson to 1 in A2's last; 1 in any later course.
 */
const typingChance: (lessonId: string) => number = (() => {
  const order = [...courseLessons("a1"), ...courseLessons("a2")].map((l) => l.id);
  const at = new Map(order.map((id, i) => [id, i]));
  return (lessonId) => {
    const i = at.get(lessonId);
    return i === undefined ? 1 : Math.round((0.4 + (0.6 * i) / Math.max(order.length - 1, 1)) * 1000) / 1000;
  };
})();

/**
 * Each course as played: translations and explanations in the learner's native
 * language, spelling cards (./spelling) in the lessons, and word-order tiles marked
 * for lowercase display (./tile-case). A course may point into an earlier one (an A2
 * explanation's grammar card, or a spelling card's meaning, may be in A1), so each
 * language's courses are built in order, every one seeing the lessons before it.
 */
export const localizedCourses: Record<CourseId, Record<Locale, Unit[]>> = (() => {
  const out = byCourse(() => ({}) as Record<Locale, Unit[]>);
  for (const locale of locales) {
    // Writing lessons' word pools run on one timeline through the courses (A2 after A1).
    const pools = wordPools();
    // The lessons so far, as written in this language, and where each is.
    const lessons = new Map<string, Lesson>();
    const places = new Map<string, { course: Course; unit: number; lesson: number; title: string }>();
    for (const course of courses) {
      const { units: written, catalogs } = content[course.id];
      const units = locale === "en" ? written : written.map((unit, i) => localizeUnit(unit, catalogs[locale][i]));
      for (const unit of units) {
        unit.lessons.forEach((l, i) => {
          lessons.set(l.id, l);
          places.set(l.id, { course, unit: unit.number, lesson: i + 1, title: l.title });
        });
      }
      // Spelling cards' glosses and explanations' grammar cards point at exercises by "lessonId#exerciseId".
      const meaning = (gloss: string) => {
        const [lessonId, id] = gloss.split("#");
        const ex = lessons.get(lessonId)?.exercises.find((x) => x.id === id);
        return ex?.type === "intro" ? ex.en : undefined;
      };
      const names = namesIn([...lessons.values()]);
      // An explanation's grammar card, with the unit and lesson it's in (and its course, if another).
      const withRule = (ex: Exercise): Exercise => {
        if ((ex.type !== "choice" && ex.type !== "fill") || !ex.ref) return ex;
        const [lessonId, id] = ex.ref.split("#");
        const exercises = lessons.get(lessonId)?.exercises ?? [];
        const index = exercises.findIndex((x) => x.id === id);
        const card = exercises[index];
        const place = places.get(lessonId);
        if (card?.type !== "grammar" || !place) return ex;
        const rule: RuleCard = {
          card,
          ...(place.course !== course && { level: place.course.level }),
          unit: place.unit,
          lesson: place.lesson,
          title: place.title,
          index,
          count: exercises.length,
        };
        return { ...ex, rule };
      };
      // A fill whose options are forms of one word: that word, so it can be played typed.
      const withForm = (ex: Exercise, lessonId: string, unit: number, lesson: number): Exercise => {
        if (ex.type !== "fill") return ex;
        const place = ex.ref ? places.get(ex.ref.split("#")[0]) : undefined;
        const recycled =
          !!place &&
          (place.course !== course || place.unit < unit || (place.unit === unit && place.lesson < lesson));
        const form = typedForm(`${lessonId}#${ex.id}`, ex.options, ex.answer, ex.before, recycled);
        return form ? { ...ex, form } : ex;
      };
      // A dialogue whose speakers speak in two voices or more is heard before it's read, in
      // every course (the owner, 2026-11-03; two men share a voice, ./cast), unless it's an
      // exchange of written messages.
      const withHearing = (ex: Exercise): Exercise =>
        ex.type === "read" && !ex.written && twoVoiced(ex) ? { ...ex, heard: true } : ex;
      const played = (unit: number) => (lesson: Lesson, i: number): Lesson => {
        const withSpelling = addSpelling(lesson, meaning);
        const exercises = withSpelling.exercises.map((ex) =>
          withHearing(withForm(withGender(withRule(withTileCase(ex, names))), lesson.id, unit, i + 1)),
        );
        // A reading lesson whose dialogue is heard first is a listening lesson (the owner, 2026-11-03).
        const heard = lesson.kind === "reading" && exercises.some((ex) => ex.type === "read" && ex.heard);
        return { ...withSpelling, ...(heard && { kind: "listening" as const }), exercises };
      };
      out[course.id][locale] = pools(units.map((unit) => ({ ...unit, lessons: unit.lessons.map(played(unit.number)) })));
    }
  }
  return out;
})();

/**
 * A fill's options as forms of one word, the word table's: that word as a dictionary gives
 * it, a name with its capital, a surname declined like an adjective (pani Kollárová) in its
 * own gender. None when an option is two words, or no word has every option for a form.
 */
function typedForm(key: string, options: string[], answer: number, before: string, recycled: boolean): TypedForm | undefined {
  if (!typedForms.has(key)) {
    const words = options.map((o) => o.trim());
    const right = words[answer];
    const lemma =
      words.some((w) => /\s/.test(w)) || new Set(words.map((w) => w.toLowerCase())).size < words.length
        ? undefined
        : lemmasOf(right).find((l) => words.every((w) => lemmasOf(w).includes(l)));
    let form: TypedForm | null = null;
    if (lemma) {
      const reading = analyze(right).find((r) => r.lemma === lemma);
      const capital = (s: string) => s.charAt(0).toLocaleUpperCase("sk") + s.slice(1);
      let base = lemma;
      const ofName = reading?.via === "poss" && lexemesOf(reading.base ?? "").some((l) => l.pos === "name");
      if (reading?.pos === "name" || ofName) base = capital(lemma);
      else if (reading?.pos === "adjective" && before.trim() && right[0] !== right[0].toLocaleLowerCase("sk")) {
        const gender = reading.slot.split(".")[0];
        const nominative = lexemesOf(lemma)
          .flatMap((l) => [...l.forms])
          .find(([, slots]) => slots.includes(`${gender}.N.sg`))?.[0];
        base = capital(nominative ?? lemma);
      }
      const [a, b] = [[...right.normalize("NFC").toLocaleLowerCase("sk")], [...base.normalize("NFC").toLocaleLowerCase("sk")]];
      let stem = 0;
      while (stem < a.length && a[stem] === b[stem]) stem++;
      form = { base, stem, recycled, chance: typingChance(key.split("#")[0]) };
    }
    typedForms.set(key, form);
  }
  return typedForms.get(key) ?? undefined;
}

/** An intro card for a single noun shows its gender (or plural only), from its tags in the lexicon. */
function withGender(ex: Exercise): Exercise {
  if (ex.type !== "intro" || !isReviewable(ex.sk)) return ex;
  const tags = lexicon[reviewItemId(ex.sk)];
  const gender = tags?.pos === "noun" ? (tags.plural ? "plural" : tags.gender) : undefined;
  return gender ? { ...ex, gender } : ex;
}

/**
 * Gives each writing lesson its `wordPool`: the words taught on intro cards before it
 * (those word review takes too: up to three words, no lists), once each, on one timeline
 * through the courses: called for each course in order, so A2's pools reach back into A1.
 * Words taught since the previous writing lesson are the lesson's own; older ones carry a
 * `weight`, fading strictly backward: a word taught in the d-th lesson before that
 * boundary weighs 1/d (½ two lessons back, 1/24 at 24). The lesson player deals about
 * 30 % of its memorize rounds' words from the older ones, by weight (lib/memorize-deal),
 * and leaves out the rounds the pool can't fill.
 */
function wordPools(): (units: Unit[]) => Unit[] {
  // Each word, by its lowercase Slovak, with the (non-writing) lesson that last taught it.
  const taught = new Map<string, { word: MemoWord; at: number }>();
  let lessons = 0;
  let boundary = 0;
  return (units) =>
    units.map((unit) => ({
      ...unit,
      lessons: unit.lessons.map((lesson) => {
        // Drafts teach no one yet: their words stay out of the pools.
        if (lesson.draft) return lesson;
        if (lesson.kind !== "writing") {
          lessons++;
          for (const ex of lesson.exercises) {
            if (ex.type !== "intro" || !isReviewable(ex.sk)) continue;
            const sk = stripMarkup(ex.sk);
            taught.delete(sk.toLowerCase()); // taught again: it counts from here
            taught.set(sk.toLowerCase(), { word: { sk, en: stripMarkup(ex.en) }, at: lessons });
          }
          return lesson;
        }
        const wordPool = [...taught.values()].map(({ word, at }) =>
          at > boundary ? word : { ...word, weight: Number((1 / (1 + boundary - at)).toPrecision(3)) },
        );
        boundary = lessons;
        return { ...lesson, wordPool };
      }),
    }));
}

export function findLesson(
  lessonId: string,
  locale: Locale = "en",
): { course: Course; unit: Unit; lesson: Lesson } | null {
  const course = courseOf(lessonId);
  for (const unit of localizedCourses[course.id][locale]) {
    const lesson = unit.lessons.find((l) => l.id === lessonId);
    if (lesson) return { course, unit, lesson };
  }
  return null;
}

/** A lesson in every native language, for the lesson page. */
export function lessonVariants(lessonId: string): Record<Locale, Lesson> | null {
  const variants = locales.map((locale) => [locale, findLesson(lessonId, locale)?.lesson] as const);
  if (variants.some(([, lesson]) => !lesson)) return null;
  return Object.fromEntries(variants) as Record<Locale, Lesson>;
}

/** The lesson after `lessonId` in its course, if any (drafts skipped). */
export function nextLessonId(lessonId: string): string | null {
  const lessons = courseLessons(courseOf(lessonId).id);
  const i = lessons.findIndex((l) => l.id === lessonId);
  return i < 0 ? null : (lessons.slice(i + 1).find((l) => !l.draft)?.id ?? null);
}

/**
 * The dictionary on /learn, course after course: every word and phrase the courses
 * teach (intro cards, grammar-card examples and matching pairs; each once, where it
 * first appears), and every grammar card. A word opens the card that teaches it: its
 * intro or grammar card, or for a matching pair the last of those before the pair.
 * Every entry says its course; the search box shows the courses the learner can see.
 */
export const dictionary: DictionaryEntry[] = (() => {
  const seen = new Set<string>();
  const entries: DictionaryEntry[] = [];
  for (const course of courses) {
    const played = localizedCourses[course.id];
    played.en.forEach((unit, u) =>
      unit.lessons.forEach((lesson, l) => {
        // A draft's words aren't anyone's yet (a reading draft has no cards; a lesson does).
        if (lesson.draft) return;
        const place = { course: course.id, lessonId: lesson.id, unit: unit.number, lesson: l + 1 };
        // A text of exercise `i` in each native language (English where one is missing).
        const inEach = (i: number, pick: (ex: Exercise) => string | undefined) =>
          Object.fromEntries(
            locales.map((locale) => [
              locale,
              pick(played[locale][u].lessons[l].exercises[i]) ?? pick(lesson.exercises[i]) ?? "",
            ]),
          ) as Record<Locale, string>;
        const word = (from: "word" | "phrase", sk: string, meaning: Record<Locale, string>, card: ExerciseId) => {
          const text = stripMarkup(sk);
          const key = text.toLowerCase().replace(/[.!?…]+$/, "");
          if (seen.has(key)) return;
          seen.add(key);
          entries.push({ kind: from, sk: text, meaning, ...place, card });
        };

        let teaching: ExerciseId | undefined; // the last intro or grammar card so far
        lesson.exercises.forEach((ex, i) => {
          if (ex.type === "intro") {
            teaching = ex.id;
            word("word", ex.sk, inEach(i, (x) => (x.type === "intro" ? x.en : undefined)), ex.id);
          } else if (ex.type === "grammar") {
            teaching = ex.id;
            // Found by its title, or by a little word in its table (the tables mix Slovak
            // with translations, too noisy to search in full); its examples lead here too.
            const table = [...(ex.table?.head ?? []), ...(ex.table?.rows.flat() ?? [])];
            entries.push({
              kind: "grammar",
              sk: "",
              table: stripMarkup(table.join(" ")),
              meaning: inEach(i, (x) => (x.type === "grammar" ? x.title : undefined)),
              ...place,
              card: ex.id,
            });
            ex.examples?.forEach((e, k) =>
              word("phrase", e.sk, inEach(i, (x) => (x.type === "grammar" ? x.examples?.[k]?.en : undefined)), ex.id),
            );
          } else if (ex.type === "match" && teaching) {
            const card = teaching;
            ex.pairs.forEach((p, k) =>
              word("phrase", p.sk, inEach(i, (x) => (x.type === "match" ? x.pairs[k]?.en : undefined)), card),
            );
          }
        });
      }),
    );
  }
  return entries;
})();

/**
 * The spaced-repetition deck, one for every course: every word or short set phrase
 * taught on an intro card (no sentences or lists), once each, with every lesson that
 * teaches it in any course (see ../review). A word taught in A1 and again in A2 is one
 * item. Word review shows the items of the courses the learner can see.
 */
export const reviewDeck: ReviewItem[] = (() => {
  const items = new Map<string, ReviewItem>();
  for (const course of courses) {
    const played = localizedCourses[course.id];
    played.en.forEach((unit, u) =>
      unit.lessons.forEach((lesson, l) => {
        const pictures = lessonIllustrations(lesson.id);
        lesson.exercises.forEach((ex, i) => {
          if (ex.type !== "intro" || !isReviewable(ex.sk)) return;
          const id = reviewItemId(ex.sk);
          const picture = pictures[ex.id];
          const item = items.get(id);
          if (item) {
            if (!item.lessons.includes(lesson.id)) item.lessons.push(lesson.id);
            item.picture ??= picture;
            return;
          }
          const meaning = Object.fromEntries(
            locales.map((locale) => {
              const same = played[locale][u].lessons[l].exercises[i];
              return [locale, same.type === "intro" ? same.en : ex.en];
            }),
          ) as Record<Locale, string>;
          const tags = lexicon[id];
          items.set(id, {
            id,
            sk: stripMarkup(ex.sk),
            meaning,
            lessons: [lesson.id],
            ...(picture && { picture }),
            ...(tags && { tags }),
          });
        });
      }),
    );
  }
  return [...items.values()];
})();

/** Each course's units with lesson titles only, for its learning path, in every native language. */
export const courseOutlines: Record<CourseId, Record<Locale, UnitOutline[]>> = byCourse(
  (id) =>
    Object.fromEntries(
      locales.map((locale) => [
        locale,
        localizedCourses[id][locale].map(({ lessons, ...unit }) => ({
          ...unit,
          lessons: lessons.map(({ id, title, titleEn, kind, draft }) => ({ id, title, titleEn, kind, ...(draft && { draft }) })),
        })),
      ]),
    ) as Record<Locale, UnitOutline[]>,
);

/** A course's exercises as played, in English: drafts left out, so they aren't voiced. */
const playedExercises = (id: CourseId) =>
  localizedCourses[id].en
    .flatMap((u) => u.lessons)
    .filter((l) => !l.draft)
    .flatMap((l) => l.exercises);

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
  (id) =>
    new Set(
      localizedCourses[id].en
        .flatMap((u) => u.lessons)
        .filter((l) => l.kind === "reading" || l.kind === "listening")
        .flatMap((l) => l.exercises.flatMap(speakableTexts)),
    ),
);

/** One of the women's voices of reading dialogues (./cast). */
export type WomansVoice = "second" | "third";

/**
 * Each course's reading lines women say, drafts too, by the voice they're said in (./cast):
 * voiced by `generate:audio -- --readings --voice second|third`, served by the TTS route.
 */
export const courseWomenReadings: Record<CourseId, Record<WomansVoice, ReadonlySet<string>>> = byCourse((id) => {
  const lines = localizedCourses[id].en
    .flatMap((u) => u.lessons)
    .filter((l) => l.kind === "reading" || l.kind === "listening")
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
      localizedCourses[id].en
        .flatMap((u) => u.lessons)
        .filter((l) => l.draft)
        .flatMap((l) => l.exercises.flatMap(speakableTexts)),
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
