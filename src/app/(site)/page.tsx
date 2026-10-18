import { Landing } from "@/components/landing";
import type { StoryFrame } from "@/components/landing-story";
import { allLessons, findLesson, lessonVariants, type Exercise } from "@/lib/course";
import { lessonIllustrations } from "@/lib/course/illustrations";
import { locales, type Locale, type MessageKey } from "@/lib/i18n";

// The story strip: Emma and her friends from A1's first lesson to late A2, each frame a
// lesson picture with that exercise's Slovak. The last one is shown half hidden.
const story: { key: string; caption: MessageKey }[] = [
  { key: "u1-l1#ahoj", caption: "landing.story.ahoj" },
  { key: "u3-l1#byvam-na-internate", caption: "landing.story.internat" },
  { key: "u5-l6#vsetko-najlepsie", caption: "landing.story.narodeniny" },
  { key: "u9-lekar#rychlo-sa-uzdrav", caption: "landing.story.chora" },
  { key: "a2-u1-l1#vitaj-spat", caption: "landing.story.vitajSpat" },
  { key: "a2-u3-stedry-vecer#kapor", caption: "landing.story.kapor" },
  { key: "a2-u5-l9#srdce", caption: "landing.story.srdce" },
  { key: "a2-u10-l4#neviem-ci-tu", caption: "landing.story.zostanem" },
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

  return (
    <Landing
      demo={{
        exercises: demo as Record<Locale, Exercise>,
        picture,
        level: found.course.level,
        unit: found.unit.number,
      }}
      story={frames}
      moreLessons={more}
    />
  );
}
