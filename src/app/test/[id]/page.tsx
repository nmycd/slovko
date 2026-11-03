import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ModelTestPage } from "@/components/model-test/model-test";
import { testPageData } from "@/lib/model-test/resolve";
import { modelTests } from "@/lib/model-test/tests";

// Model tests (DEBT.md, "Model test"): /test/a2, the one-page practice test, and the mock
// exams in parts (/test/a2-mock-1). The page keeps drafts to dev-mode accounts and a
// course's tests to those who have the course.
export function generateStaticParams() {
  return Object.keys(modelTests).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/test/[id]">): Promise<Metadata> {
  const test = modelTests[(await params).id];
  return { title: test?.title ?? "Model test", robots: { index: false } };
}

export default function TestPage({ params }: PageProps<"/test/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Test params={params} />
    </Suspense>
  );
}

async function Test({ params }: { params: Promise<{ id: string }> }) {
  const test = modelTests[(await params).id];
  if (!test) notFound();
  // Light: where each card is taught and the rules' cards; the rest come from /api/test-card.
  return <ModelTestPage test={test} course={testPageData(test)} />;
}
