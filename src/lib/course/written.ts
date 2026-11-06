// Each course's units as written, in Slovak and English: without the other languages'
// catalogs, the spelling cards and the rest that ./index adds to a course as it's played.
// Light to load: /api/tts reads the course through this and ./audio alone.
import { units as a2 } from "./a2";
import { units as b1 } from "./b1";
import { courses, type CourseId } from "./courses";
import type { Lesson, Unit } from "./types";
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

/** A value for each course. */
export function byCourse<T>(make: (id: CourseId) => T): Record<CourseId, T> {
  return Object.fromEntries(courses.map((c) => [c.id, make(c.id)])) as Record<CourseId, T>;
}

// A1 follows the A1 syllabus of Krížom-krážom (Lekcia 1–10). Lesson content is
// original; the book sets the topic, vocabulary and grammar order. A2 lives in ./a2,
// B1 in ./b1 (see AUTHORING.md, "More than one course").
const units: Record<CourseId, Unit[]> = {
  a1: [unit1, unit2, unit3, unit4, unit5, unit6, unit7, unit8, unit9, unit10],
  a2,
  b1,
};

/** Each course's units as written (no spelling cards): for ids and order. */
export const courseUnits: Record<CourseId, Unit[]> = byCourse((id) => units[id]);

/** A course's lessons as written, in order. `findLesson` gives a lesson as played. */
export function courseLessons(id: CourseId): Lesson[] {
  return courseUnits[id].flatMap((u) => u.lessons);
}

/** Every course's lessons as written, course after course. */
export const allLessons: Lesson[] = courses.flatMap((c) => courseLessons(c.id));
