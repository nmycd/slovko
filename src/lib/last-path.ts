"use client";

import { useSyncExternalStore } from "react";
import { courses } from "@/lib/course/courses";
import { createStore } from "@/lib/store";

// The course path the learner was last on (A2's, say): where the app's Learn tab and the
// way back from word review and extra practice lead, so they reopen the course left, at
// the place it was left (useKeptScroll in course-path). Kept in the tab, as that place is.
const KEY = "slovko:last-path";
const isPath = (path: string | null): path is string => courses.some((c) => c.path === path);

const lastPath = createStore(
  "/learn",
  () => {
    try {
      const saved = sessionStorage.getItem(KEY);
      return isPath(saved) ? saved : "/learn";
    } catch {
      return "/learn";
    }
  },
  (path) => {
    try {
      sessionStorage.setItem(KEY, path);
    } catch {}
  },
);

/** Notes a page the learner is on, if it's a course's path. */
export function rememberCoursePath(pathname: string) {
  if (isPath(pathname) && pathname !== lastPath.get()) lastPath.set(pathname);
}

/** The course path the learner was last on; A1's before any (and while server-rendering). */
export function useCoursePath(): string {
  return useSyncExternalStore(lastPath.subscribe, lastPath.get, () => "/learn");
}
