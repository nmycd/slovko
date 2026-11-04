// Grading a model test. Client-safe: the page grades as the learner checks each task.
import { stripDiacritics } from "@/lib/answers";
import type { Gap, GapItem, Ref, Section } from "./types";

/** A typed answer or a chosen option ("D", or an index), by item key. */
export type Answers = Record<string, string | number>;

/** Right; right but for the accents (counted, and shown); or wrong (an empty answer too). */
export type Verdict = "right" | "accents" | "wrong";

/** Lowercase, one space between words, no punctuation at the end. */
const clean = (s: string) =>
  s
    .normalize("NFC")
    .toLocaleLowerCase("sk")
    .replace(/[.,!?;:]+$/, "")
    .replace(/\s+/g, " ")
    .trim();

/** For a `loose` gap (a date): no spaces or dots either, so 3. 5. 1996 is 3.5.1996. */
const tight = (s: string) => clean(s).replace(/[\s.]+/g, "");

/**
 * A typed answer against a gap's accepted forms. `strict` (a mock taken in exam mode): a
 * wrong or missing accent is a wrong answer, as exams mark spelling; otherwise it passes,
 * marked.
 */
export function gradeGap(input: string | number | undefined, gap: Gap, strict = false): Verdict {
  const verdict = gradeTyped(input, gap);
  return strict && verdict === "accents" ? "wrong" : verdict;
}

function gradeTyped(input: string | number | undefined, gap: Gap): Verdict {
  const typed = clean(String(input ?? ""));
  if (!typed) return "wrong";
  const key = gap.loose ? tight : clean;
  const same = (a: string, b: string, accents: boolean) =>
    accents ? key(a) === key(b) : stripDiacritics(key(a)) === stripDiacritics(key(b));
  if (gap.anyOrder) {
    // A list (angličtina, nemčina): each part one group's form, every group once.
    const parts = typed.split(/\s*(?:,|;|\sa\s)\s*/).filter(Boolean);
    if (parts.length !== gap.anyOrder.length) return "wrong";
    let accents = false;
    const left = [...gap.anyOrder];
    for (const part of parts) {
      let at = left.findIndex((forms) => forms.some((f) => same(part, f, true)));
      if (at < 0) {
        at = left.findIndex((forms) => forms.some((f) => same(part, f, false)));
        accents ||= at >= 0;
      }
      if (at < 0) return "wrong";
      left.splice(at, 1);
    }
    return accents ? "accents" : "right";
  }
  if (gap.answers.some((a) => same(typed, a, true))) return "right";
  return gap.answers.some((a) => same(typed, a, false)) ? "accents" : "wrong";
}

/** What counts for points in a section: a key per item (a set of three for "compare"), and its verdict. */
export type Unit = { key: string; verdict: (answers: Answers) => Verdict };

/** The worst of several verdicts: one wrong makes the set wrong. */
const worst = (verdicts: Verdict[]): Verdict =>
  verdicts.includes("wrong") ? "wrong" : verdicts.includes("accents") ? "accents" : "right";

const picked = (right: boolean): Verdict => (right ? "right" : "wrong");

/** A section's counted items (examples and given fields aren't), each a point; `strict` as `gradeGap`'s. */
export function sectionUnits(section: Section, strict = false): Unit[] {
  const key = (i: number) => `${section.id}:${i}`;
  switch (section.kind) {
    case "notices":
      return section.items.flatMap((item, i) =>
        item.example ? [] : [{ key: key(i), verdict: (a: Answers) => picked(a[key(i)] === item.answer) }],
      );
    case "questions":
    case "story":
    case "gaps":
      return section.items.flatMap((item, i) =>
        item.example ? [] : [{ key: key(i), verdict: (a: Answers) => gradeGap(a[key(i)], item, strict) }],
      );
    case "form":
      return section.fields.flatMap((field, i) =>
        field.given ? [] : [{ key: key(i), verdict: (a: Answers) => gradeGap(a[key(i)], field, strict) }],
      );
    case "compare":
      return section.items.flatMap((item, i) =>
        item.example
          ? []
          : [{ key: key(i), verdict: (a: Answers) => worst(item.things.map((t, j) => gradeGap(a[`${key(i)}:${j}`], t, strict))) }],
      );
    case "odd":
    case "choice":
    case "pick":
    case "truth":
    case "read":
    case "listen-match":
    case "listen-choice":
    case "listen-truth":
    case "listen-questions":
      return section.items.flatMap((item, i) =>
        "example" in item && item.example ? [] : [{ key: key(i), verdict: (a: Answers) => picked(a[key(i)] === item.answer) }],
      );
    case "listen-gaps":
      return clipItems(section).flatMap((item, i) =>
        item.example ? [] : [{ key: key(i), verdict: (a: Answers) => gradeGap(a[key(i)], item, strict) }],
      );
    case "write":
      // Marked by the learner, criterion by criterion (`criterionKey`), not here.
      return [];
  }
}

/** A listening task's questions, every clip's in order: their keys are `${id}:${index}` in this list. */
export const clipItems = (section: Extract<Section, { kind: "listen-gaps" }>): GapItem[] => section.clips.flatMap((c) => c.items);

/** Where a writing task keeps a criterion the learner ticked ("1"), and their text. */
export const criterionKey = (section: Section, i: number) => `${section.id}:c${i}`;
export const textKey = (section: Section) => `${section.id}:text`;

/**
 * Points right of the section's points: a writing task's, the points of the criteria the
 * learner ticked. `strict` as `gradeGap`'s.
 */
export function sectionScore(section: Section, answers: Answers, strict = false): { right: number; total: number } {
  if (section.kind === "write") {
    const total = section.criteria.reduce((n, c) => n + c.points, 0);
    const right = section.criteria.reduce((n, c, i) => n + (answers[criterionKey(section, i)] ? c.points : 0), 0);
    return { right, total };
  }
  const units = sectionUnits(section, strict);
  return { right: units.filter((u) => u.verdict(answers) !== "wrong").length, total: units.length };
}

/** The words of a text, as a word counter counts them (numbers too). */
export const wordCount = (text: string) => (text.match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) ?? []).length;

/** The grammar cards a section's items test (not its examples'), each once, in order. */
export function sectionRules(section: Section): Ref[] {
  const items =
    section.kind === "form"
      ? section.fields
      : section.kind === "listen-gaps"
        ? clipItems(section)
        : section.kind === "write"
          ? []
          : section.items;
  return [
    ...new Set(
      items.flatMap((item) => {
        if ("example" in item && item.example) return [];
        return [...("rule" in item && item.rule ? [item.rule] : []), ...("rules" in item ? item.rules : [])];
      }),
    ),
  ];
}
