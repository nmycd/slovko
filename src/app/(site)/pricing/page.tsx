import type { Metadata } from "next";
import { PricingPlans } from "@/components/pricing-plans";
import { courses, courseUnits, type CourseId } from "@/lib/course";

export const metadata: Metadata = { title: "Premium" };

// Each course's lessons behind Premium (drafts left out), for its card.
const lockedLessons = Object.fromEntries(
  courses.map((c) => [
    c.id,
    courseUnits[c.id].filter((u) => u.premium).flatMap((u) => u.lessons.filter((l) => !l.draft)).length,
  ]),
) as Record<CourseId, number>;

export default function PricingPage() {
  return <PricingPlans lockedLessons={lockedLessons} />;
}
