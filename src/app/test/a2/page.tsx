import type { Metadata } from "next";
import { ModelTestPage } from "@/components/model-test/model-test";
import { a2Test } from "@/lib/model-test/a2";
import { testCourseData } from "@/lib/model-test/resolve";

// The A2 model test: an experiment, for dev-mode accounts only (DEBT.md, "Model test").
export const metadata: Metadata = { title: "A2 model test", robots: { index: false } };

export default function A2TestPage() {
  return <ModelTestPage test={a2Test} course={testCourseData(a2Test)} />;
}
