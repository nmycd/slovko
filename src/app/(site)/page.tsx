import type { Metadata } from "next";
import { Landing } from "@/components/landing";
import type { ExamSheet } from "@/components/landing-exam";
import type { Showcase } from "@/components/landing-languages";
import type { GrammarSample, ReadingSample, ReviewSample } from "@/components/landing-skills";
import type { StoryFrame } from "@/components/landing-story";
import {
  allLessons,
  fillSentence,
  findLesson,
  lessonVariants,
  readAnswer,
  readOptionCount,
  reviewDeck,
  speakableTexts,
  type Exercise,
  type GrammarExercise,
  type ReadExercise,
  type SpellExercise,
} from "@/lib/course";
import { lessonIllustrations } from "@/lib/course/illustrations";
import { locales, type Locale, type MessageKey } from "@/lib/i18n";
import { sectionScore } from "@/lib/model-test/grade";
import { examsFor } from "@/lib/model-test/summaries";
import { modelTests } from "@/lib/model-test/tests";
import { reviewItemId } from "@/lib/review/items";

// The title and description are the site's own (app/layout.tsx).
export const metadata: Metadata = { alternates: { canonical: "/" } };

// The story strip: Emma and her friends from A1's first lesson to the end of B1, four
// frames a course, each a lesson picture with that exercise's Slovak. The last one is
// shown half hidden.
const story: { key: string; caption: MessageKey }[] = [
  { key: "u1-l1#ahoj", caption: "landing.story.ahoj" },
  { key: "u3-l1#byvam-na-internate", caption: "landing.story.internat" },
  { key: "u5-l6#vsetko-najlepsie", caption: "landing.story.narodeniny" },
  { key: "u9-lekar#rychlo-sa-uzdrav", caption: "landing.story.chora" },
  { key: "a2-u1-l1#vitaj-spat", caption: "landing.story.vitajSpat" },
  { key: "a2-u3-stedry-vecer#kapor", caption: "landing.story.kapor" },
  { key: "a2-u5-l9#srdce", caption: "landing.story.srdce" },
  { key: "a2-u10-l4#neviem-ci-tu", caption: "landing.story.zostanem" },
  { key: "b1-u1-l17#ozveme-sa-vam", caption: "landing.story.pohovor" },
  { key: "b1-u2-l13#susedia-nas-vytopili", caption: "landing.story.vytopili" },
  { key: "b1-u8-l1#bicykel-je-prec", caption: "landing.story.bicykel" },
  { key: "b1-u10-l18#zostavam-tu-este-rok", caption: "landing.story.zostavam" },
];

/** A teaching card's picture and Slovak, with its place in the course. Fails the build if it's gone. */
function storyFrame({ key, caption }: { key: string; caption: MessageKey }): StoryFrame {
  const [lessonId, id] = key.split("#");
  const found = findLesson(lessonId);
  const ex = found?.lesson.exercises.find((x) => x.id === id);
  const picture = lessonIllustrations(lessonId)[id];
  if (!found || ex?.type !== "intro" || !picture) throw new Error(`Landing story: no picture card ${key}`);
  return { key, level: found.course.level, unit: found.unit.number, sk: ex.sk, picture, caption };
}

// The playable exercise at the top, in every native language: a real one from late A2
// (Marek opens the door to Veronika), not a first-lesson hello, so the page doesn't
// promise a walk in the park.
const demoLesson = "a2-u9-l15";
const demoId = "choice-vyzeras-krasne-mas";

// The reading in the skills band: a dialogue from A2 (the friends stuck in their tent on
// a rainy festival Sunday), shown checked with these questions missed (counting from 0),
// so the sentences that answer them are marked.
const readingLesson = "a2-u8-citanie-nedela-v-stane";
const readingMissed = [0, 2];

function readingSample(): ReadingSample {
  const found = findLesson(readingLesson);
  const variants = lessonVariants(readingLesson);
  const exercises = Object.fromEntries(
    locales.map((l) => [l, variants?.[l].exercises.find((x) => x.type === "read")]),
  ) as Record<Locale, ReadExercise | undefined>;
  const en = exercises.en;
  if (!found || !en || Object.values(exercises).some((ex) => !ex)) throw new Error(`Landing: no reading in ${readingLesson}`);
  // Right answers, but the next option along for the missed ones.
  const picked = en.questions.map((q, k) =>
    readingMissed.includes(k) ? (readAnswer(q) + 1) % readOptionCount(q) : readAnswer(q),
  );
  return {
    exercises: exercises as Record<Locale, ReadExercise>,
    picked,
    level: found.course.level,
    unit: found.unit.number,
  };
}

// The grammar card in the skills band, with its picture: the sleeping lion.
const grammarLesson = "a2-u9-l6";
const grammarId = "grammar-active-participles";

function grammarSample(): GrammarSample {
  const found = findLesson(grammarLesson);
  const variants = lessonVariants(grammarLesson);
  const exercises = Object.fromEntries(
    locales.map((l) => [l, variants?.[l].exercises.find((x) => x.id === grammarId)]),
  ) as Record<Locale, Exercise | undefined>;
  const picture = lessonIllustrations(grammarLesson)[grammarId];
  if (!found || !picture || Object.values(exercises).some((ex) => ex?.type !== "grammar")) {
    throw new Error(`Landing: no grammar card ${grammarLesson}#${grammarId}`);
  }
  return {
    exercises: exercises as Record<Locale, GrammarExercise>,
    picture,
    level: found.course.level,
    unit: found.unit.number,
  };
}

// The word review card in the skills band: a word with its picture, asked from its
// meaning, half typed with the hint on. The first word is in with one accent missing (its
// outline turns yellow), the second just begun.
const reviewWord = "vianočný stromček";

function reviewSample(): ReviewSample {
  const item = reviewDeck().find((i) => i.id === reviewItemId(reviewWord));
  const found = item && findLesson(item.lessons[0]);
  if (!item?.picture || !found) throw new Error(`Landing: no review word ${reviewWord}`);
  const [first, second = ""] = item.sk.split(" ");
  // Drop the first word's first accent: "vianočný" → "vianocný".
  const nfd = first.normalize("NFD");
  const accent = nfd.search(/\p{M}/u);
  const off = (accent < 0 ? nfd : nfd.slice(0, accent) + nfd.slice(accent + 1)).normalize("NFC");
  return {
    exercises: Object.fromEntries(
      locales.map((l) => [
        l,
        { id: "landing-review", type: "spell", sk: item.sk, en: item.meaning[l], fromMeaning: true },
      ]),
    ) as Record<Locale, SpellExercise>,
    picture: item.picture,
    typed: `${off} ${second.slice(0, 3)}`,
    level: found.course.level,
    unit: found.unit.number,
  };
}

// The languages band: in each native language, an exercise from that language's course whose
// explanation and grammar card speak to it (src/lib/course/TRANSLATING.md, "Adapt, don't
// calque"), shown answered with `wrong`, the trap its speakers fall into: English, two
// negatives that don't cancel out; Ukrainian, a date whose two words both change; Russian,
// dve with a neuter noun and a plural after it; Uzbek, s before the noun, where bilan comes
// after, and a case Uzbek lacks; Georgian, páči sa mi built like მომწონს, but páčia for more
// than one.
const showcaseKeys: Record<Locale, { key: string; wrong: number }> = {
  en: { key: "u8-l4#choice-nikto-nic-nevie", wrong: 2 },
  uk: { key: "u8-l3#fill-pohovor-je-dvadsiateho", wrong: 1 },
  ru: { key: "u4-l5#choice-dve-mesta", wrong: 1 },
  uz: { key: "u6-l3#choice-caj-s-citronom", wrong: 1 },
  ka: { key: "u5-mam-rad#fill-paci-sa-mi-tvoje", wrong: 1 },
};

/** A native language's example, from its own course. Fails the build if it's gone or lost its explanation. */
function showcase(locale: Locale): Showcase {
  const { key, wrong } = showcaseKeys[locale];
  const [lessonId, id] = key.split("#");
  const found = findLesson(lessonId);
  const ex = lessonVariants(lessonId)?.[locale].exercises.find((x) => x.id === id);
  if (!found || (ex?.type !== "choice" && ex?.type !== "fill") || !ex.why || !ex.rule || wrong === ex.answer || !ex.options[wrong]) {
    throw new Error(`Landing: no explained exercise ${key} in ${locale}`);
  }
  const solution = ex.type === "fill" ? fillSentence(ex.before, ex.options[ex.answer], ex.after) : ex.options[ex.answer];
  return {
    exercise: ex,
    wrong,
    solution,
    level: found.course.level,
    unit: found.unit.number,
    audio: [...new Set([...speakableTexts(ex), ...speakableTexts(ex.rule.card)])],
  };
}

// The band at the end: the A1 level check, free for everyone.
const levelCheckId = "a1-mock-1";

function levelCheck() {
  const check = examsFor("A1").find((e) => e.id === levelCheckId);
  if (!check?.free || check.draft) throw new Error(`Landing: ${levelCheckId} isn't free and open`);
  return check;
}

// The exam band's result sheet: A2 mock 1's parts and their points, with a sample learner's
// score in each (56 of 70: past the two-thirds line, not perfect).
const examTest = "a2-mock-1";
const examScores = [21, 19, 16];

function examSheet(): ExamSheet {
  const test = modelTests[examTest];
  if (!test?.parts || test.parts.length !== examScores.length) throw new Error(`Landing: ${examTest} has other parts now`);
  return {
    title: test.title,
    parts: test.parts.map((p, i) => ({
      title: p.title,
      titleEn: p.titleEn,
      right: examScores[i],
      total: test.sections.filter((s) => p.sections.includes(s.id)).reduce((n, s) => n + sectionScore(s, {}).total, 0),
    })),
  };
}

export default function LandingPage() {
  const found = findLesson(demoLesson);
  const variants = lessonVariants(demoLesson);
  const demo = Object.fromEntries(
    locales.map((l) => [l, variants?.[l].exercises.find((x) => x.id === demoId)]),
  ) as Record<Locale, Exercise | undefined>;
  const picture = lessonIllustrations(demoLesson)[demoId];
  if (!found || !picture || Object.values(demo).some((ex) => !ex)) {
    throw new Error(`Landing: no exercise ${demoLesson}#${demoId}`);
  }

  const frames = story.map(storyFrame);
  // Round down to tens: "…and 260 more lessons" (and one plural form in every language).
  const lessons = allLessons.filter((l) => !l.draft).length;
  const more = Math.floor((lessons - frames.length) / 10) * 10;

  const reading = readingSample();
  const grammar = grammarSample();
  // Every clip the page can play, in the order a visitor reaches them, to fetch as soon as
  // it opens, so nothing waits on a tap: the playable card's answer (and the grammar card a
  // miss opens), the reading's lines, the grammar card's examples, the story's lines.
  const first = demo.en!;
  const audio = [
    ...new Set([
      ...speakableTexts(first),
      ...(first.type === "choice" && first.rule ? speakableTexts(first.rule.card) : []),
      ...speakableTexts(reading.exercises.en),
      ...speakableTexts(grammar.exercises.en),
      ...frames.map((f) => f.sk),
    ]),
  ];

  return (
    <Landing
      demo={{
        exercises: demo as Record<Locale, Exercise>,
        picture,
        level: found.course.level,
        unit: found.unit.number,
      }}
      reading={reading}
      grammar={grammar}
      review={reviewSample()}
      showcases={Object.fromEntries(locales.map((l) => [l, showcase(l)])) as Record<Locale, Showcase>}
      exam={examSheet()}
      story={frames}
      moreLessons={more}
      levelCheck={levelCheck()}
      audio={audio}
    />
  );
}
