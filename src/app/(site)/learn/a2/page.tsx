import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutBanner } from "@/components/checkout-banner";
import { CourseStack } from "@/components/course-stack";
import { courseOutlines } from "@/lib/course";
import { examsFor } from "@/lib/model-test/summaries";

export const metadata: Metadata = {
  title: "Slovak A2 course",
  description: "The A2 course, covering the topics and grammar of the official A2 exam in Slovak as a foreign language.",
  alternates: { canonical: "/learn/a2" },
};

export default function A2Page() {
  return (
    <>
      {/* After buying the course: the banner reads ?checkout= from the URL, which is request-time data. */}
      <Suspense>
        <CheckoutBanner />
      </Suspense>
      {/* With the other courses kept ready, so their tabs switch at once (course-stack.tsx). */}
      <CourseStack course="a2" outlines={courseOutlines("a2")} exams={examsFor("A2")} />
    </>
  );
}
