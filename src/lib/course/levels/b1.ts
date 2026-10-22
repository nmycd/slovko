// ┌──────────────────────────────────────────────────────────────────────────┐
// │ B1: NOT FILLED IN YET. Fill this before the first B1 unit is written.     │
// └──────────────────────────────────────────────────────────────────────────┘
//
// What B1 must cover (CONTENT-PIPELINE.md, stages 1, 3 and 4). Checked by
// `npm run course:coverage -- b1`, which also verifies every "in" below: the named
// lessons must exist and match the probe. B1 knows A1 and A2: their words and points
// count. Until the checklist is filled, the gate reports it empty and exits with code 1.
//
// What's here: the B1 course's units (none yet; they go in ../b1, listed in
// ../b1/index.ts), the textbook and where its inventory goes (research/inventory/b1/,
// local only), lessons 1–10 to units 1–10. What's left, in order (stage 1):
//
// 1. `fields`: B1's everyday fields, core words only, A1's and A2's counted. Keep
//    three or four of the units' own topics as controls.
// 2. `checklist`: from outside the book, at B1, like A2's (levels/a2.ts): the CEFR
//    self-assessment grid's B1 column and illustrative scales, and a Slovak B1
//    standard's grammar minimum, situations and topics; plus what A2 left open
//    (`npm run -s course:coverage -- a2`). Give every item the unit planned for it
//    (`in: ["u3"]`) before writing starts, and a `probe` once the lessons exist.
// 3. `sources`: the full reference for each `source` the checklist names.

import { units } from "../b1";
import { a1 } from "./a1";
import { a2 } from "./a2";
import type { Level } from "./types";

export const b1: Level = {
  key: "b1",
  name: "B1",
  units,
  knows: [a1, a2],
  textbook: {
    title: "Krížom-krážom Slovenčina B1 (Kamenárová et al., 2011)",
    inventory: "research/inventory/b1",
    lessons: Array.from({ length: 10 }, (_, i) => ({ lesson: i + 1, unit: i + 1 })),
  },
  sources: {},
  fields: [],
  checklist: [],
};
