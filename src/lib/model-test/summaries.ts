// The tests a course's path lists at its end (course-path's exam section), each as a light
// summary worked out on the server, so the path never loads a test's data. Server only.
import { sectionScore } from "./grade";
import { modelTests } from "./tests";
import type { ExamSummary } from "./types";

/** A level's tests: its mock exams in order, then the older one-page model test. */
export function examsFor(level: string): ExamSummary[] {
  return Object.values(modelTests)
    .filter((test) => test.level === level)
    .sort((a, b) => Number(!a.parts) - Number(!b.parts) || a.id.localeCompare(b.id, "en", { numeric: true }))
    .map((test) => ({
      id: test.id,
      title: test.title,
      parts: test.parts?.length ?? 0,
      minutes: test.minutes,
      points: test.sections.reduce((n, s) => n + sectionScore(s, {}).total, 0),
      draft: !!test.draft,
      experiment: !test.parts,
      levelCheck: !!test.levelCheck,
    }));
}
