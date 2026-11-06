import { courseOutlines } from "@/lib/course";
import { courseById, courses, isCourseId } from "@/lib/course/courses";
import { examsFor } from "@/lib/model-test/summaries";

// GET /api/course-path/a2: what a course's path is drawn from (its units in every language,
// its mock exams), as its own page has them. On a phone, the course beside the one open is
// drawn from this, so a sideways swipe slides it in (course-swipe.tsx). Built with the site.
export function generateStaticParams() {
  return courses.map((c) => ({ course: c.id }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  if (!isCourseId(course)) return Response.json({ error: "Unknown course" }, { status: 404 });
  return Response.json({ outlines: courseOutlines(course), exams: examsFor(courseById(course).level) });
}
