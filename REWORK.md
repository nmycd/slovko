# Course rework (plan, November 2026)

A plan, not yet built. It answers the review of 2026-11-09: listening was under
1% of the path, the path didn't bring old material back, a word was first typed
from its meaning about 80 days after it was learned, and A2 and B1 ran long
blocks of one kind of lesson.

Nothing here changes a Slovak sentence, and almost nothing needs new audio or
pictures (see [The tally](#the-tally)). To undo all of it: the tag
`pre-course-rework`.

Every number below was measured on the course as of 2026-11-09, with the
reading and listening texts counted as live. Measure again before quoting one.

## Decisions for the owner

| # | Question | My pick |
| --- | --- | --- |
| 1 | The 149 reading and listening texts become ordinary required lessons | Yes. CONTENT-PIPELINE.md already says they are. Learners who are past a text get it as catch-up, not as their next lesson (part 1). |
| 2 | A2 unit 11 (16 exam-prep lessons, all drafts) goes live in the same pass | Not in this pass. It has its own launch steps (spelling plan, 541 characters of audio, the "Units 2–10" wording) and 12 lessons nobody has read. Say the word and it joins part 1. |
| 3 | When word review first asks for a word typed from its meaning | Once the word's strength reaches 4 days: about day 17, for about 30% more review work. Today it's 21 days' strength, about day 73 (part 5). |
| 4 | Two exercises from earlier lessons in every lesson | Yes, two. Lessons grow from about 17 exercises to 19. |
| 5 | Pair and list cards ("chlieb a maslo", "víno, pivo a džús") become one review word each | Yes: 332 words join word review; 175 need a clip, about 1,100 characters. |
| 6 | A picture for each text | No. The texts work without; it's 149 pictures, about $8, if you want them later. |

## Part 1: the texts go live

Remove `draft` from 149 lessons: A1 39 (12 heard first), A2 50 (20 heard first),
B1 60 (23 heard first). Unit 11's four wait with unit 11.

What that alone does to the order of lessons, as the longest run of
vocabulary-only or grammar-only lessons in a unit:

| | Today | With the texts |
| --- | --- | --- |
| A1 | up to 4 | up to 3 |
| A2 | up to 11 (unit 5) | up to 6 |
| B1 | up to 12 (unit 7) | up to 9 (unit 6) |

Removing the flag by itself would break the path for everyone already
learning: the path makes the first unfinished required lesson "current" and
greys or locks all after it, so each learner's next lesson would become unit 1's
first text. So in the same change:

- **Catch-up.** A required lesson the learner hasn't played, with a finished
  lesson after it, is open and marked new. It is never "current" and locks
  nothing. The current lesson stays where the learner is.
- **Counting.** Unit and course percentages count the texts, so a finished unit
  drops to between two thirds (A1) and four fifths (B1) and says how many texts
  are new. That is true, and it invites reading them.
- **Folding.** The unit holding the current lesson opens, instead of the first
  two unfinished units.
- **Lesson numbers.** The lesson header counts the lessons a learner sees. Today
  it counts hidden drafts too ("Lesson 6" for the fourth lesson).
- **A second reader.** The pipeline asks for one before texts ship, and A1's
  first sixteen had it. The rest get theirs in this step: the Slovak, each form
  against the lesson that teaches it, one right answer per question. Your
  approval stands; this fixes what it finds.
- **The word table.** 13 words of the texts are missing from it, so their hint
  links lead nowhere. Add them.

## Part 2: lesson order

A1 needs no moves once its texts are live.

In A2 and B1, grammar lessons can move up into the vocabulary runs before them,
but less than hoped. A grammar lesson can pass a vocabulary lesson only if it
uses none of that lesson's words and points at none of its cards. By that rule
20 grammar lessons can move, and most units come down to runs of 3 or 4. Three
don't: A2 unit 5 (6), A2 unit 10 (5), B1 unit 6 (7). Those get a recap lesson
inside the run (part 4c), which needs nothing taught first.

- Vocabulary lessons keep their order, and each text stays right after the
  lesson it follows now, so the story holds.
- Lesson ids don't change, so progress, translations, pictures and audio hold.
- Each moved lesson is read once for forms used before they're taught. The
  check above sees words and pointers, not forms.
- Afterwards: `plan:spelling` for both courses, and the validator.

The script that proposes the moves, unit by unit, is part of this step.

## Part 3: what a lesson asks for

Rules in the lesson player, like the one that already turns a picked word form
into a typed one. No lesson file changes except the last point.

**Hearing.** Every sentence in the course has its clip, so four kinds of
exercise can be played by ear with what exists:

| Exercise today | Played by ear | A1 | A2 | B1 |
| --- | --- | --- | --- | --- |
| Slovak shown, pick the meaning | Slovak heard, pick the meaning | 57 | 156 | 281 |
| Slovak shown, build the English | Slovak heard, build the English | 74 | 146 | 176 |
| English shown, build the Slovak | Slovak heard, build it from the same tiles | 160 | 382 | 473 |
| Pick the word form | Sentence heard, pick the form you heard | 288 | 702 | 1,065 |

Heard without the text today: 1.8%, 1.4% and 1.2% of exercises, texts included.
Playing a third of those four by ear gives 17–18%. Target: 12–15%.

- Only material already met is played by ear: in a review lesson, in the later
  half of a lesson, on a second try, or an exercise brought back from earlier.
- A1 units 1–2 use only the tile kind, as now.
- "Can't listen now" turns them back for the rest of the lesson, as in word
  review.
- Each kind is logged under its own name, so tester data can tell them apart.

**Speaking.** It is the last exercise in 94% of A1 lessons and 85% of A2's. Move
it: right after its phrase's card where the lesson has one (27–38% of them),
otherwise after the lesson's first third. Lessons then end on building a
sentence. A script moves the exercise in the unit files; ids stay.

**Words from memory.** Lessons can't do much here: only 53–59 exercises per
course ask for a word by its meaning. Word review carries this (part 5).

## Part 4: older material comes back

Single-word cards never used again in a later lesson: 21% in A1, 36% in A2, 51%
in B1. Unit review lessons are 90–100% their own unit.

- **a. Two earlier exercises in every lesson**, from A1 unit 2 on: one from two
  to five lessons back, one from an earlier unit, with a small label saying
  where it's from. The lesson page carries about a dozen candidates, picked at
  build time at growing distances; the device chooses two, missed ones first.
  They come by ear or typed where part 3 allows.
- **b. Unit review lessons** take four or five exercises from earlier units the
  same way, about 30% of the lesson.
- **c. Recap lessons** in the long A2 and B1 units: a lesson made of pointers to
  exercises already in the unit, no new sentences. About two per A2 unit and
  three per B1 unit, placed to break the runs part 2 can't. Each needs a title
  in five languages.
- **d. Misses are remembered.** The device keeps which exercises were missed
  and when, synced with the account. They feed a and b. Today a miss returns
  once, seconds later, and is forgotten.
- **e. Grammar in review.** 351, 882 and 1,204 exercises already point at the
  grammar card they rest on. A card with three or more becomes a review item,
  asked with a different one each time, so the rule is tested and not the
  sentence: 58 cards in A1, 106 in A2, 133 in B1.

## Part 5: word review

Simulated with the app's own scheduler. How often typing fails is my
assumption (about one answer in four), so check the result against tester
answers two weeks after it ships.

| Typed from its meaning | First time | Reviews per word in 90 days | Due per day in week 12, at 8 new words a day |
| --- | --- | --- | --- |
| At 21 days' strength (today) | day 73 | 6.1 | 43 |
| At 4 days' strength (my pick) | day 17 | 8.0 | 56 |
| From the second review | day 3 | 13–16 | 94–113 |

- **Recall is typed at 4 days' strength.** Asking from the second review
  doubles the work whatever the hint costs: the cost is the misses.
- **Typing from audio** moves to the other card of the word, at 21 days.
- **Opening the hint counts as "Hard".** Today a hinted answer scores as a clean
  one.
- **No typing before A1 unit 3** for a learner who hasn't reached it, as in
  lessons.
- **Pair and list cards split** into one word each (decision 5).
- **A ceiling.** No new words while more than 30 are due; at most 40 reviews
  offered in a day.
- **XP for finishing any session.** Today a learner who misses more than half
  gets none, and they are the one doing useful work.
- **Review stops on the path** show when words are due, not after every third
  lesson.
- **The scheduler's own settings stay** (90% recall, a year at most). Refit
  them to tester answers after about three months of data.

## The tally

Checked with `generate:audio -- --dry-run` for every course on 2026-11-09;
nothing was generated.

| | New audio | New pictures |
| --- | --- | --- |
| Texts going live | none: all 2,549 lines are voiced, in all three voices | none needed |
| Exercises played by ear, speaking moved | none | none |
| Earlier exercises brought back, recap lessons, grammar in review | none | none |
| Lessons reordered | none | none |
| Pair and list cards split | 175 single words, about 1,100 characters | none |
| **The plan in all** | **about 1,100 characters** | **none** |

Not caused by the plan, found on the way:

- Three single-word takes are still owed, about 356 characters, and 12 word
  tiles wait to be cut from takes already paid for (free).
- A2 unit 11, if it launches: 541 characters, plus its spelling cards and single
  words once `plan:spelling` has run.
- The mock exams' 402 recorded lines are all voiced. DEBT.md still says they
  wait.
- A picture per text, if wanted: 149 pictures, about $8 at the last batch's
  price.

For scale, B1's audio was about 193,000 characters.

Text to translate into four languages, no audio: 332 word meanings, about 50
recap lesson titles, and a dozen interface strings.

## Order of work

Each step ships by itself and can be undone by itself.

1. Texts live, with catch-up, counting, folding, lesson numbers, the second
   reader and the word table (part 1).
2. Word review (part 5). The cards split last, once their clips are made.
3. Exercises by ear, and speaking moved (part 3).
4. Earlier exercises in lessons and review lessons; misses remembered (4a, b, d).
5. Grammar lessons moved, recap lessons added (parts 2 and 4c).
6. Grammar in review (4e).
7. Measure again, with the script kept in the repo (`course:mix`), and read
   tester answers for the new kinds.

## What I'm not sure of

- How often typed recall fails. The 4-day pick rests on it.
- Whether two more exercises make a lesson feel long. I read no timing data.
- Forms used before they're taught when a grammar lesson moves. Only a reader
  catches those.
