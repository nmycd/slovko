"use client";

import { useApp } from "@/components/app-provider";
import { CourseComingSoon } from "@/components/course-coming-soon";
import { CoursePath } from "@/components/course-path";
import { courseById, courseOpen, type CourseId } from "@/lib/course/courses";
import type { UnitOutline } from "@/lib/course/types";
import type { Locale } from "@/lib/i18n";
import type { ExamSummary } from "@/lib/model-test/types";

/**
 * A course tab after A1: its learning path, or while the course isn't launched, its
 * "coming soon" page, which only its early access sees past (see `Course.earlyAccess`).
 */
export function CoursePage({
  course,
  outlines,
  exams,
  preview,
}: {
  course: CourseId;
  outlines: Record<Locale, UnitOutline[]>;
  exams?: ExamSummary[];
  /** Drawn beside the course open, for a sideways swipe (course-swipe.tsx). */
  preview?: boolean;
}) {
  const { dev, staff } = useApp();
  const info = courseById(course);
  if (courseOpen(info, { dev, staff }))
    return <CoursePath course={course} outlines={outlines} exams={exams} preview={preview} />;
  return info.soon ? <CourseComingSoon title={info.soon.title} body={info.soon.body} /> : null;
}
