import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutBanner } from "@/components/checkout-banner";
import { CoursePage } from "@/components/course-page";
import { courseOutlines } from "@/lib/course";
import { examsFor } from "@/lib/model-test/summaries";

export const metadata: Metadata = { title: "A2" };

export default function A2Page() {
  return (
    <>
      {/* After buying the course: the banner reads ?checkout= from the URL, which is request-time data. */}
      <Suspense>
        <CheckoutBanner />
      </Suspense>
      <CoursePage course="a2" outlines={courseOutlines("a2")} exams={examsFor("A2")} />
    </>
  );
}
