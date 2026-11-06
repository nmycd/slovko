"use client";

import { usePathname } from "next/navigation";
import { Activity, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import { CoursePage } from "@/components/course-page";
import { keptPathScroll } from "@/components/course-path";
import { courseById, courseOpen, courses, type CourseId } from "@/lib/course/courses";
import type { UnitOutline } from "@/lib/course/types";
import type { Locale } from "@/lib/i18n";
import type { ExamSummary } from "@/lib/model-test/types";
import { createStore } from "@/lib/store";

type PathData = { outlines: Record<Locale, UnitOutline[]>; exams: ExamSummary[] };

// What each course's path is drawn from: the page's own, and the others' fetched once a tab
// from api/course-path (prerendered with the site).
type Paths = Partial<Record<CourseId, PathData>>;
const paths = createStore<Paths>({});
const none: Paths = {};
const loading = new Set<CourseId>();
function loadPath(id: CourseId) {
  if (paths.get()[id] || loading.has(id)) return;
  loading.add(id);
  fetch(`/api/course-path/${id}`)
    .then((res) => (res.ok ? (res.json() as Promise<PathData>) : null))
    .then((data) => data && paths.set((have) => ({ ...have, [id]: data })))
    .catch(() => {})
    .finally(() => loading.delete(id));
}

// The stack on the page now, which a course tab asks to switch (course-tabs.tsx).
let switcher: ((href: string) => boolean) | null = null;

/**
 * For a course tab: shows its course at once if the page keeps it ready (CourseStack), and
 * says so; false, and the tab's link opens the page as before.
 */
export function switchCourse(href: string): boolean {
  return switcher?.(href) ?? false;
}

/**
 * A course tab's page, with the other courses' paths kept ready beside it. A tap on another
 * course's tab then shows that course straight away: no request to the server, nothing drawn
 * afresh, the header and the tabs untouched. Switching changes the address (history.pushState,
 * which Next's router follows: Back goes to the course before) and opens the course where it
 * was left (useKeptScroll's place). The other courses' paths are fetched once this one is in,
 * and drawn out of sight at React's lowest priority (Activity, hidden); a course drawn once
 * keeps its state, as a tab does. Courses this viewer can't open aren't kept.
 */
export function CourseStack({ course, outlines, exams }: { course: CourseId; outlines: Record<Locale, UnitOutline[]>; exams: ExamSummary[] }) {
  const pathname = usePathname();
  const { ready, dev, staff } = useApp();
  const have = useSyncExternalStore(paths.subscribe, paths.get, () => none);
  const open = courses.filter((c) => courseOpen(c, { dev, staff }));
  const active = open.find((c) => c.path === pathname)?.id ?? course;
  const own: PathData = { outlines, exams };
  const dataOf = (id: CourseId) => (id === course ? own : have[id]);

  // This page's course, for when another page's stack wants it later in the tab.
  useEffect(() => {
    if (!paths.get()[course]) paths.set((now) => ({ ...now, [course]: { outlines, exams } }));
  }, [course, outlines, exams]);

  // The other courses, once this one is in.
  const ids = open.map((c) => c.id).join();
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => ids.split(",").forEach((id) => id !== course && loadPath(id as CourseId)), 800);
    return () => clearTimeout(timer);
  }, [ready, ids, course]);

  // A course tab: switch here if that course is ready.
  useEffect(() => {
    const own = (href: string) => {
      const to = open.find((c) => c.path === href);
      if (!to || !open.some((c) => c.path === window.location.pathname)) return false;
      if (to.path === window.location.pathname) return true;
      if (to.id !== course && !paths.get()[to.id]) return false;
      window.history.pushState(null, "", to.path);
      return true;
    };
    switcher = own;
    return () => {
      if (switcher === own) switcher = null;
    };
  });

  // Switched: the course opens where it was left, under its own title.
  const shown = useRef(active);
  useLayoutEffect(() => {
    if (shown.current === active) return;
    shown.current = active;
    const info = courseById(active);
    window.scrollTo({ top: keptPathScroll(info), behavior: "instant" });
    document.title = `Slovak ${info.level} course · Slovko`;
  }, [active]);

  const kept = open.filter((c) => c.id === course || c.id === active || dataOf(c.id));
  if (!kept.some((c) => c.id === course)) kept.unshift(courseById(course));
  return kept.map((c) => {
    const data = dataOf(c.id);
    if (!data) return null;
    return (
      <Activity key={c.id} mode={c.id === active ? "visible" : "hidden"}>
        <CoursePage course={c.id} outlines={data.outlines} exams={data.exams} />
      </Activity>
    );
  });
}
