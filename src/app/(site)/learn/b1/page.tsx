import type { Metadata } from "next";
import { CoursePage } from "@/components/course-page";
import { courseOutlines } from "@/lib/course";

export const metadata: Metadata = { title: "B1" };

export default function B1Page() {
  return <CoursePage course="b1" outlines={courseOutlines.b1} />;
}
