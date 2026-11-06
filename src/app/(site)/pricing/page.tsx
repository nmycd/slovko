import type { Metadata } from "next";
import { PricingPlans } from "@/components/pricing-plans";
import { courses, courseUnits, type CourseId } from "@/lib/course";
import { examsFor } from "@/lib/model-test/summaries";

export const metadata: Metadata = { title: "Premium", alternates: { canonical: "/pricing" } };

// Each course's lessons behind Premium (drafts left out), for its card.
const lockedLessons = Object.fromEntries(
  courses.map((c) => [
    c.id,
    courseUnits[c.id].filter((u) => u.premium).flatMap((u) => u.lessons.filter((l) => !l.draft)).length,
  ]),
) as Record<CourseId, number>;

// Each course's mock exams (the one-page experiment left out), for its card: the page counts
// the ones the viewer can open (drafts in dev mode only).
const exams = Object.fromEntries(courses.map((c) => [c.id, examsFor(c.level).filter((e) => e.parts > 0)])) as Record<
  CourseId,
  ReturnType<typeof examsFor>
>;

export default function PricingPage() {
  return <PricingPlans lockedLessons={lockedLessons} exams={exams} />;
}
