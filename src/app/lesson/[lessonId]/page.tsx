import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LessonPlayer, type LessonBefore } from "@/components/lesson/lesson-player";
import {
  allLessons,
  courseLessons,
  courseOutlines,
  findLesson,
  isRequiredLesson,
  lessonVariants,
  nextLessonId,
  openToGuests,
  type CourseId,
} from "@/lib/course";
import { earlierCandidates } from "@/lib/course/candidates";
import { lessonIllustrations } from "@/lib/course/illustrations";
import { locales, type Locale } from "@/lib/i18n/locales";
import { textPointers } from "@/lib/model-test/resolve";

// Every course's lessons, those of a course not launched yet too: the player keeps
// those to dev-mode accounts.
export function generateStaticParams() {
  return allLessons.map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/lesson/[lessonId]">): Promise<Metadata> {
  const found = findLesson((await params).lessonId);
  return {
    title: found ? `${found.lesson.title} (${found.lesson.titleEn})` : "Lesson",
  };
}

export default function LessonPage({
  params,
}: PageProps<"/lesson/[lessonId]">) {
  // Reading params inside Suspense keeps client navigation to a lesson instant.
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Lesson params={params} />
    </Suspense>
  );
}

async function Lesson({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const found = findLesson(lessonId);
  const variants = lessonVariants(lessonId);
  if (!found || !variants) notFound();
  // A reading lesson's words and the cards they point at, for its hint (the text is the same in every language).
  const reads = found.lesson.exercises.flatMap((ex) => (ex.type === "read" ? [ex] : []));
  const pointers = reads.length
    ? textPointers(reads.flatMap((r) => [r.title ?? "", ...r.text]).filter(Boolean), {
        names: reads.flatMap((r) => (r.speakers ?? []).flatMap((n) => (n ? [n.toLocaleLowerCase("sk")] : []))),
      })
    : undefined;
  // Only this lesson is sent to the browser, in each native language, with the dozen or
  // so exercises of earlier lessons it may bring back.
  return (
    <LessonPlayer
      course={found.course.id}
      lessons={variants}
      premiumUnit={found.unit.premium}
      nextId={nextLessonId(lessonId)}
      pictures={lessonIllustrations(lessonId)}
      // The device picks among them as the lesson starts (course/earlier).
      earlier={earlierCandidates(lessonId)}
      place={{
        unit: found.unit.number,
        lesson: found.unit.lessons.findIndex((l) => l.id === lessonId) + 1,
      }}
      // The course's progress leaves out the optional writing lessons (and drafts).
      courseLessonIds={courseLessons(found.course.id).filter(isRequiredLesson).map((l) => l.id)}
      pointers={pointers}
      before={openToGuests(lessonId) ? lessonsBefore(found.course.id, found.unit.id, lessonId) : undefined}
    />
  );
}

/** The lessons of a unit before `lessonId` that the unit's progress counts (not the optional ones), for a guest's end screen. */
function lessonsBefore(course: CourseId, unitId: string, lessonId: string): LessonBefore[] {
  const outlines = courseOutlines(course);
  const unitIn = (locale: Locale) => outlines[locale].find((u) => u.id === unitId)!;
  const { number, lessons } = unitIn("en");
  const at = lessons.findIndex((l) => l.id === lessonId);
  return lessons.slice(0, at).flatMap((l, i) =>
    isRequiredLesson(l)
      ? [
          {
            id: l.id,
            place: { unit: number, lesson: i + 1 },
            title: l.title,
            subtitle: Object.fromEntries(locales.map((locale) => [locale, unitIn(locale).lessons[i].titleEn])) as Record<Locale, string>,
          },
        ]
      : [],
  );
}
