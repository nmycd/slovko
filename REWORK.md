# Course rework (plan, November 2026)

A plan. Done on 2026-11-09: part 1 (the texts went live), part 3 (exercises
played by ear, speaking moved off the end of lessons) and part 5 (word review,
the pair and list cards split into single words included). Done on 2026-11-10:
the first step of part 4 (earlier exercises come back into lessons and review
lessons, and misses are remembered). Skipped by the owner on 2026-11-10: part 2
(grammar lessons moved) and the recap lessons that went with it, which the
owner shelved again the same day because they would repeat exercises word for
word (part 4c). Not built: grammar in review (part 4e). It answers the review
of 2026-11-09: listening was under 1% of the path, the path didn't bring old
material back, a word was first typed from its meaning about 80 days after it
was learned, and A2 and B1 ran long blocks of one kind of lesson.

There are no real users yet (the owner, 2026-11-09), so nothing in this plan
has to protect anyone's progress: no catch-up rules, no migrations of review
cards.

Nothing here changes a Slovak sentence, and almost nothing needs new audio or
pictures (see [The tally](#the-tally)). To undo all of it: the tag
`pre-course-rework`. To undo part 3 alone (exercises by ear and the speaking
move): the tag `pre-by-ear`, the commit right before it.

Every number below was measured on the course as of 2026-11-09, with the
reading and listening texts counted as live. Measure again before quoting one.

## Decisions for the owner

| # | Question | My pick |
| --- | --- | --- |
| 1 | The 149 reading and listening texts become ordinary required lessons | **Decided and done**, 2026-11-09 ("mark draft lessons as good"). |
| 2 | A2 unit 11 (16 exam-prep lessons, all drafts) goes live in the same pass | Not in this pass. It has its own launch steps (spelling plan, 541 characters of audio, the "Units 2–10" wording) and 12 lessons nobody has read. Say the word and it joins part 1. |
| 3 | When word review first asks for a word typed from its meaning | **Decided and done**, 2026-11-09: once the word's strength reaches 4 days, about day 15, for about 30% more review work. It was 21 days' strength, about day 73 (part 5). |
| 4 | Two exercises from earlier lessons in every lesson | **Decided and done**, 2026-11-10 ("then part4"): two, and four or five in a unit's review lesson (part 4). |
| 5 | Pair and list cards ("chlieb a maslo", "víno, pivo a džús") become one review word each | **Decided and done**, 2026-11-09: 130 cards name 278 words; 121 single-word clips made, 1,081 characters. See the end of part 5. |
| 6 | A picture for each text | No. The texts work without; it's 149 pictures, about $8, if you want them later. |
| 7 | Grammar lessons moved up into the vocabulary runs before them, with recap lessons where a run stays long | **Decided**, 2026-11-10: skipped ("Skip this step"). Six units keep a run of five to nine lessons of one kind (part 2). The recap lessons were shelved again the same day ("maybe let's shelf the recap lessons for now"): as sketched they repeated exercises word for word (part 4c). |

## Part 1: the texts go live (done)

`draft` came off 149 lessons on 2026-11-09: A1 39 (12 heard first), A2 50 (20
heard first), B1 60 (23 heard first). They are ordinary required lessons, as
CONTENT-PIPELINE.md always said they would be. Unit 11's four wait with unit 11.

What that alone did to the order of lessons, as the longest run of
vocabulary-only or grammar-only lessons in a unit:

| | Before | With the texts |
| --- | --- | --- |
| A1 | up to 4 | up to 3 |
| A2 | up to 11 (unit 5) | up to 6 |
| B1 | up to 12 (unit 7) | up to 9 (unit 6) |

The path makes the first unfinished required lesson "current", so anyone
already part-way through a course now has unit 1's first text as their next
lesson, and their finished units show as unfinished. The first draft of this
plan added a catch-up rule for that; the owner dropped it, since no real users
exist yet.

Checked: every course check passes for all three courses, and a visitor who
isn't in dev mode now finds the texts on the path and can play them (a
listening lesson and a reading lesson, at phone width).

Left from this part:

- The 22 single words that the texts play on their own had no clip; they were
  made the same day, with the split cards' words (part 5).
- **13 words of the texts are missing from the word table**, so their hint
  links lead nowhere (`morph:check` names them). Most are forms of words the
  table has (známok, fotiek, babiek, komisie), so they point at the table's
  rules, not at thirteen missing lines.
- **Lesson numbers.** The lesson header counts hidden drafts too. With the
  texts live it is right everywhere but in unit 11, and will be wrong again
  for the next draft.

Every batch of texts has had its second reader (A1's first sixteen, the 93 of
October, and the 40 older A2 and B1 texts whose questions were reworked), so
none is owed.

## Part 2: lesson order (skipped)

Skipped by the owner on 2026-11-10, with the recap lessons (part 4c). None of it
is built; the plan as it stood is below.

What it was for: one of the review's findings was that A2 and B1 ran long
blocks of one kind of lesson. Putting the texts live did most of the work
(part 1). Where it stands, measured on 2026-11-10 as the longest run of
vocabulary-only or grammar-only lessons in a unit: A1 is never over 3, most A2
and B1 units are at 4 or under, and six are over:

| Unit | Longest run |
| --- | --- |
| A2 unit 5 | 6 vocabulary lessons |
| A2 unit 9 | 5 vocabulary lessons |
| A2 unit 10 | 5 vocabulary lessons |
| B1 unit 4 | 8 vocabulary lessons |
| B1 unit 6 | 9 grammar lessons |
| B1 unit 7 | 6 vocabulary lessons |

The plan:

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

## Part 3: what a lesson asks for (done)

Built on 2026-11-09. Hearing is a rule in the lesson player, like the one that
turns a picked word form into a typed one (`src/lib/course/by-ear.ts`); the
speaking move was a script over the unit files.

**Hearing.** Every sentence in the course has its clip, so three kinds of
exercise are played by ear with what exists (how many of each a course has):

| Exercise as written | Played by ear | A1 | A2 | B1 |
| --- | --- | --- | --- | --- |
| Slovak shown, pick the meaning | Slovak heard, pick the meaning | 53 | 126 | 242 |
| Slovak shown, build the English | Slovak heard, build the English | 74 | 146 | 176 |
| English shown, build the Slovak | Slovak heard, built from the same tiles | 160 | 382 | 473 |

- **Nothing is typed.** Each kind is answered by tapping.
- **Only what the learner has met**: in a review lesson, in the later half of any
  other lesson, or on a second try. An exercise brought back from an earlier
  lesson will count too, once part 4 brings them back.
- **It fades in** (the owner, while it was being built: "not to burden people at
  the start"). None in A1's unit 1. From unit 2 the chance that such an exercise
  goes by ear rises with every lesson of A1, from 0.6% to three in four at A1's
  last lesson, and stays at three in four in A2 and B1. A1's units 1–2 play only
  the third kind, as their dictations are.
- **Heard without the text, texts included**: A1 1.8% → 8.1%, A2 1.4% → 13.4%,
  B1 1.2% → 13.5% (the target was 12–15%). On average that is under one
  exercise by ear in an A1 lesson, one or two in an A2 or B1 lesson and three or
  four in a review lesson; five at most.
- **The fourth kind was dropped**: a word form picked for a gap, with the
  sentence heard. It would have added under 1%, it turns a grammar decision into
  a matter of hearing, and a form that would be typed is typed.
- **80 choices have to be seen** and carry `seen: true` (73 live, 7 in A2's unit
  11): signs, headlines, ads, forms, e-mails, text messages, postcards, and
  questions about how something is written or about a word in it. Found by
  reading all 506 choices that could go by ear, unit 11's included, twice. The validator knows the
  flag; AUTHORING.md, "Played by ear", says when a new choice needs it.
- **Once answered**, a choice or a sentence built in English shows the Slovak
  that was heard; a sentence built in Slovak shows what it means.
- **"Can't listen now"** turns the exercise, and the rest of the lesson, back to
  how they're written.
- **Logged** as "choice-heard", "build-heard" and "build-dictated", skips
  included (ANALYTICS.md).
- **No new audio.** The clips are the ones that play after an answer today. A dry
  run finds none missing: 2,316 phrases in A1, 5,258 in A2, 7,349 in B1.

**Speaking.** The plan counted where it was the last exercise (98% of A1's
lessons with speaking, 85% of A2's). B1 hid the same habit one place earlier:
last in 32% of its lessons, last or last but one in 86%. So the script took
every speaking exercise among a lesson's last three: 487, in 98% of A1's
lessons with speaking, 96% of A2's and 95% of B1's. It moved 482 of them, in
478 lessons:

| Where it went | How many |
| --- | --- |
| Right after the card that teaches its phrase | 69 |
| After the last of several cards that are parts of the phrase | 40 |
| Right after the first exercise that has the learner work the sentence out | 96 |
| After a practice exercise, between a third and two thirds of the lesson | 277 |
| Stays: its words only come up at the lesson's end | 5 |

- **Never where it gives an answer away**: not just before an exercise whose
  answer is the phrase, and not before a dictation.
- **Never before its words**: after every word of the phrase that is new in the
  lesson, after the card of any of its words (in that form or another), and
  after a grammar card that gives the phrase as an example.
- **Not always in one place**: where nothing else decides, the place between a
  third and two thirds goes by the lesson. Not right after a grammar card, and
  not within two places of another speaking exercise.
- **Nothing was taken out.** Every lesson keeps its speaking exercise, A1's
  first units too: 7 in unit 1 and 10 in unit 2, about one a lesson, as before
  (the owner, 2026-11-09: those stay; what units 1–2 hold back is spelling and
  written dictation, not speaking).
- **A1's unit 1 keeps it out of a lesson's first third**, so a first lesson
  doesn't open on the microphone. My choice, in two lessons (u1-l1, u1-l4), and
  about where it comes, not whether.
- **Now**: among the last three exercises in 5% of A1's lessons with speaking,
  7% of A2's and 5% of B1's. By tenth of the lesson, first to last: 0, 41, 32,
  31, 79, 78, 113, 93, 32, 13.
- **How lessons end.** The plan said on building a sentence. Of the 478 changed,
  284 do; 92 end on matching, 47 on a choice, 45 on a gap, 10 on a dictation.
- Ids, texts, translations and audio are untouched. The spelling plans were made
  again: the same 79 cards, 24 of them in a new place.

Checked: the rule, in 717,369 cases (every exercise of every course, first and
second try, six coins); every lesson before and after the move (same exercises,
the others in their old order, none ending on a card); all three courses'
checks; and in a guest copy of the site at phone width, each kind by ear, a
wrong tile and its explanation, "Can't listen now", A1's units 1 and 2, and
moved speaking exercises in A1, A2 and B1. Not checked: the sound itself in a
browser (the guest copy has no access to the clips; the live site serves them),
a signed-in account, and the new title as it reads in Ukrainian, Russian, Uzbek
and Georgian. The speaking exercises were placed by rule and the list read once;
nobody has played the 478 lessons through.

**Words from memory.** Lessons can't do much here: only 53–59 exercises per
course ask for a word by its meaning. Word review carries this (part 5).

## Part 4: older material comes back (a, b and d done; c skipped)

The path left old material behind: a single word taught on a card and never used
in a later lesson was 19% of A1's such words, 23% of A2's and 38% of B1's
(counted by the word table's reading of each word; the plan's first count, made
before the pair and list cards were split, was 21%, 36% and 51%), and unit
review lessons were 90–100% their own unit. Built on 2026-11-10 (`src/lib/course/earlier.ts`,
`candidates.ts`, `src/lib/misses.ts`):

- **a. Two earlier exercises in every vocabulary and grammar lesson**, from A1's
  unit 2 on: one from two to five lessons back, one from an earlier unit, each
  under a small label ("From earlier · Unit 2 · Lesson 3"), with its picture.
  They go in about halfway and four fifths of the way through, after a practice
  exercise, never first or last.
- **b. A unit's review lesson takes five** (four if it's short) from earlier
  units, spread evenly: about a quarter of the lesson as played.
- **d. Misses are remembered.** A first try that goes wrong is noted on the
  device; a later lesson offered that exercise brings it back before any other,
  and a first try that gets it right clears the note. The second try at the end
  of the lesson stays as it was.

How it works:

- **The lesson page carries the candidates**, about 14 (up to 19; a review
  lesson 12), chosen from the course when it's built. Every exercise that can
  come back (a choice, a gap, a built sentence, matching) is offered once to one
  of the second to fifth lessons after its own, so a miss has a place kept for
  it two to five lessons on: 91% of A1's such exercises, 97% of A2's, 98% of
  B1's (the rest are a course's last lessons, or would land in A1's unit 1). Four
  more come from units one, two, four and eight back, half of them exercises with
  a word the course is about to drop.
- **The device picks** as the lesson starts: the learner's misses first (the most
  often missed, then the latest), then by lot, an exercise with a fading word
  counting triple; only from lessons the learner has finished.
- **A brought-back exercise is met material**: a word form in it is typed as
  often as the lesson it's played in types one, and it may be played by ear
  (part 3) wherever it lands.
- **Within one course.** A2 takes nothing from A1: a learner may have started at
  A2, or own only A2. So a course's first two lessons, and its first unit's
  review lesson, are offered nothing.
- **Nothing in A1's unit 1**, and none in texts or writing practice.
- **Logged** under the lesson the exercise comes from, as "back" or
  "back-missed" (ANALYTICS.md has the queries).

What it does for the words, by the same count. The last column is a learner who
misses nothing, so every pick is by lot, over 40 simulated runs of each course:

| | Single words on cards | Never used in a later lesson | Of those, now offered to a later lesson | Come back at least once |
| --- | --- | --- | --- | --- |
| A1 | 179 | 34 (19%) | 23 | 17 |
| A2 | 361 | 83 (23%) | 62 | 40 |
| B1 | 456 | 172 (38%) | 147 | 99 |

So about half the words the path used to drop now return at least once, and an
exercise with a fading word is played again about once over the rest of its
course (1.2 times in A1, 1.1 in A2, 1.0 in B1; any other, 0.1 times). A learner
with misses sees fewer of these: their own mistakes come first. The words still
not offered (11, 21 and 25) are nearly all taught on a card and used in no
exercise at all; word review has every one of them.

What it costs, and what it doesn't do yet:

- **Lessons are two exercises longer** (review lessons four or five). I read no
  timing data on whether that feels long.
- **A lesson page is about twice as heavy**: its HTML goes from 70–115 KB to
  140–180 KB (11–19 KB to 20–28 KB compressed), since the candidates travel in
  all five languages with their grammar cards. Small beside a lesson's audio;
  the built lesson pages take about 450 MB, twice what they did.
- **Misses stay on the device.** They aren't synced with the account: that needs
  a table, and waits for the owner's yes. Signing out, or another account signing
  in, clears them, as it does progress.
- **A miss has one place kept for it.** If a lesson has more than two missed
  exercises waiting, or the learner misses it again, it returns only when a later
  lesson happens to be offered it. A second place (six to nine lessons on) would
  fix that for about a third more page weight; worth it if tester answers show
  many misses not coming back (ANALYTICS.md, "Earlier exercises brought back").
- **A review lesson's five are from earlier units**, as planned, so the learner's
  misses from the unit being reviewed don't feed it: the page can't carry a
  whole unit's exercises.
- **Many come back just as they were written.** A brought-back exercise is the
  same sentence and the same task, with its options, tiles or columns in a new
  order; some are then heard instead of read, or have their word form typed
  instead of picked. Measured on 2026-11-10 for a learner who misses nothing,
  over 40 simulated runs of each course:

  | | As written | Heard, not read | Typed, not picked |
  | --- | --- | --- | --- |
  | A1 | 74% | 15% | 11% |
  | A2 | 55% | 24% | 21% |
  | B1 | 49% | 26% | 25% |

  The dose is small: two in a lesson of about 18, five in a review lesson of
  about 20, each under its label. The same exercise rarely returns: of those
  that can (777, 1,769 and 2,431), about 84% never do, 13% do once and 3% more
  often; a missed one returns on purpose. The owner expects exercises repeated
  word for word to be noticed and to feel terrible (said of the recap lessons,
  below), and has not said whether this dose is fine. Not built, not decided: a
  brought-back exercise that changes form whenever it can would leave 43% (A1),
  41% (A2) and 40% (B1) as written, namely matching (15–18%), choices that
  can't be played by ear (10–16%) and gaps that aren't word forms (9–14%).
  A1's share is high on purpose: hearing and typing come in gently there.

Checked: 73,453 cases over every lesson of every course (each candidate from an
earlier lesson that isn't a draft, the same in five languages, none the lesson's
own sentence; every pick and place), the by-ear rule again with brought-back
exercises (1,434,729 cases), and all three courses' checks, which now include
the candidates. In a guest copy at phone width: the label and the picture, a miss
noted under its own lesson and cleared by a right answer, missed ones coming
first, a review lesson's five, a brought-back word form typed, and A1's unit 1
left alone. Not checked: a signed-in account, a language switch in mid-lesson, a
brought-back exercise by ear in the browser, the two new queries in ANALYTICS.md
(no database here to run them on), and the label as it reads in Ukrainian,
Russian, Uzbek and Georgian.

Skipped with part 2, then shelved (the owner, 2026-11-10):

- **c. Recap lessons** in the long A2 and B1 units: a lesson made of pointers to
  exercises already in the unit, no new sentences. About two per A2 unit and
  three per B1 unit (about 50, roughly one every eight to ten lessons), placed
  to break the runs part 2 can't. Each needs a title in five languages. Their
  other job, bringing a unit's earlier exercises back, is done by every lesson
  since 4a. Which exercises, and how many a lesson, was never worked out.

  The owner asked what they would hold, expected exercises repeated word for
  word to be noticed and to feel terrible, and shelved them ("maybe let's shelf
  the recap lessons for now"). As sketched they were exactly that: a whole
  lesson of some 15 exercises done days before, played again as they were.
  Nothing in the course does that. A unit's own review lesson is new sentences:
  9 of 125 (A1), 10 of 149 (A2) and 13 of 139 (B1) of its choices, gaps and
  built sentences repeat a sentence of its unit word for word, 7–9%. If recap
  lessons come back, they are written like those: sentences to write and audio
  to pay for, not the free step this plan took them for.

Still planned:

- **e. Grammar in review.** 351, 882 and 1,204 exercises already point at the
  grammar card they rest on. A card with three or more becomes a review item,
  asked with a different one each time, so the rule is tested and not the
  sentence: 58 cards in A1, 106 in A2, 133 in B1.

## Part 5: word review (done)

Built on 2026-11-09 (the rules are in `src/lib/review/session.ts`):

- **Recall is typed from the meaning at 4 days' strength**, not 21. A word
  never missed is picked on days 0 and 3, typed on day 15 and again on day 72.
- **Typing from audio moved to the word's other card**, the recognition one, at
  21 days' strength, every other review; the reviews between are still "hear it,
  pick the meaning".
- **A typed answer with the hint on counts as "Hard"**, as a slip does. Checked
  in the app: the same card ended at 13.4 days' strength with the hint on, where
  a clean answer gives 19.0.
- **No typing for a learner who has finished no lesson that types** (A1's units
  1–2): choices only, whatever the word's strength.
- **A ceiling.** No new words join a session while more than 30 are due, and a
  day offers 40 reviews. Past that the review card and the review page say
  "That's enough for today" and the path's stops show a tick; "Review more
  anyway" starts another session.
- **XP for finishing any session** whose answers moved a word's schedule,
  whatever the score.
- **A review stop right before the current lesson**, while words are waiting.
  As built on 2026-11-09 it was the path's only stop, in place of the one after
  every third lesson: 31, 68 and 94 stops went from the three paths, and the
  owner took it for a fault the next day ("suddenly we have veeery few word
  reviews"). The stops after every third lesson came back on 2026-11-10, as
  they were (a lock until the learner gets there, then the words waiting, or a
  tick); the one before the current lesson stays as an extra, where no regular
  stop already stands.
- **The recall card joins after the first right recognition.** It did already;
  the code now says so (`RECALL_AFTER`).
- **The scheduler's own settings stay** (90% recall, a year at most). Refit
  them to tester answers after about three months of data.

What the plan promised against what was built, by the app's own scheduler:

| Typed from its meaning | First time | Reviews per word in 90 days | Due per day in week 12, at 8 new words a day |
| --- | --- | --- | --- |
| At 21 days' strength (before) | day 73 | 6.1 | 43 |
| At 4 days' strength (built) | day 15 | 7.8 | 56 |
| From the second review (rejected) | day 3 | 13–16 | 94–113 |

**Typing comes in by mastery**, word by word, not by where the learner is in
the course (the owner's intent, 2026-11-09). The one course gate (nothing typed
until a first lesson of A1's unit 3 is done) doesn't release a batch: a strong
word is typed when it next falls due. With the app's own deck and scheduler, a
learner doing a lesson a day opens typing on day 24; in the week after, about
one review answer in ten is typed from its meaning (10 to 16 of 120 to 155),
nine on the busiest day.

How often typing fails is my assumption (about one answer in four), so check
these against tester answers two weeks after it ships: `drill = 'type'` in
`answer_events` (ANALYTICS.md, "Word review: backlog and pace").

Checked: 42 cases against the rules themselves, and in a guest copy of the site
at phone width, a session with each drill, the hint, a learner still in units
1–2, and the day's limit. Not checked: a signed-in account, and the three new
strings as they read in Ukrainian, Russian, Uzbek and Georgian.

**The pair and list cards are split** (2026-11-09, decision 5). A card that
teaches several words names them in a new field, `words`, each with its own
meaning (AUTHORING.md, the `intro` row); word review and writing practice take
them one by one, and the card itself shows as before.

- **130 cards name 278 words**: 39 in A1, 53 in A2 (5 of them in unit 11, still
  a draft), 38 in B1. Decided card by card: 58 other pair or list cards stay
  whole, because they are sentences ("Áno, prosím."), set expressions ("Dámy a
  páni!", "Na jednej strane…, na druhej strane…", "pre a proti") or, once, a
  homonym: východ is "exit" in A1, so A2's "východ a západ" stays a pair or
  "east" would be lost.
- **Word review grew from about 1,490 words to 1,655**: 270 new words came in
  and 112 pairs went out. A1's numbers, colours and countries, which were lists
  and so in no review at all, are in it now.
- **The pairs' old cards.** An account or device that had met the pairs kept
  their review cards, and those counted as waiting with no session able to ask
  them: the path said "3 to review" and the session "All caught up". Found on
  2026-11-10 and fixed that day: when the deck loads, the device drops the
  cards of words it no longer has (`dropStrays` in `src/lib/review/store.ts`).
  The account's rows stay, untouched.
- **Meanings in the four other languages** were cut from each card's own
  translation, so they are the words already approved there ("хліб і масло"
  gives "хліб", "масло"). 52 of 520 were set by hand, where the cut didn't
  work: a bracket or a verb shared by both words, a sentence's capital, and
  "dnes", which the pair rendered as "now".
- **Tags** for the 270 new words: part of speech and topic from the pair's own
  entry, each noun's gender from the word table.
- **Audio, all made.** 121 single-word clips (1,081 characters), then, on the
  owner's yes, the phrases step: 74 texts, 472 characters. Four of those are
  real phrases ("na recept", "bez receptu", "po prvé", "po druhé"); the other
  70 are single words' stand-in clips, which never play now that the words'
  own clips exist, but a dry run lists them as missing until they're made. A
  dry run of each course now shows nothing left to voice.

## The tally

Checked with `generate:audio -- --dry-run` for every course on 2026-11-09;
nothing was generated.

| | New audio | New pictures |
| --- | --- | --- |
| Texts going live | none: all 2,549 lines are voiced, in all three voices | none needed |
| Exercises played by ear, speaking moved | none | none |
| Earlier exercises brought back, recap lessons, grammar in review | none | none |
| Lessons reordered | none | none |
| Pair and list cards split | done: 121 single words (1,081 characters) and 74 phrase clips (472 characters; 4 real phrases, 70 stand-ins) | none |
| **The plan in all** | **1,553 characters spent so far, none owed** | **none** |

Not caused by the plan, found on the way:

- The 22 single words the texts play on their own were made in the same run
  as the split's (part 5). 12 word tiles still wait to be cut from takes
  already paid for (free).
- A2 unit 11, if it launches: 541 characters, plus its spelling cards and single
  words once `plan:spelling` has run.
- The mock exams' 402 recorded lines are all voiced.
- A picture per text, if wanted: 149 pictures, about $8 at the last batch's
  price.

For scale, B1's audio was about 193,000 characters.

Text to translate into four languages, no audio: a dozen interface strings (the
split's word meanings are done; the 50 or so recap lesson titles went with the
recap lessons).

## Order of work

Each step ships by itself and can be undone by itself.

1. Texts live (part 1). **Done**, 2026-11-09.
2. Word review (part 5). **Done**, 2026-11-09, the pair and list cards split
   included.
3. Exercises by ear, and speaking moved (part 3). **Done**, 2026-11-09.
4. Earlier exercises in lessons and review lessons; misses remembered (4a, b, d).
   **Done**, 2026-11-10, misses on the device only.
5. Grammar lessons moved, recap lessons added (parts 2 and 4c). **Skipped** by
   the owner, 2026-11-10.
6. Grammar in review (4e).
7. Measure again, with the script kept in the repo (`course:mix`), and read
   tester answers for the new kinds.

## What I'm not sure of

- How often typed recall fails. The 4-day pick rests on it.
- Whether hearing without the text is too much for a beginner even faded in.
  First-try accuracy of "choice-heard", "build-heard" and "build-dictated"
  against the same exercises as written will say (ANALYTICS.md), and how often
  "Can't listen now" is pressed.
- Whether two more exercises make a lesson feel long. I read no timing data.
- Whether an earlier exercise that comes back just as it was written reads as
  review or as a rerun (part 4 has the shares). Nobody has said after playing
  lessons with them.
- How many misses come back. Each has one place kept for it; the query is in
  ANALYTICS.md.
