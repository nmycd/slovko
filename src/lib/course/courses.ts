// The courses, in order: A1, A2, then B1. Client-safe: ids, paths and switches, no content
// (that is ./index, on the server). A unit's or lesson's course shows in its id: A1's
// ids are bare (u3, u3-l1), every later course's start with its own (a2-u3, b1-u3-l1),
// so ids are unique across courses and progress, translations, pictures and audio can
// all be keyed by them.
import type { MessageKey } from "@/lib/i18n";

export type CourseId = "a1" | "a2" | "b1";

export type Course = {
  id: CourseId;
  /** The CEFR level, as the course tabs and the lesson header show it. */
  level: string;
  /** The course's learning path. */
  path: string;
  /** What its unit and lesson ids start with: "" for A1, "a2-" for A2, "b1-" for B1. */
  prefix: string;
  /** Units 1 to `freeUnits` are free; the rest need Premium. */
  freeUnits: number;
  /**
   * The path's word review stop shows from this unit on (before the current lesson,
   * while words are waiting: course-path). The review card on /learn opens once the
   * lessons before it are done in some course (its first lesson, for a course whose
   * stop starts with unit 1): A1's unit 1 words are all minutes old, with nothing to
   * forget yet, but a learner reaching A2 has A1's to review.
   */
  reviewFromUnit: number;
  /**
   * Open to everyone. Until then only `earlyAccess` sees its path and plays its
   * lessons. Launching a course is setting this to true.
   */
  launched: boolean;
  /**
   * Who sees the course before it's launched (see `courseOpen`):
   * - "dev" (the default): dev-mode accounts, which during the tester phase
   *   (`everyoneTests`, lib/env) are every signed-in tester. Everyone else sees its
   *   tab say "coming soon".
   * - "staff": the real developers only (`app_metadata.dev`), not testers. Everyone
   *   else sees its tab say "coming soon", and none of its words in the dictionary,
   *   review or practice.
   * Letting testers in before launch is one line: `earlyAccess: "dev"`.
   */
  earlyAccess?: "dev" | "staff";
  /** The "coming soon" page shown while it isn't launched. */
  soon?: { title: MessageKey; body: MessageKey };
};

export const courses: Course[] = [
  { id: "a1", level: "A1", path: "/learn", prefix: "", freeUnits: 2, reviewFromUnit: 2, launched: true },
  {
    id: "a2",
    level: "A2",
    path: "/learn/a2",
    prefix: "a2-",
    freeUnits: 1,
    reviewFromUnit: 1,
    launched: true,
    soon: { title: "courses.a2.title", body: "courses.a2.body" },
  },
  {
    id: "b1",
    level: "B1",
    path: "/learn/b1",
    prefix: "b1-",
    freeUnits: 1,
    reviewFromUnit: 1,
    launched: true,
    soon: { title: "courses.b1.title", body: "courses.b1.body" },
  },
];

export const courseIds = courses.map((c) => c.id);

export function isCourseId(value: string): value is CourseId {
  return (courseIds as string[]).includes(value);
}

export function courseById(id: CourseId): Course {
  return courses.find((c) => c.id === id)!;
}

/** The course a unit or lesson id belongs to. */
export function courseOf(id: string): Course {
  return courses.find((c) => c.prefix && id.startsWith(c.prefix)) ?? courses[0];
}

/** The first A1 unit whose lessons ask the learner to type (./typing has the whole rule). */
export const FIRST_TYPED_UNIT = 3;

/**
 * Whether a lesson is one that may ask for typing, by its id alone: every lesson but
 * those of A1's units before `FIRST_TYPED_UNIT`, whose ids start with their unit ("u2-l3";
 * A1's ids are bare). What ./typing's `typingStarted` works out from the course itself,
 * for the browser, which has no course: `validate:course` checks the two agree.
 */
export function typingStartedById(lessonId: string): boolean {
  const unit = /^u(\d+)-/.exec(lessonId);
  return !unit || Number(unit[1]) >= FIRST_TYPED_UNIT;
}

/**
 * Whether a lesson plays without an account: every lesson of A1's unit 1, in any order (the
 * owner, 2026-12-02). In browsers only: the app asks to sign in for everything (`guestsPlay`
 * in lib/platform). By the id alone, since the proxy has no course: A1's ids are bare and
 * start with their unit ("u1-l3"; A2's "a2-u1-l3"). Unit 2 is free too, but needs an account.
 * `validate:course` checks the ids agree with the units.
 */
export function openToGuests(lessonId: string): boolean {
  return lessonId.startsWith("u1-");
}

/** Who's looking, as far as courses go (the flags of the same names in app-provider). */
export type Viewer = {
  /** Dev mode: the real developers, and every signed-in tester during the tester phase. */
  dev: boolean;
  /** The real developers only (`app_metadata.dev`), never testers. */
  staff: boolean;
};

/**
 * Whether a viewer sees a course's path and plays its lessons (and finds its words in the
 * dictionary, review and practice): once it's launched, or before if `earlyAccess` lets them.
 */
export function courseOpen(course: Course, viewer: Viewer): boolean {
  return course.launched || (course.earlyAccess === "staff" ? viewer.staff : viewer.dev);
}
