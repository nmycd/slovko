import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutBanner } from "@/components/checkout-banner";
import { CourseStack } from "@/components/course-stack";
import { courseOutlines } from "@/lib/course";
import { examsFor } from "@/lib/model-test/summaries";

export const metadata: Metadata = {
  title: "Slovak B1 course",
  description: "The B1 course, covering the topics and grammar of the official B1 exam in Slovak as a foreign language.",
  alternates: { canonical: "/learn/b1" },
};

export default function B1Page() {
  return (
    <>
      {/* After buying the course: the banner reads ?checkout= from the URL, which is request-time data. */}
      <Suspense>
        <CheckoutBanner />
      </Suspense>
      {/* With the other courses kept ready, so their tabs switch at once (course-stack.tsx). */}
      <CourseStack course="b1" outlines={courseOutlines("b1")} exams={examsFor("B1")} />
    </>
  );
}
