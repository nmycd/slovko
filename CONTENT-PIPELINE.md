# Content pipeline

How a unit of the course goes from the textbook to the live app, in order. Each
stage says what goes in, what to run, and what comes out. The detailed rules live
in the guides linked from each stage; this page is the map.

Stage 1 is done once per level, for every textbook lesson, before any unit is
written; stages 2–4 then run for each unit. Together they make a level complete
in one pass: A1 needed a whole second course, written afterwards from the
textbook's other edition, to show what its units had left out (see stage 3).
A2 and B1 were each made in one pass (October 2026).

Everything here runs from the repo root. Paid steps are marked **$**.

| # | Stage | Run | Writes | |
| --- | --- | --- | --- | --- |
| 1 | [Inventory the textbook](#1-inventory-the-textbook) | a reader per lesson (the PDF scan) | `research/inventory/<level>/` (local), `levels/<level>.ts` | |
| 2 | [Write the unit](#2-write-the-unit) | | `src/lib/course/units/unitN.ts`, `lexicon.ts` | |
| 3 | [Check it](#3-check-it) | `npm run -s validate:course -- uN`, `npm run -s course:coverage -- uN` | | |
| 4 | [Review](#4-review) | a coverage review per unit, then an editorial pass | findings, decisions, then fixes | |
| 5 | [Translate](#5-translate) | `npm run i18n:sync` | `translations/{uk,ru,uz,ka}/unitN.json` | |
| 6 | [Spelling cards](#6-spelling-cards) | `npm run plan:spelling` | `src/lib/course/spelling.json` | |
| 7 | [Illustration plan](#7-illustration-plan) | `illustrations/tools/*` | `illustrations/plan/unitN.json` | |
| 8 | [Render pictures](#8-render-pictures) | `render-plan.ts` | `public/illustrations/`, `illustrations.json` | **$** |
| 9 | [Record audio](#9-record-audio) | `npm run generate:audio` | phrase, tile and word clips in Supabase Storage | **$** |
| 10 | [Final checks and ship](#10-final-checks-and-ship) | checks, then push to `main` | the live site | |

The dictionary on /learn needs no step: it's [built from the content](#automatic).
A level's model test, once its units exist, has a procedure of its own:
[Model tests](#model-tests-experiment).

### More than one course

A1, A2 and B1 are live (B1 since 29 October 2026). Every stage runs the same
way for a later course, with `--course a2` or `--course b1` on each script (A1
without it) and the course's own files:

| | A1 | A2 | B1 |
| --- | --- | --- | --- |
| Units (stage 2) | `src/lib/course/units/unitN.ts` | `src/lib/course/a2/units/unitN.ts`, listed in `a2/index.ts` | `src/lib/course/b1/units/unitN.ts`, listed in `b1/index.ts` |
| Ids | `u3`, `u3-l1`, `u3-rodina` | `a2-u3`, `a2-u3-l1`, `a2-u3-vianoce` | `b1-u3`, `b1-u3-l1`, `b1-u3-pisanie` |
| Checks (3) | `validate:course -- u3`, `course:coverage -- u3` | `validate:course -- --course a2 a2-u3`, `course:coverage -- a2 a2-u3` | `validate:course -- --course b1 b1-u3`, `course:coverage -- b1 b1-u3` |
| Translations (5) | `translations/<locale>/unitN.json` | `a2/translations/<locale>/unitN.json`, listed in `a2/catalogs.ts` | `b1/translations/<locale>/unitN.json`, listed in `b1/catalogs.ts` |
| Spelling cards (6) | `spelling.json` | `a2/spelling.json` | `b1/spelling.json` |
| Picture plan (7) | `illustrations/plan/`, crops in `illustrations/book-refs/` | `illustrations/plan/a2/`, crops in `illustrations/book-refs/a2/` | `illustrations/plan/b1/`, crops in `illustrations/book-refs/b1/` |
| Pictures (8) | `illustrations.json` | `a2/illustrations.json` | `b1/illustrations.json` |
| Checklist (1) | `levels/a1.ts` | `levels/a2.ts` | `levels/b1.ts` (`knows: [a1, a2]`) |
| Premium | units 1–2 free | unit 1 free | unit 1 free |

Ids are unique across courses, so progress, translations, pictures, spelling
cards and audio clips are keyed by them, and picture and audio files share one
folder or cache. Each course comes after all of the ones before it: an A2
explanation may `ref` an A1 grammar card and a B1 one an A1 or A2 card, and
the earlier courses' words count as taught. Word review is one deck for every
course; word tags (`lexicon.ts`) and names (`names.ts`) are shared too. A
writing lesson's word pool runs on one timeline through the courses. The
details for writers: [AUTHORING.md](src/lib/course/AUTHORING.md), "More than
one course".

**A course is hidden until it's launched.** Before launch, only its early access
(`earlyAccess` on the course's entry in [courses.ts](src/lib/course/courses.ts))
sees its path, plays its lessons and finds its words in the dictionary, word
review, extra practice and grammar review:

- `earlyAccess: "dev"` (the default): dev-mode accounts. During the tester
  phase (`everyoneTests` in `src/lib/env.ts`) that's every signed-in account.
  Everyone else sees its tab say "coming soon".
- `earlyAccess: "staff"`: the real developers only (`app_metadata.dev`, which
  only the service role can set), never testers. Everyone else, testers
  included, sees its tab say "coming soon". B1 was kept to staff this way
  while it was written, until testers got in on 2026-10-27, two days before
  its launch. Letting testers in before launch is one line:
  `earlyAccess: "dev"` on the course's entry.

Every course is launched now, so no entry sets `earlyAccess`; it's there for
the next one.

Launching is one line: `launched: true` on the course's entry. The pricing page
then lists it among Premium's perks.

## 1. Inventory the textbook

The course follows *Krížom-krážom Slovenčina A1* (Kamenárová, 2007): one unit
per Lekcia, same topics, same grammar order, vocabulary from the lesson's
glossary. The scan is `renata-kamenarova-krizom-krazom-slovencina-a1-2007.pdf`
in the repo root: **local only** (`*.pdf` is git-ignored; the book is
copyrighted and the repo is public).

- The PDF has no text layer; pages are images. PDF page numbers differ from the
  printed ones by 3 (Lekcia 1–5), 5 (6–8) and 7 (9–10). The table is in
  [illustrations/README.md](illustrations/README.md#book-crops).
- Take **what** to teach from the book, never its dialogues, texts, exercise
  items or characters. Slovko has its own cast (Emma, Lucia, Tomáš, Marek, pani
  Horváthová, pán Kováč). See [AUTHORING.md](src/lib/course/AUTHORING.md#using-the-textbook-and-what-not-to-copy).

Before any unit of a level is written, three things, in this order:

1. **An inventory per textbook lesson.** One reader per lesson, who opens the
   book and nothing else, writes down what it teaches: its grammar, situations
   and functions with page numbers, and its glossary entry by entry. Three
   files per lesson in `research/inventory/<level>/`: the inventory for people
   (`unitN-inventory.md`), the glossary (`glossary-LN.tsv`) and the points with
   the markers the gate searches for (`points-LN.tsv`). The brief, with the
   formats, is [INVENTORY.md](src/lib/course/INVENTORY.md). They stay in
   `research/`, which is git-ignored: they transcribe the book. A1's are in
   `research/comparison/kk1/`; A2's and B1's in `research/inventory/a2/` and
   `research/inventory/b1/`. The B1 book is bound with lesson 6 before lesson 5,
   against its contents; B1's units follow the contents, since lesson 6 uses
   lesson 5's genitive plural throughout.
2. **The level's checklist**, from outside the book: what CEFR's
   self-assessment grid and the Slovak minimum (Kvapil et al. 2018) require at
   this level, item by item, in `src/lib/course/levels/<level>.ts`
   ([A1's](src/lib/course/levels/a1.ts); committed, since it's our summary of
   public standards). Both editions of the A1
   book leave out the compound future and barely touch health; only an outside
   list shows that. The same file lists the level's everyday **word fields**
   (core words only) and maps textbook lessons to units.
3. **A unit for everything**: each checklist item and field gets the unit that
   will teach it (`in: ["u4"]`), so no item is left for "some unit" to pick up.

Each unit writer then gets the lesson's inventory and the checklist items
placed in the unit.

## 2. Write the unit

One file per unit, `src/lib/course/units/unitN.ts`, in English and Slovak only.
[AUTHORING.md](src/lib/course/AUTHORING.md) has the rules: lessons in the book's
order, a review lesson last, 10–18 exercises a lesson, introduce before testing, the exercise
types and how grammar cards are written. The types are in
[types.ts](src/lib/course/types.ts).

Write from the lesson's inventory (stage 1): its functions and situations, its
everyday words as well as its topic, and the checklist items placed in this
unit. Stage 3 measures all three.

Don't write spelling cards (stage 6 places them) or dictionary entries (built
automatically).

**Name each new exercise**: every exercise has an `id`, unique in its lesson
(`dobry-den`, `choice-dovidenia`), which translation keys, `ref`s, pictures and
spelling cards point at, so exercises can be added, removed and reordered without
shifting anything. Write exercises without one and run `npm run course:ids`, which
fills in ids and never changes existing ones (AUTHORING.md, "Exercise ids").

**Tag each new review word** in [lexicon.ts](src/lib/course/lexicon.ts): every
intro card of up to three words (not a list) is a review word, keyed by its Slovak
in lowercase without final punctuation; a card that teaches several words at once
("chlieb a maslo", "víno, pivo a džús") names each in its `words`, and each of
those is a review word instead (AUTHORING.md, the `intro` row). Give its part of speech (a noun phrase is a
noun; a greeting, question or sentence is an `expression`), a noun's gender (and
`plural` for words like "noviny"), a topic from the list there, and the register
where Slovak marks it (ty forms and "Ahoj" informal, vy forms and "Dobrý deň"
polite). Word review picks wrong options by these tags, and they're the course's
record of what each word is, for anything built on it later. Stage 3 fails on a
review word without tags and warns when tags disagree with the card ("to …" for a
verb, end punctuation for an expression). A new topic goes into the `Topic` list.
A single noun's card also shows its gender ("feminine", "plural only") from these
tags, so a wrong gender tag is a mistake learners see.

**Give person cards their other gender**: a card about a person whose Slovak form
depends on gender gets `otherGender: { sk, gender }`, the form for the other gender.
That covers jobs (`čašník` → `čašníčka`) and phrases said by or to a woman or a man
(`Som chorá.` → `Som chorý.`). The card shows it as "For a woman: čašníčka". Skip
cards that already give both forms ("Slovák, Slovenka"), and don't repeat it in the
`note`. It's text only, with no audio. AUTHORING.md has the details (`intro`).

**Explain the multiple-choice answers**: give each `choice` and `fill` whose
answer can be reasoned out (not a pure vocabulary check) a `why`, and a `ref` to
the grammar card it rests on; give each word-order exercise with a Slovak answer
`traps` for its wrong tiles. All as in AUTHORING.md, "Explanations after a wrong
answer".

### Writing practice (tentative)

> **Tentative.** This is an experiment from October 2026 and may be reverted (tag
> `pre-writing-practice`; see [DEBT.md](DEBT.md)). Write new units this way while it
> stands, but expect the rules below to change.

Most of the writing (typing Slovak) happens in one lesson per unit, kept apart
from the lessons that present and drill words and grammar:

- **The writing lesson**: `kind: "writing"`, id `uN-pisanie`, title "Píšeme"
  ("Written practice"), placed **just before the unit's review lesson**. It holds
  only two kinds of exercise:
  - **Memorize rounds**: up to five bare stubs, `{ id: "memorize-1", type: "memorize" }`.
    Each is dealt words when the lesson starts (see [Automatic](#automatic)): about
    the same typing every round, 36 letters or so, so 2–5 words, more short ones
    ("byt") or fewer long ones ("Koľko máš rokov?"). The learner studies them and
    presses "I'm ready"; the rows blur and clear with the meanings in a new order and
    a box for each word, typed from its meaning. Only letter-perfect words count,
    accents included; the score is the share of words right. A missed round comes
    back once at the end.
  - **The unit's dictations** (`listen`): one after the second round, the rest at
    the back, using the words the rounds practised.
- **Standard lessons keep very few dictations**: two in unit 1 and one in every
  later unit. A1's units 1–2 build theirs from tiles (`distractors`), so nothing is
  typed in their lessons ([AUTHORING.md](src/lib/course/AUTHORING.md), "How much
  typing"). A new dictation goes into the writing lesson, not a standard one. Only
  the typed ones get spelling cards (stage 6), about two dozen across the course.
- **Optional on the path**: a writing lesson opens once the learner reaches it, and
  never locks what follows. Unit completion, the course percentage and word review's
  unlock after unit 1 all leave it out.
- **Nothing new to write or generate**: the words come from the unit's intro cards
  and the dictations are ordinary `listen` exercises with their usual audio. Only
  the lesson's title is new text for stage 5.

Stage 3 enforces the shape: a writing lesson holds memorize rounds (at least one)
and dictations only, and memorize rounds appear nowhere else.

### Graded reading

> **Tentative.** A design from October 2026. The 150 texts of units 1–10 are
> approved and live since 9 November 2026: A1's forty (four a unit), A2's fifty
> (five a unit) and B1's sixty (six a unit). The only drafts left are the sixteen
> lessons of A2's unit 11, four of them texts. Expect the rules below to change.

The textbook ends most lessons with a text to read and questions about it
("Čítajte a odpovedajte": A1 lesson 7 has a singer's day and ten yes/no items).
The course had nothing like it: every exercise is one sentence. The book's texts
can't be copied, and there are no openly licensed graded Slovak readers to use
(StoryWeaver has three children's stories), so we write our own: from words the
course has already taught, and words of the book's glossaries, highlighted with
their meaning.

**The exercise**, `read` ([types.ts](src/lib/course/types.ts)):

- **A short text** in Slovak, a sentence per item of `text`, with an
  optional Slovak `title`. Slovko's own cast (A2 and B1: their storylines,
  `research/a2-plan/story.md` and `research/b1-plan/story.md`). The book's
  reading task tells you what *kind* of text fits (a day told in the first
  person, a note, an ad), never its content.
- **3–6 questions** in the learner's language, in the order the text answers
  them: yes or no (`answer: true` or `false`), or with 2–4 `options` (`answer`, the
  right one's index). Each names the `sentence` that answers it (its index in
  `text`, from 0), or the sentences, in order, when its answer joins them
  (`sentence: [2, 6]`); it goes in the text's order by the last of them. Mix the
  two kinds, and both yes and no.
- **A dialogue** names who says each sentence in `speakers`, in step with `text`
  ("Lucia", or null for the narrator's line). Each change of speaker starts a new
  paragraph with the name before it, like a play, and the sentences go without
  quotes or "hovorí": „Kto je to?“ hovorí Lucia becomes *Lucia:* Kto je to? Use it
  for a conversation (Emma's family photos, Marek showing his flat), not for one
  quoted line in a story. Names aren't voiced.
- **Voices and listening.** Every speaker is in the cast,
  [cast.ts](src/lib/course/cast.ts) (`validate:course` names one missing): a man's and
  the narrator's lines are said in the course voice, a woman's in one of two women's
  voices (the owner's picks, 2026-11-03): Emma always in the second (the mocks'), Lucia
  always in the third, any other woman in the one her dialogue leaves free. So two
  women sound different, unless three talk; two men sound alike. In every course a
  dialogue whose speakers use two voices or more is **heard first**: its text stays
  hidden until the answers are checked, or until the learner shows it with the hint
  button ("Show text"; `heard`, set as the course loads), and the lesson is played and
  shown on the path as a listening lesson (`kind: "listening"`, an ear; it stays
  `kind: "reading"` in the unit file). A dialogue of written messages (a group chat, a
  message and a note, a postcard, reviews) is marked `written: true` on its `read`
  and stays a reading. The voices themselves: stage 9, "The voices". Those dialogues
  are the course's listening practice for the exams, so a dialogue written to be heard
  isn't two men, and its questions don't turn on telling two same-voiced speakers
  apart.
- **New words**: every word the course hasn't taught by then is listed in
  `glosses`, as the text has it ("nezvonil"), with its meaning in our own words.
- **On screen** (`ReadView` in [exercises.tsx](src/components/lesson/exercises.tsx)):
  the text in a card, the questions under it. Tapping a sentence plays it;
  "Listen" plays the title and every sentence in turn, marking the one being read.
  Options are shuffled (yes stays before no); Check needs every question answered.
  A glossed word is highlighted, and its meaning shows above it on hover, or on a
  tap or Tab (a tap on it shows the meaning instead of playing the sentence).
- **Graded like choice**: right only when every answer is, and the footer says
  "4 of 6 right". After Check each question shows its right option, and the
  sentences that answer a missed one are marked with the question's number, an
  explanation that needs no translating. A miss comes back at the end of the
  lesson, like any mistake.
- **Audio**: one phrase clip per sentence, voiced in stage 9 like any other
  sentence. "Listen" plays the clips in turn rather
  than one clip of the whole text, so a single sentence can be heard again.

**Each text is a lesson of its own** (the owner's call): `kind: "reading"`, one
`read` exercise and nothing else. Its id is the unit and `citanie-` with a name
(`u7-citanie-budik`), its `title` the text's Slovak title, its `titleEn` that in
English. On the path it shows a page icon and "Reading". It isn't optional, unlike
the writing lesson: it counts towards the unit and the course like any lesson, so
every learner reads (A1's can-do list asks for it).

**How many, and where.** Reading is fun, learners feel they are doing something
with what they learned, and it spaces out the grammar and word lessons, so a unit
has several texts: four in an A1 unit, five in an A2 unit, six in a B1 unit,
counting the ones already there (the owner's targets, 29 October 2026). The first
texts came two a unit (one in A1's unit 2, none in its unit 1), one around the
middle and one just before the review; they keep their places, and the new ones go
between them.

- **Spread through the unit**, not bunched: lessons between any two readings, the
  first not before the unit's first lesson, the review lesson still last.
- **A story text goes right after the lesson that holds its plot point**, never
  before it. An everyday text goes after the lesson whose situation it reads (the
  menu after the restaurant lesson).
- **When the plot runs short.** A1 has no storyline, only its cast's scattered
  facts, and A2's (`research/a2-plan/story.md`) has two or three events a unit (the
  cake thief and the skating in u2, Marek's fall and Emma's cold in u5…). Stretch it
  before padding it: a side character's day (pán Kováč, Martina, Veronika), a scene
  the course showed, told by someone else in it, the days between two plot points.
  Where it doesn't stretch, write a text less tied to the cast, in the unit's world:
  an everyday text of the kind the level reads (A1: a menu, a notice, a shop ad, a
  timetable, a short CV, a postcard, a message; later also letters, articles,
  interviews, posts, programmes) or a short story about other people in the unit's
  situation. Never invent plot the storyline doesn't have to fill a slot.

**Choosing and shaping a text** (partly from how Mistrík's *Basic Slovak*, 1989, grows
its reading; notes in `research/basic-slovak/NOTES.md`, local):

- Pick the kind of text whose situation makes the unit's new form the natural way to
  speak: the past in a message about yesterday or a letter, the future in plans or an
  invitation, the imperative in a notice or instructions, comparison in choosing
  between offers, numbers in a timetable or a quiz.
- Pair a unit's texts so they recycle words: a sequel (the visit after the call that
  set it up), a routine told again in a new tense, an event seen by someone else.
- Grow what a text does, not its size: A1 says one thing a sentence, concrete and
  present; A2 joins sentences with the connectors it has taught and moves in time
  (letters home, plans, a call and then the meeting); B1 holds a text together by an
  argument or a change, and gives every opinion a speaker (a column, a post with
  comments, a complaint, an interview), never a faceless essay.
- Mix kinds and sizes in a unit, and frame a dialogue with a line on who is talking,
  where and why.
- Gloss words that come back (the unit's later lessons or the next unit teach them) or
  that a known root or an international form makes guessable, not one-off words.
- Each sentence is voiced on its own, so it sounds natural heard alone.

**What a text may tell.** Only what the course has shown by its place: events of
earlier lessons and units, never one still to come, not even later in the same
unit. A midpoint text knows half the unit's story. A2's order is story.md's; A1's
facts are listed by lesson in `research/a1-digest/cast.md`. The gate can't see
this: the writer keeps to it and the second reader checks it.

**Questions that need the text.** A story retells what the course has shown, so a
learner who remembers the lessons can answer without reading. Give each story at
least one detail the course hasn't stated (Emma speaks a little Slovak, which room
of Marek's flat is small, how Emma and Lucia get home) and ask about it, and don't
ask what the title says. A wrong option is wrong by the text, not just missing
from it: "the cake" is no wrong answer to "what costs two euros?" when the text
never prices the cake. A place the course pictures (the dorm room, Marek's flat)
is laid out as in its picture (`illustrations/README.md`). An invented detail is
small and contradicts nothing: not the cast's facts, a later lesson, or the next
course's story (an A1 text leaves Emma's internship search open, because A2
settles it).

**Questions that need understanding (A2, B1).** A question answered by finding the
one sentence that holds its key word checks recognition, not reading. That suits
A1. From A2 on, a question is never that (the owner's rule, 29 October 2026): each
one needs what different parts of the text say, put together, as far as the level
allows. An A2 question joins two or three sentences in one step; a B1 question may
take a paragraph or the whole text (the point of a message, how a view changes). The
kinds of question:

- a cause told in one place and its result in another;
- a time or an order worked out from two sentences (who got there last, how long
  the desk was empty);
- a feeling or an attitude shown by what someone does or says, not named;
- a change: a plan that moves, a guess that turns out wrong (the dog's "brown
  head" was cake);
- the point of a message, or who a part of it is for (why Lucia writes to the
  group, which star sign is told to save money);
- a contrast between two people or two moments.

- which of several things fits what another part says (of three flats in the ads,
  the one for someone with a dog and little money).

From the text alone: two careful readers give the same answer without knowledge
from outside the text and without a "probably", and each wrong option is wrong by
the text. The difficulty is in joining or understanding, never in a trick of
wording or a riddle. So pick an A2 or B1 text that has such points to ask about: a
day told in order still has a cause, a time worked out, a change of plan; a page of
ads has offers to match against what someone needs. A question that joins
sentences names them all (`sentence: [2, 6]`), and none names one sentence alone.
The forty A2 and B1 texts written before this rule were reworked to it on 30
October 2026 (A2's and B1's texts, below).

Extra practice can later offer the same texts again to reread, with nothing new
to write.

**What a text may use.** The words the course has taught before the reading
lesson's place (a midpoint text: the first half of its unit), and, as an
extended vocabulary, the book's glossary words of the unit's book lesson and the
earlier ones (an A2 text: all of A1's too; a B1 text: A1's and A2's), glossed.
The glossaries are the inventories' `glossary-LN.tsv` (stage 1; A1's in
`research/comparison/kk1/`, A2's and B1's in `research/inventory/a2/` and
`research/inventory/b1/`), local only. Only their Slovak guides the
writer: the book's English glosses never go into the course, so each meaning is
written afresh, and the text itself is ours, never the book's. Keep the new words
few (a handful a text), so the text stays readable: at least 80 % of a text's
words are ones the course taught before it (the owner's figure). A1 has the fewest
words to build from and leans on glosses most.

Stage 3's coverage gate checks it: `npm run -s course:coverage -- u7` (A2's
`-- a2 u7`, B1's `-- b1 u7`: `-- a2-u7` alone checks A1), part 5,
takes every word of each text and looks for it in the course's Slovak before the
text (earlier lessons, the exercises before it in its lesson, earlier courses for
A2 and B1). Another form of a taught word counts as taught, looked up in the course's word
table (`src/lib/course/morphology/`: every form of every word the course uses, made
from a few principal parts; the design is in
[WORD-FORMS.md](src/lib/course/WORD-FORMS.md)): múzea is múzeum, bolela is bolieť, nemám is mať,
najlepší is dobrý, and an adverb is its adjective (pomaly, pomalý). Letters alone
don't count, so these are new words: one made from another (študentka, študentskú;
a participle, a verbal noun, a possessive, shown "from X"), an unrelated one (veľký,
veľmi; cesto, cestuje). A form with two readings (je: byť or jesť) is taught when
either was; a taught form adds only its usual reading (`morphology/data/homographs.ts`;
`--detail` says when a text needed the other). A word the table doesn't know falls
back to the old letter matcher, marked "unverified": add it to the table (`npm run -s
morph:check -- --unknown` lists them). It flags a word that isn't taught and isn't
glossed (one only mentioned in a note, like obedujem in u7-l3, counts as not taught),
a glossed word the course taught in that very form (it isn't new), a glossed new
word in no glossary up to the unit (where a word made from a glossary word counts:
plávanie, plávať), and a text where under 80 % of its words are taught before it.
It counts distinct words of two letters or more, leaving out little ones (a, v, na,
je, sa, to…), and prints the count on the text's line ("31 words, 28 taught
before it"). A word taught only in another form may still be glossed: the gate
lists it as "glossed: X (Y taught before)", and the writer decides. Fix a flag by
rephrasing, glossing, or teaching the word first. Without the local inventory it still checks taught and glossed,
and says it skipped the glossary. The gate can't see grammar: use only forms the
unit and earlier ones drill, in the course's own phrasing (*na* internáte, as
u3-l1 has it, not *v* internáte). A text teaches nothing, so the gate counts none
of its words as taught.

**Translation.** The text stays Slovak and has no translation: understanding it is
the exercise. The questions and options go into the catalogs like any English
field (`u7-citanie-budik.read-lucia-a-budik.questions`, and `…questions.1.options` for question 1's
options, counting from 0), and so do the new words' meanings
(`…glosses`); `npm run i18n:sync` adds them for uk, ru, uz and ka. A translated
question mustn't quote the text's Slovak.

**Drafts.** A new reading lesson is written with `draft: true` (on the lesson)
until the owner approves it. Only dev-mode accounts see it on the path and play it
(it's optional for them, like a writing lesson); for everyone else it isn't there,
its URL leads back to the path, and it counts towards no one's progress. A plain
`generate:audio` run skips it; reading texts are voiced in one batch instead,
drafts included: `npm run generate:audio -- --readings` (and `--course a2`), which
makes only the missing clips; women's lines of dialogues also need
`--readings --voice second` and `--readings --voice third` (per course), and until
then play in another voice. A whole draft lesson (A2 unit 11 while it's drafts) is
voiced the same way with `--drafts` (its texts, a single word said on its own; its
word tiles come with a plain run's tiles step, which includes drafts). The TTS route plays a draft's clips from the cache but
never voices one live, so a sentence written or changed since the last batch reads
in the browser's voice until the next. Approving a text: remove `draft`.

**Checks** (`validate:course`): a reading lesson holds one `read` exercise and
nothing else, and texts are in no other lesson (a reading lesson is exempt from
the length and mix rules); at least three sentences, 3–6 questions, each pointing at a
sentence of the text, 2–4 unique options with the answer among them or a true or
false answer; each glossed word a word of the text, once, with a meaning. Hints
when a sentence passes 100 characters, the questions go back in the text, or every
yes/no answer is the same.

**Second reader.** Before texts ship, someone who didn't write them reads them all,
with each unit's Slovak in course order, A1's `cast.md` and A2's or B1's `story.md`.
They check the Slovak itself, and every form against the lesson that teaches it,
since the gate checks words, not grammar (no locative before A1's u8-l5, no past
before u7-l5, no budem before u10-budem). They check that each question has one
right answer, in the sentence it names, the plot against each text's place, and
the glosses. On A1's sixteen it found no wrong Slovak and no early form, and caught
a text whose yes/no answers were all no, a room laid out against its picture, a
menu that read as one main course, and questions the lessons alone answered.

**A1's texts.** The prototype is `u7-citanie-budik`, "Lucia a budík", Lucia's day
(8 sentences, 6 questions, 31 words: 28 taught by unit 7, and väčšinou, budík and
nezvonil from the book's lesson 7 glossary, glossed), between the writing lesson
and the review. It has been open to every learner since 17 October 2026 (the
owner's call), and has had its clips since that day's reading batch. The other
sixteen were written the same day as drafts, translated, and checked by the gate
and a second reader:

| Unit | Around the middle: an everyday text | At the end: a story |
| --- | --- | --- |
| 2 | (one text only) | Ja som Lucia: Lucia introduces herself |
| 3 | Vitajte na internáte!: the dorm's notice (after u3-l3) | Marekov byt: Emma and Lucia at Marek's new flat |
| 4 | Naše mesto: a town leaflet (after u4-l4) | Emmina rodina: Emma's family photos |
| 5 | Všetko je lacné!: a clothes-shop sale (after u5-l3) | Oslava: Lucia's party |
| 6 | Dnes varíme: a restaurant's menu board (after u6-l3) | Ideme na večeru: Tomáš takes Emma and Lucia to dinner |
| 7 | Pre študentov: a notice of class changes (after u7-l3) | Lucia a budík (the prototype) |
| 8 | Stáž: an internship ad (after u8-rok) | Emma má pohovor: Emma's interview |
| 9 | Pozvánka: a conference invitation (after u9-l2) | Emma na konferencii: the conference, ill on day two |
| 10 | Inzeráty: small ads (after u10-l2) | Cez víkend: Lucia in the paper, weekend plans |

On 29 October 2026 twenty-three more were added the same way, to four a unit
(unit 1 got its first four), each after the lesson whose words and plot it needs,
between the older two; then two second readers and translation:

| Unit | New texts (after which lesson) |
| --- | --- |
| 1 | Ráno a večer: Emma and pán Kováč, morning and evening (u1-l2); Teší ma!: Emma meets Tomáš (u1-l3); Ahojte!: ty with friends, vy with pani Horváthová (u1-l4); Ďakujem pekne!: Emma's note to pán Kováč (u1-pisanie) |
| 2 | Kto je to?: who's who in a group (u2-l3); To je Marek: Lucia introduces her brother (u2-l6); Telefónne číslo: a phone call (u2-telefon) |
| 3 | Pán Kováč: the porter on himself and the dorm (u3-aky-je); Nová lampa: the porter brings a lamp (u3-l6) |
| 4 | Kaviareň: Lucia's message with the way to a café (u4-l2); Som kuchár: Marek's restaurant (u4-l5) |
| 5 | Čo potrebujeme?: the party shopping list (u5-obchod); Darček: choosing Lucia's present (u5-mam-rad) |
| 6 | Pán Kováč a čašník: pán Kováč orders lunch (u6-l2); Reštaurácia Pod hradom: a guest's review (u6-l5) |
| 7 | Prepáčte!: Emma will be late (u7-l2); Dobré ráno, pán Kováč!: his birthday, in the past (u7-l5) |
| 8 | Ideme na tenis?: Marek and Tomáš fix a day (u8-l2); Na technickom oddelení: Tomáš works from home on Fridays (u8-l6) |
| 9 | Čo vás bolí?: pani Horváthová at the doctor's (u9-lekar); E-mail pre Tomáša: a file that won't open (u9-l3) |
| 10 | Koncert na námestí: a news item (u10-l1); Milí študenti: the teacher's e-mail, plans with budem (u10-budem) |

Unit 1's lessons are set phrases with hardly a verb, so its texts are short
exchanges and a note made of them, each with a question the lessons alone don't
answer (who apologises, who already knew whom, ty or vy). The second readers found
no wrong Slovak and no early form; they caught questions the title or the lessons
answered, a shopping list against u5-l1's fridge, "tiež" in a no-sentence (the course
teaches it only in yes-sentences), a second self-introduction too close to Lucia's,
and two readings titled like the lesson before them.

**A2's texts** were written on 17 October 2026 the same way, as drafts: writers
briefed with each unit's lessons, its story events (`story.md`), the kind of text
its book lesson reads and the glossary words it may use, each running part 5 of
the gate until it was clean; then two second readers, then translation (stage 5).
All but the horoscope tell the storyline's events (two of them as an e-mail and a
group chat), and nine are dialogues:

| Unit | Around the middle | At the end |
| --- | --- | --- |
| 1 | Na prestávke: Martina interviews Emma for the student radio (after a2-u1-l6) | Kvíz o Slovensku: the quiz evening |
| 2 | Na zimnom štadióne: Emma's first skating (after a2-u2-l6) | Prázdna krabica: the cake thief found |
| 3 | Prvý večer v Žiline: arriving at Lucia's family (after a2-u3-navsteva) | E-mail Tomášovi: Christmas and Silvester, by e-mail |
| 4 | Zajtra letím domov: packing for Dublin (after a2-u4-l10) | Dlhá cesta domov: a late flight, a lost suitcase |
| 5 | Čaj s medom: Emma's sore throat, the doctor, the pharmacy (after a2-u5-l6) | Návšteva u Mareka: Marek with his arm in plaster |
| 6 | Môj prvý deň: Emma's first day at reception (after a2-u6-l7) | Stretneme sa?: a group chat arranging a meeting |
| 7 | Sobota v Tatrách: the hike to the waterfalls (after a2-u7-l9) | Ako bolo na výlete?: Emma tells pán Kováč about the trip |
| 8 | Piatok a sobota pri jazere: the festival's first days, the storm (after a2-u8-l7) | Nedeľa v stane: a board game in the rain |
| 9 | V zoo a v cirkuse: Liam and Sarah's outings (after a2-u9-l6) | Večera u Mareka: the romantic dinner |
| 10 | Horoskop na budúci týždeň: a magazine horoscope (after a2-u10-l9) | Staré fotky: the year in photos |

Unit 5's first text sits about a third of the way in, after the last lesson of
Emma's cold; the unit's second half is Marek's arm and the genitive, which the end
text uses. The second readers found no wrong plot and no wrong answer, and caught
two forms the course doesn't teach (na seba, nežite), wrong options the text didn't
rule out (where Emma slept, who had looked forward to a concert), a present tense
slipping into past stories, an unsigned e-mail whose questions named its writer,
and a sentence that let another flight read as Emma's. Their questions were then
almost all one-sentence lookups, so a second pass reworked them to "Questions that
need understanding": about two or three a text now join sentences, the horoscope
fewest. A blind solver, given the texts and shuffled options without the key,
answered all 120 as the key does; the questions it found disputable were fixed (a
call that read as two calls, a text message not said to be sent, a win count that
didn't rule out the other player, two times counted from different moments). On
30 October 2026 a third pass brought them under the stricter rule: 68 of their 120
questions had still named one sentence, and some that named two were a lookup all
the same (a dialogue's question line and the answer line that alone answers it).
23 stayed word for word; the rest were rewritten, or dropped where the text offered
no honest join, leaving 95, four to six a text. The
owner reads them in dev mode; approved texts lose `draft`. A1's and A2's reading
texts were voiced in one `--readings` batch the same day (475 clips, about 18,000
characters), drafts included.

On 29 and 30 October 2026 thirty more were added, three a unit, to five a unit,
under the stricter question rule (every question joins two or three sentences):

| Unit | New texts (after which lesson) |
| --- | --- |
| 1 | Nová spolužiačka: Kristína's e-mail to her mum (l2); Druhé kolo: the team's table in round two (l9); Pozeráte kvízové relácie?: Martina's radio poll (l12) |
| 2 | Máš v sobotu čas?: a call that moves a plan (l3); Víkend v meste: a weekend poster (l8); Večer na vrátnici: pán Kováč's stamps (l11) |
| 3 | Na nákupe: Christmas shopping (najlepsi); List Ježiškovi: Samko's letter (stedry-vecer); Veselé Vianoce, mama!: Emma's call home (pocity) |
| 4 | Sme späť: Lucia's e-mail to her mum (l5); Tomášov týždeň: his commute from Košice (l12); Ahoj z Dublinu!: a call from Dublin (l16) |
| 5 | Volá Tomáš: Marek's fall, by phone (l8); List od babky: babka Helena's letter (l13); Pre pacientov: the surgery's notice (l17) |
| 6 | Telefonát z vlaku: Tomáš calls before Emma's first day (l3); Mail od Petry: covering reception (l12); List do Dublinu: Emma's letter home (l15) |
| 7 | Večer v Žiline: the castle surprise, told at home (l4); Sobota pani Sokolovej: the guesthouse's day (l11); Pohľadnica pre Samka: Lucia's postcard (l15) |
| 8 | Mail od Lucie: what to pack (l4); Gumené čižmy: after the storm (l9); Rozhovor so speváčkou: a radio interview (l12) |
| 9 | Pohľadnica z Bratislavy: Sarah's postcard (l3); Recept od babky: the cake recipe (l11); Je všetko pripravené?: Marek and Lucia's chat (l14) |
| 10 | Bývanie pre študentov: flat ads, one of them B1's flat (l5); Dve ženy, dva názory: a survey (l11); Írka v Bratislave: Lucia's article on Emma (l13) |

Unit 5's lessons 1–6 tell one story that its tea text tells whole, so its new texts
are all in the second half. The second readers found no wrong Slovak; they caught
forms before their lesson (svoj, an imperative, "Sarah" before u9), questions one
sentence answered or that leaned on a "probably", a time that clashed with Tomáš's
train in another text, and present-tense frames slipping into the past. Two older
texts lost the gate's last flags: "Okolo jedenástej" (an hour no lesson teaches) is
"Potom", and the clowns no longer "žartovali" (untaught, in no glossary).

**B1's texts** were written on 23 October 2026 the same way, as drafts, two a unit,
then read by a second reader (one for units 1–5, one for 6–10) and translated.
They are longer than A2's (18–29 sentences) and take the kinds of text the book's
lessons read: e-mails and letters, articles and interviews in Bodka (Lucia's
student magazine), two posts with friends' comments, a news report, an election
leaflet. Three are dialogues:

| Unit | Around the middle | At the end |
| --- | --- | --- |
| 1 | Čo po promócii?: Lucia interviews Martina after her graduation (after b1-u1-l12) | E-mail Martine: Emma's new job as Hudák's assistant |
| 2 | Víkend na dedine: Emma writes to Tomáš about All Saints' Day at ujo Pavol's (after b1-u2-l10) | Kúpiť, či prenajať?: Lucia's article on how three friends found a home |
| 3 | Náš prvý večierok: the first party in Emma and Lucia's flat (after b1-u3-hravali) | List z Dublinu: Emma's Christmas letter to pani Bednárová |
| 4 | Drez, horoskop a šišky: Lucia's weekend: the sink, the horoscope vote, the last doughnut (after b1-u4-treba) | Konečne naživo: Tomáš tells Emma about his blind date with Bara |
| 5 | Sobota na Chlebe: Bara's first hike, in white trainers (after b1-u5-l10) | Ako to dopadlo: Veronika's complaint to the travel agency pays off |
| 6 | Môj prvý e-mail: pani Bednárová's first e-mail, to Emma (after b1-u6-l7) | Čo ďalej?: Lucia's article: Emma takes the contract, Marek starts his bistro |
| 7 | Ľudia, ktorých poznáme: Bodka on Lucia's first exhibition (after b1-u7-l11) | Pred javiskom: Lucia interviews Bara after a ballet premiere |
| 8 | Za polovicu ceny: Marek and a fake e-shop's coffee machine (after b1-u8-l8) | Bicykle sa vracajú majiteľom: a news report on the bike thief's arrest |
| 9 | Vážení voliči: ujo Pavol's election leaflet (after b1-u9-l13) | Sedem hlasov: Emma tells Martina how ujo Pavol won by seven votes |
| 10 | Walshovci na Slovensku: Emma's family in Levoča, Spiš and Bojnice (after b1-u10-l14) | Môj slovenský rok: Emma's year of Slovak holidays, for new foreign students |

Both second readers changed no English, so the translations stood. They fixed
Slovak that came before its lesson (a perfective present for a habit, numbers
unit 10 teaches) and a plot detail the lessons tell otherwise. They were voiced with
the rest of B1's audio on 27 October.

On 30 October 2026 their questions were reworked to "Questions that need
understanding", like A2's older twenty: 46 of 118 had named one sentence; 28 stayed
word for word, and every text now has five or six that draw on a paragraph or the
whole text, at least one on its point or on a change across it (107 in all). Blind
solvers, given the forty reworked texts and shuffled options without the key,
answered every question they saw as the key does, twice over for the texts changed
after the first pass. What they still found to be one sentence's lookup (a reason told in
the very next line, a feeling named where it is shown), a time read from a month
with no year, a narrator the text never names, and options that overstated the text
were rewritten. A cause in one sentence and its result in the next ("preto") stays:
it is the first kind of joining above.

On 30 October 2026 forty more were added, four a unit, to six a unit, every
question drawing on more than one sentence (often a paragraph or the whole text):

| Unit | New texts (after which lesson) |
| --- | --- |
| 1 | Fotky z promócie: Lucia's post with comments (l2); Tri slová: Emma's column on the final year (l7); List do rádia: Martina's cover letter (l16); Prečo práve Emma?: Hudák and Petra at reception (l18) |
| 2 | Obhliadka v Rači: the viewing (l4); Bývanie pre študentov: housing ads and wishes (l8); Správa a lístok: the dripping tap, a message and a note (l13); Odpoveď z Košíc: Tomáš's e-mail (l17) |
| 3 | Ďakujem za sobotu: Petra's thanks for the party (urazit-sa); Kto u vás robí domáce práce?: a Bodka poll (nazory); Na zápase: Samko's match (sport); Najlepší večierok?: the office party by e-mail (co-tym-chces-povedat) |
| 4 | Po nočnej: Veronika's column (l8); Nedeľa v Rači: Tomáš's Sundays then and now (l14); Som proti: Kristína's side of the vote (l17); Víkend v horách: a review of the team-building (l22) |
| 5 | Niečo netypické: at the travel agency (l2); Čo môžem urobiť ja?: Lucia on the planet (l6); Leto v Chorvátsku: a catalogue page with notes (l12); Pohľadnica z hôr: Veronika's postcard (l16) |
| 6 | Recenzie: a shop's reviews and replies (l3); Inštruktor píše: Lucia's driving instructor's blog (l9); Časy sa menia: a doctor and a teacher, then and now (l11); Podnikateľský plán: Marek's bistro plan (l22) |
| 7 | Večer v piatom rade: the premiere from the audience (l6); Cudzinka doma: a film review with comments (l9); List do redakcie: pani Bednárová writes to Bodka (l18); Staré fotky: who's in the photo (l22) |
| 8 | Telefonát do Žiliny: Lucia and her mum (l2); Výpoveď svedkyne: the statement as written (l5); Jeden súd, dva články: a tabloid and a serious report (l11); Starý film, nový divák: Tomáš's film review (l17) |
| 9 | Dve republiky: Emma's seminar handout (l7); Chodíte voliť?: a post with comments (l10); Pri mikrofóne: the candidates on the radio (l16); Oznam o voľbách: polling hours and rules (l18) |
| 10 | Cesta do Žiliny: the Šimkos drive home (l2); Kam na výlet?: a guesthouse's tip sheet (l9); List od babky: babka's recipe for Marek (l16); Aký je typický Slovák?: Emma's column (l21) |

The four second readers found Slovak taught later than its place (všetko, čo; až for
"as many as"; zase for "in turn"; tiež after a negative; smiať sa with the dative),
plot slips across the writers' texts (a viewing dated after an e-mail that already
discusses the mortgage, a post's time of day, a ticket a day out in an e-mail
written the morning after), and
questions that one sentence still answered; they reworked those. The older "Sedem
hlasov" moved its radio interview from Thursday to Wednesday, out of the 48 hours
of election silence.

The new texts of all three courses, and the older sentences changed with them, were
voiced in one `--readings` batch per course on 30 October 2026 at the owner's request
(A1 207 clips, A2 461, B1 751; about 65,000 characters; none failed), so every reading
text, drafts included, now plays from its clips.

Open:
- "Listen" on phones: a browser may refuse a clip started after the one before
  ends rather than by a tap (iOS is the likely one). A tapped sentence always
  plays. If it fails, voice each text as one clip as well.
- Extra practice "Reading", above.
- A listening variant: the text hidden until Check, like `audioOnly` on choice.

## 3. Check it

```bash
npm run -s validate:course -- u3
```

```bash
npx tsc --noEmit
```

`validate:course` catches structure the type checker can't: lesson and exercise
ids, every pointer to an exercise (`ref`s, spelling cards, pictures), answer
indices, tiles, Slovak-only fields, sentence lengths. It must print "✓ no
errors". A capitalised word in the middle of a `listen` sentence must be listed
in [names.ts](src/lib/course/names.ts): names are graded leniently (a misspelt name
is marked yellow, never wrong), so the grader has to know every one.

### The coverage gate

```bash
npm run -s course:coverage -- u3
```

Does the unit teach what its textbook lesson and the level's standards say it
must? [course-coverage.ts](scripts/course-coverage.ts) answers in four parts,
and a fifth checks the unit's reading texts:

1. **Glossary.** The lesson's glossary (`glossary-LN.tsv`) against every word
   the course uses, overall and by everyday field: family, food, shops and
   paying, people, free time, phone and contact, time, health… An entry counts
   when all its words are used somewhere in the course's Slovak, matched by
   stem (prídem counts for prísť). A word that appears only in an English note
   is *mentioned*, not taught, and the output says where.
2. **Core words.** The level's fields (in `levels/<level>.ts`) against the
   whole course, with its four topic fields as controls.

   Parts 1 and 2 also print each count by lemma, from the word table
   ("· lemma 12/15"; `--detail` lists the words the two disagree on), while the
   two are compared; the stem match still decides their flags. The stem match
   errs both ways: noha counts through nohavice, internet through internát,
   lekár through lekárka; leto isn't found in "v lete". Once the lemma count
   replaces it, the A1 numbers below are measured again.
3. **Points.** Each grammar point, situation and function of the lesson
   (`points-LN.tsv`), found when all its markers match. Every miss must be
   decided in stage 4.
4. **Checklist.** Each outside-standard item is placed (`in`), the lessons named
   exist, and its probe matches in them, so the record can't go stale; `open`
   items stay flagged.
5. **Reading texts**. Every word of each text was taught before it,
   or is a book glossary word and glossed (stage 2, "Graded reading").

It exits with code 1 when anything is flagged. Without the local inventory
(`research/` isn't in git) parts 1 and 3 are skipped with a note and the rest
still runs. `-- a2` picks a level, `--detail` lists every miss and every
decision, `--find 'regex'` shows where the course says something, and
`--planned` checks each checklist item against its whole unit, as placed in
stage 1, before its lessons exist (or to backtest an older course).

**Thresholds**, from what the A1 comparison measured on the course before its
fix:

| Check | Flagged when | Why |
| --- | --- | --- |
| A field of core words, whole course | under 70 % | The fields the course had dropped were at 10–59 % (family 2/20, free time 4/15), the fields of its own topics at 80–92 %, an independent course written for full coverage at 94–100 %. 70 % sits in the gap with room either way, and still lets a unit leave out three words in ten for good reasons. |
| A field of one lesson's glossary | under 70 %, from 4 entries | The same line; below 4 entries a single word moves the share by a quarter or more. |
| A textbook point | not found and not decided | One point is one rule or one can-do. A share can't tell a course with A1's gaps from one without: the A1 course found 65 % of its book's points before its fix and 69 % after. The 35 points the fix closed (paying by card, answering the phone, the plural cases…) are what tell them apart. |
| A checklist item | unplaced, unverified or `open` | Every requirement has a lesson, or a reason it hasn't. |
| The glossary overall | never (reported only) | It measures the glossary's size more than the course's choices: the A1 book's lesson 4 has 297 entries, most of them nationalities and jobs. The fields measure the choices. |

What it can't see: whether a matched point is practised or only shown, how much
practice each point gets, and words that no field lists. That's the review's
job (stage 4).

**On A1.** Run on the course as it was before the A1 comparison found its gaps
(git tag `a1-before-additions`, 67 lessons, with `--planned`) and on the course
after the eleven lessons that closed them (88 lessons):

| | Before | After |
| --- | --- | --- |
| Glossary words taught (not gated) | 34 % | 39 % |
| Core-word fields under 70 % | 11 of 11 everyday fields; controls pass | 5: people around you 1/7, food 15/24, shops and paying 10/16, clothes 5/14, countries 9/15 |
| Lesson glossary fields under 70 % | 13 | 6 |
| Checklist | 30 of 48 covered, 12 failing: family, shopping, free time, telephoning, the three plural cases, the compound future, health… | 41 covered, 0 failing, 7 open (all listed as open in the comparison) |
| Textbook points found | 507 of 780 (65 %) | 542 (69 %), none lost |

It reproduces the comparison's numbers exactly (34 % of the glossaries, family
2/20, food 8/24, shops 6/16) and flags every gap the comparison ranked. On the
current course what's left is what the comparison still lists as open (clothes,
the neighbouring countries, letter formulas, the adverbs určite/možno/asi, the
instrumental of tools) and words the eleven lessons put only in an English note
(pokladňa, potraviny, drogéria, pomaranč). The coverage review (stage 4a) of the
238 points still unfound: 40 taught in other words, 49 book scenes proposed as
skips, and 149 real gaps, 6 of them high and 43 medium. Most of those the
comparison never saw: "Čo je to?", "Ja tiež", prečo and pretože, "Môžete mi
pomôcť?", "Dobre." as a reply, mať + infinitive (the six high ones were added
to u2-l3, u2-l4, u2-l5, u6-l6 and u7-l4 the same day). Its spot checks of found points
turned up 35 more that the markers matched but the course doesn't teach (a word
in a note, half a function), so "found" is optimistic: the review is not
optional.

## 4. Review

### 4a. Coverage review, each unit

One skeptical reader per draft unit, who didn't write it, reads it against its
inventory, the gate's run on it and the checklist items placed in it. Every
flag is classified (a real gap, taught under another form, not for this
level, a false find), and the reader looks for what the gate can't see: a
function only mentioned in a note, half a function (answering the phone but not
ending the call), everyday words no field lists, a grammar point with two
drills where the others get eight. One pass, not a second course: the output
is a ranked findings list with the smallest fix for each, and proposed
decisions. The owner picks; fixes are written; decisions go into
`decisions.tsv` next to the inventory; the gate runs again. The brief is
[COVERAGE-REVIEW.md](src/lib/course/COVERAGE-REVIEW.md).

### 4b. Editorial pass, whole course

Units written in parallel don't know about each other: the same word taught twice
as new, a later lesson contradicting an earlier one. One reader goes through the
whole course in order and lists findings without changing anything; the owner
picks which to fix. The brief is
[EDITORIAL-REVIEW.md](src/lib/course/EDITORIAL-REVIEW.md). Worth repeating after
any large batch of new or rewritten lessons.

## 5. Translate

Learners pick English, Ukrainian, Russian, Uzbek or Georgian. English lives in the
unit files; the others live in catalogs, one per unit and language.

```bash
npm run i18n:sync
```

This adds keys for new English text and marks changed English as stale. Fill in
`t` for every new or stale entry, following
[TRANSLATING.md](src/lib/course/TRANSLATING.md) (adapt rather than calque; fixed
spellings for names). Slovak text is never translated. Explanations (`why`) aren't
translated either but written afresh for each language's speakers, with the
English only as a pointer to the point being made.

**B1** (October 2026) was translated one agent per language and unit, from a terms
list per language written first (`research/b1-plan/translation-terms-<lang>.md`).
A local helper, `research/b1-plan/tools/tr.ts` (git-ignored with the rest of
`research/`), exports a catalog's missing or stale entries with their Slovak
(`npx tsx research/b1-plan/tools/tr.ts export <lang> <unit>`) and writes the
filled ones back (`import`), so an interrupted catalog resumes where it stopped.
Then one editor per language read all ten catalogs for consistency and added
what they settled to the terms list. About four agents at a time stayed under the
usage limit; ten at once hit it twice.

## 6. Spelling cards

Before a word turns up in a typed sentence ("Type what you hear") in a standard
lesson, the learner types it once on its own, on a spelling card. A1's units 1–2
type nothing, so they get none, and a word shown only there gets its card near
the sentence, as if never shown. Sentences in a
writing lesson don't get cards: its memorize rounds practise the unit's spelling
instead, so only the few dictations left in standard lessons do (tentative: see
stage 2, "Writing practice"). A script places
the cards:

```bash
npm run plan:spelling
```

- One card per word form that typed sentences use, except names and Slovak's
  little words (pronouns, forms of byť, prepositions, conjunctions, question
  words, possessives; [little-words.ts](src/lib/course/little-words.ts)).
- Each card goes 2–5 cards after the word first appears in writing, at least 2
  before the first sentence that needs it, at most 5 cards per lesson. The
  2–5 is a fixed pick per word, so the same course always gets the same plan.
- The plan is [spelling.json](src/lib/course/spelling.json), committed: per lesson,
  each card's word, the exercise it goes `after` (an id; none for the start of the
  lesson) and, for the meaning, the intro card it `gloss`es (`u1-l2#dakujem`).
  Lessons get the cards when the course loads, after translation; a card's id is
  `spell-` and its word.

`validate:course` fails if a typed sentence needs a word that hasn't been spelled
yet: rerun the planner whenever lessons change. New spelling words need audio
(stage 9).

## 7. Illustration plan

Decide which exercises get a picture and what it shows, checked against what the
textbook illustrated. Full rules, the cast's looks and the recurring places are in
[illustrations/README.md](illustrations/README.md).

An intro card's picture also illustrates its word in word review (see
[Automatic](#automatic)), so give short words and phrases a picture where one
fits, and make it show the meaning plainly.

1. List the unit's exercises with their ids:
   ```bash
   npx tsx illustrations/tools/list-exercises.ts . 3
   ```
2. Read the book lesson and note the pictures that show the same situations as
   ours. Write their boxes to `illustrations/plan/book-panels-u3.txt` (committed),
   then cut the crops (git-ignored, `illustrations/book-refs/`):
   ```bash
   sh illustrations/tools/cut-panels.sh 3
   ```
3. Write `illustrations/plan/map-u3.json`: for each exercise that gets a picture
   (keyed `"u3-l1#izba"`, lesson and exercise id), a `picture` description (who, where, doing what; never style) or a `reuse` of
   an earlier picture, and the matching crop if there is one. A crop and its
   picture must show the same situation; describe the scene, never the book's
   drawing.
4. Build the plan, giving the unit's printed-minus-PDF page offset:
   ```bash
   npx tsx illustrations/tools/build-plan.ts . 3 3
   ```
   It writes `illustrations/plan/unit3.json` and checks every crop and reuse.

Which exercises get one: intro cards that can be shown, choice exercises that
describe a situation, and grammar cards only where a scene carries the point.

## 8. Render pictures

**$** About $0.05 a picture (Nano Banana 2.1 at 1K, October 2026). Needs
`GEMINI_API_KEY` in `.env.local`.

```bash
npx tsx illustrations/tools/render-plan.ts --unit 3
```

- The prompt ([gemini.ts](illustrations/tools/gemini.ts)) sends three style
  reference images, the scene, and the looks of every cast member it names. It
  asks for no text in the picture and a vignette on white paper: soft brushy
  edges, nothing touching the border, so pictures blend into the page.
- **The textbook crops never go to the model.** They are only for checking
  coverage in stage 7.
- Renders land in `illustrations/renders/` (git-ignored); the script resumes
  where it stopped. It converts each one to
  `public/illustrations/<lesson>-<exercise id>-<hash>.webp` (the hash changes when
  the picture does, so caches never show an old one) and writes
  [illustrations.json](src/lib/course/illustrations.json) (`"u3-l1#izba"` → picture),
  which the lesson page reads.
- To redo a picture, delete its file in `renders/` and run again. To try prompt
  changes on a few pictures first, use `render-test.ts`; to find pictures whose
  paint runs into the border, `check-edges.ts`.
- Entries whose exercise text changed since the plan are left out until the
  plan is updated (stage 7).

## 9. Record audio

**$** ElevenLabs, charged per character; a unit's new clips are usually a few
thousand characters. Needs `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, the
Supabase keys in `.env.local`, and ffmpeg installed.

```bash
npm run generate:audio -- --dry-run
```

```bash
npm run generate:audio -- --budget 5000
```

Every Slovak text the app can play is pre-generated into Supabase Storage.
Production never generates audio (`TTS_LIVE_GENERATION=false`), so a text without
a clip falls back to the browser's own voice. Run this after any change to Slovak
text, including new spelling cards; it makes only what's missing, so new lessons
get all their clips, word tiles and single words included. Keep a `--budget` on
it (characters, all steps): the missing phrases go first, in course order, so the
earliest units come out whole, and tiles and single words wait until every phrase
is in. Draft reading texts aren't in it: `--readings` voices every reading text,
drafts too, and nothing else (stage 2, "Drafts"). ElevenLabs bills credits, not
characters: B1's first 114,000 characters cost the owner about 45,000 credits
(2026-10-27), so ask for the balance instead of reading it as characters.

### The voices

Three ElevenLabs voices, each chosen by the owner; ids aren't secrets, so the defaults
live in [elevenlabs.ts](src/lib/elevenlabs.ts) (an env variable overrides each):

| Voice | Id (env) | Who speaks in it |
| --- | --- | --- |
| The course voice, a man's | `ELEVENLABS_VOICE_ID` | Everything the course says: cards, sentences, tiles, single words, a reading text's title and narration, men's lines in reading dialogues; the mocks' men and announcements |
| The second voice, a woman's | `9Nd358gE1qQp0pDh8FgP` (`ELEVENLABS_SECOND_VOICE_ID`) | The mocks' women but Lucia (`voice: "second"`); in reading dialogues Emma, any other woman in a dialogue without Emma (the first of two), and a third woman beside Emma and Lucia |
| The third voice, another woman's | `WRDS9wgqjRDxow7GyX3w` (`ELEVENLABS_THIRD_VOICE_ID`) | Lucia, in the mocks too (`voice: "third"`); in reading dialogues also another woman talking with Emma but not Lucia, and the second of two other women |

Who speaks in which voice in a reading dialogue is
[cast.ts](src/lib/course/cast.ts): every speaker's name is listed there
(`validate:course` names one missing), Emma and Lucia always keep their own, and so two
women in one dialogue never sound alike; three women, or two men, still share. History:
the second voice came first, for the mocks' dialogues; one woman's voice for every
woman in the readings was tried and dropped the same day (2026-11-03), since Emma and
Lucia, the pair most dialogues are between, then sounded like one person.

**Voicing.** The course voice's clips come from the runs above. The women's lines of
reading dialogues come from their own batches, per course and voice:

```bash
npm run generate:audio -- --readings --voice second --course a2 --dry-run
```

```bash
npm run generate:audio -- --readings --voice third --course a2
```

The mocks' lines: `--tests` (Model tests, below). Until a woman's line is voiced in her
voice, `/api/tts` plays the other woman's clip or the course voice's, kept an hour.
`--prune` keeps every voice's clips that something still says.

**Changing a voice.** Clips are served as immutable, so a new voice needs its version
bumped (`SECOND_VOICE_VERSION`, `THIRD_VOICE_VERSION` in
[helpers.ts](src/lib/course/helpers.ts)): the URLs change and browsers, the offline
cache and Vercel's CDN fetch the new clips. Then voice again (the cache path includes
the voice id, so nothing is overwritten) and `--prune` the old ones. Moving a speaker
to another voice in `cast.ts` needs only the batch for the voice that gained lines.

### Short words are never voiced on their own

A word voiced alone comes out wrong: je, to, sa, ma, ťa lose a sound, take an odd
tone, or don't even sound Slovak. Cut out of a fluent sentence it's no better: its
first or last sound blends into its neighbour, and the clip loses it. So **every
word the app plays by itself is voiced in a take of several words said one at a
time**, "To… je… naša… kuchyňa…", and cut out at the pauses:

| What plays | Its clip | Made by |
| --- | --- | --- |
| A sentence or phrase (intro card, listen, speak, fill, grammar example, "Prosím?") | voiced as written, one clip per text | the phrases step |
| A word tile, right or wrong, in a word-order exercise with a Slovak answer | from one take of that exercise's tiles: "To… je… naša… kuchyňa… náš… naše…" | [tile-audio.ts](scripts/tile-audio.ts) |
| A single word anywhere else: matching pair, intro card, spelling card, Slovak option, word review | from a take of eight of the course's single words, long and short mixed | [word-audio.ts](scripts/word-audio.ts) |
| v, z, s, k as a tile | nothing: Slovak says them as part of the next word | (`isSilentTile`) |

A "single word" is one word without a "?", "!" or "." after it (`isBareWord`):
"Prosím?" and "Ďakujem." are utterances with a tone of their own and keep their
phrase clips.

**What an author does:** nothing special. Run `generate:audio`; it reports every
word whose clip failed, and those keep playing their phrase clip (the old
problem) until fixed. Listen to a new lesson's tiles and words; in dev mode (an
account with `app_metadata.dev`) each word-order exercise also shows its tiles in
every style compared below.

**When a word sounds wrong** (as "kytica" once came out "kutikva"):
- a single word: `npm run generate:audio -- --words-only --redo kytica` voices it
  in a new take among long words (said, not kept) and replaces its clip if the new
  one passes the checks; then bump `WORD_CLIPS_VERSION`;
- a tile that ran into its neighbour: run with `--revoice` (a new take, paid);
- a tile that failed as "too long" (`--revoice` doesn't retry those): delete its take
  in `takes/` and run `--tiles-only --only <exercise> --seed 5` (a fresh take);
- a tile that passed the checks but sounds wrong: delete its clip in
  `tile-styles/e2/` and its take in `takes/` (paths from `tileCachePath` and
  `takeCachePath` in [tts-cache.ts](src/lib/tts-cache.ts)), run with
  `--only <exercise> --seed 2` (the same words and seed may come out the same),
  and bump `TILE_CLIPS_VERSION`.

A new take can come out wrong too: listen to it before shipping.

### How the takes are cut

1. **The take.** The words go to ElevenLabs'
   `text-to-speech/{voice}/with-timestamps` joined with "… ", which returns the
   audio and each character's start and end. Words are the runs between spaces,
   punctuation dropped (the split `toTiles` makes); a take whose words don't match
   fails. In one Slovak take the voice keeps to Slovak and says short words at
   full length (je, ma, ťa 0.2–0.4 s). A tile take holds the exercise's right and
   wrong tiles alike, so the sound gives no answer away.
2. **The cut.** Between two words the cut goes in the middle of the longest pause
   (50 ms or more below −40 dBFS) between the words' middles. A word with no pause
   on one side ran into its neighbour: it fails and isn't stored. Words that ran
   together get one more take with another seed (tiles: the same words; single
   words: in new takes with each other), and the better result is kept.
3. **The finish.** The silence at a clip's ends is trimmed to a little, 60 ms of
   silence goes first (so the word isn't lost while the audio output wakes up),
   and the ends fade so nothing clicks; 128 kbps MP3.
4. **The checks.** Each clip has a pause on both sides, lasts at least 0.08 s and
   at most 0.6 s longer than its word's timing, and isn't silent (peak above
   −30 dBFS). A clip that fails isn't stored (an older one is removed), and the
   run exits with an error.
5. **Storage.** Tile clips in `tile-styles/e2/`, keyed by exercise
   ("u3-l1#build-kde-je-kupelna"), sentence and tile, so a changed sentence gets
   new clips; their takes in `takes/`. Single-word clips in `words/`, keyed by the
   text; their takes in `word-takes/`, whose timings give their words back. Takes
   are kept, so clips can be cut again without paying twice.
6. **Playing.** A tile asks for `/api/tts?text=je&in=u3-l1%23build-kde-je-kupelna&v=3`,
   a single word for `/api/tts?text=ma&v=1`. The route serves only a tile of that
   exercise, or a word of the course, and falls back to the phrase clip while
   there's none; it never voices or cuts anything itself. The `v` keeps browsers
   from holding old clips: bump `TILE_CLIPS_VERSION` or `WORD_CLIPS_VERSION` in
   [helpers.ts](src/lib/course/helpers.ts) after making clips again. There too,
   `LESSON_TILE_STYLE` (`"e2"`, or null) and `WORD_CLIPS` switch back to the phrase
   clips; those were never overwritten.

Flags:

```bash
npm run generate:audio -- --tiles-only --only u3-,u1-l3#build-volam-sa-tomas --dry-run
```

- `--tiles-only` or `--words-only` runs one step; `--only` takes exercise key
  prefixes (tiles).
- `--budget <characters>` voices nothing more once that many are spent, second
  takes included.
- `--revoice` gives stored tile takes whose words ran together one more take (paid).
- `--seed <n>` voices new takes with another seed (default 1), to redo one.
- `--redo <words>` voices these single words again in new takes (with
  `--words-only`).
- `--recut` cuts every clip again from its stored take, for free, after a change
  to the cutting; then bump the version.
- `--styles` also makes the comparison styles below for dev mode (A to D, free);
  `--styles e1` makes the named ones.
- `--save <dir>` also writes takes and clips there to listen to (keep it outside
  the repo).
- `--prune` also deletes clips and takes nothing uses any more, and the old
  `tiles/`.

Size, for the course as of October 2026:
- **Word tiles:** 151 exercises, 899 tiles, a take each, 6,303 characters with
  second takes. 16 takes ran words together; 15 came out clean the second time.
  "Dám… si…" (u6-l7) is said as the phrase "Dám si" both times, so those two tiles
  play the words' phrase clips, and every run reports them as failed: expected.
- **Single words:** 246, 31 takes, 1,982 characters; 4 words needed a second take.
  Redone by ear: kytica.

### How we got here: the styles compared

| | What | Made with |
| --- | --- | --- |
| A | Cut from a take of the answer sentence, as said | `--styles` (free) |
| B | A, with 60 ms of silence first | `--styles` (free) |
| C | B, words under 0.16 s slowed to 0.16 s, pitch kept | `--styles` (free) |
| D | B, slowed to 0.20 s | `--styles` (free) |
| E1 | Word by word, "To. Je. Naša." | `--styles e1` **$** |
| **E2** | **Word by word, "To… je… naša…" (lessons)** | default **$** |

At first a tile was voiced alone, keyed by its text, and short words sounded off.
Then A to D cut each tile out of a take of the answer sentence (wrong tiles from
the same sentence with the wrong word swapped in). In fluent speech je, a, sa took
as little as 0.08 s, and a tester found every cut lost the first or last sound of
je, to, sú, kde; slowing (C, D) only stretched what was left. Word by word fixed
it: tried on 6 exercises, the voice paused at 24 of 28 word boundaries with
periods (E1) and at 27 of 28 with "…" (E2). Single words played elsewhere had the
same problem as the first tiles, and got the same fix. The sentence takes (326,
7,233 characters) and the A to D clips are kept for comparison in dev mode.

Not done: the sentence played after Check is its own phrase clip, not from these
takes.

Considered and set aside:
- **Each word alone, with the sentence as `previous_text`/`next_text`:** a take
  per word, with no guarantee that a short word comes out right or in Slovak.
- **ElevenLabs' forced alignment of the existing sentence clips:** cheaper, but
  cutting from fluent speech is what failed.

## 10. Final checks and ship

```bash
npm run -s validate:course
```

```bash
npm run i18n:sync -- --check
```

```bash
npx tsc --noEmit && npx eslint src
```

```bash
npm run -s app:check
```

For A2 and B1, the first two with `--course a2` and `--course b1` as well. The
last checks that the site still suits the phone app; for a change to the
interface, also go through [MOBILE.md](MOBILE.md), "Checking a change".

CI runs the same checks on every push to `main`
([checks.yml](.github/workflows/checks.yml)), with `model-test:check -- --all`
and `morph:check`. A red run doesn't stop the deploy, so run them before pushing.

Then commit and push to `main`: Vercel deploys it. Commits are authored as
`nmycd` (see the repo history).

## Model tests (experiment)

> **Experiment.** `/test/a2` (October 2026), a one-page practice test, for dev-mode
> accounts only; DEBT.md says how to undo it. The mock exams in the official format
> (from November 2026, `/test/a2-mock-1`…) aren't an experiment any more: A1's level
> check is free since 2026-11-04, and the three A2 and three B1 mocks opened to each
> course's owners and Premium on 2026-12-01. A new mock starts as a draft (dev mode
> only) and launches when its `draft` goes. Expect the steps to change.

A long practice test at the end of a level, shaped like the written part of a real
exam: the exam's tasks in its order, with the course's hints, every rule one click
away, and every word either opening the card that teaches it or glossed. The code
is in `src/lib/model-test/` (data and lookups) and `src/components/model-test/`
(the page); the steps for the next one:

1. **A real exam as the sample, kept local.** For A2, Comenius University's model
   test with its key (`Modelovy_test_A2_kluc.pdf` in the repo root, out of git like
   every PDF). Read it for its tasks: what each asks, their order and numbering,
   their points, the time, how an item and its example look. Like the textbook,
   it's never copied: not its texts, items, names or answers (see "Never in git").
2. **A section per task** ([types.ts](src/lib/model-test/types.ts)): the exam's
   number (I … XII.B) and points, the task in Slovak as an exam words it plus the
   English (`task`, `taskEn`), and a short English `name` for the list of tasks
   beside the page (a test in parts numbers tasks per part: id "R1", `label` "1").
   Its `kind` is one of seventeen: notices, questions, form, story, gaps, odd,
   compare, pick, truth, choice; `read` (a text or dialogue with questions);
   `listen-match`, `listen-gaps`, `listen-choice`, `listen-truth`,
   `listen-questions` (recordings: lines, each with its speaker and voice; the last
   one recording with several questions); `write` (a picture, an e-mail or a topic,
   marked by the learner against `criteria`, with a `model` answer; `words` is a
   range, or a minimum alone). A task of a new kind
   needs its view in `model-test.tsx`, its scoring in `grade.ts`, and its Slovak in
   `slovakTexts` (resolve.ts) and the check script.
3. **The items, our own**, in the test's file (A2:
   [a2.ts](src/lib/model-test/a2.ts)). Slovko's cast and storyline (A2:
   `research/a2-plan/story.md`), and only the level's grammar and words, in the
   course's own phrasing. Each item names the grammar card it tests (`rule`):
   its hints and "See the rule" open that card. The exam's solved example is
   `example: true`. A typed gap lists every form it accepts (`answers`; `anyOrder`
   for a list in any order, `loose` where spaces don't count); a choice may carry
   an English `nudge`, else, in the one-page test, its hint rules out a wrong option.
   A mock exam's hints never rule out an option (the owner, 2026-11-03): a question
   on a text brings the sentence that answers (`sentence`) into view and lights it up
   for a moment; any other choice needs a `nudge` to have a hint at all.
4. **Every word taught or glossed.** Links are automatic: a word opens the first
   card that teaches it, in that form or another (the word table,
   [WORD-FORMS.md](src/lib/course/WORD-FORMS.md)), and a phrase taught on an intro
   card ("Ako sa voláš?") is one link. Cards of the test's level and below come
   first (an A1 test's word opens an A1 card, not a B1 card that has it as written),
   and `model-test:check` fails a word that still links above the level and isn't
   glossed (the page shows a glossed word's meaning, not its link): a word only a
   later course teaches is glossed or left out. Little words go by a hand-made map
   (`little-word-cards.ts`). In the test's file: `glosses` for words no card
   teaches, per section, the meaning in our own words; `pointers` where the card
   found is the wrong sense or a grammar card is wanted (null for none); `names`
   for names at a sentence's start and abbreviations. Answer options show no
   links or glosses, so keep their words taught.

   ```bash
   npm run -s morph:check                     # every word of the test in the word table
   npm run -s model-test:check                # every word the page shows linked or glossed
   npm run -s model-test:check -- --links     # every link, to read through by hand
   ```

   Read the list of links: a word on a card for another sense (platíte on
   "Platí!", agreed) is a `pointers` entry.
5. **The page**: register the test in
   [tests.ts](src/lib/model-test/tests.ts); `/test/<id>`
   ([src/app/test/[id]/page.tsx](src/app/test/[id]/page.tsx)) serves it, and the
   checks read it (`model-test:check -- <id>`), and its course's path lists it at its
   end, under the units (mock exams in order: `summaries.ts`); note it in DEBT.md.
   `draft: true` keeps it to dev-mode accounts, on the path too; without it, whoever
   has the course (bought, or Premium) opens it, and the path shows it locked to
   everyone else. `free: true` opens it to everyone, signed in or not (A1's level
   check, the owner's call of 2026-11-04): the path marks it Free, the top of the path
   points at it for whoever has paid for nothing (closed once, gone on that device),
   and /pricing leaves it out of what a course comes with.
6. **Check it on a production build.** Lessons and the test need an account where
   Supabase is set up, so build a copy of the repo with an empty
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (guest mode) and, in that copy only,
   `dev: true` in `app-provider.tsx`; never build in the dev server's `.next`. Do
   every task and check it, a hint of each kind, a few links, glosses and
   phrases, the result, and a phone's width.
7. **Ship**: stage 10's checks, a full-size screenshot to the owner before the
   first push, and commits titled "Model test: …", so the experiment reverts with
   them.

A change to the course can take a test's word off its card (an intro card removed
or moved) or give it one: `npm run -s model-test:check` after it.

### Mock exams

A mock copies an official exam's **format only**: its parts, task kinds, item counts,
points and times, written down in our own words as a format sheet (A2:
`research/test-prep/a2-format-sheet.md`; B1: `b1-format-sheet.md`; local). Writers get the format sheet, never
the official papers or the notes on them (`official-test-materials/`,
`research/test-prep/`). Every text, scenario, recording and item is new.

- **Parts** (`parts` on the test): each on a page of its own. The page asks once how
  to take the test: **practice** (each task checked on its own, hints, word links and
  rules, no clock) or **exam** (each part starts its clock; no hints, links or rules
  until the part is handed in, at the end or when time is up; glosses stay; a
  recording plays twice at most; a wrong or missing accent in a typed answer is wrong,
  as exams mark spelling, where practice passes it, marked). Handed in, a part shows like a checked practice part.
- **Recordings** are lines with a speaker (`who`) and a voice: the course's (a man's),
  or a woman's: `voice: "second"` for women, but Lucia `voice: "third"`, as in the
  course's dialogues (The voices, above; `model-test:check` fails a line where Emma or
  Lucia speaks in another voice than the cast gives her). /api/tts serves a test's
  lines from the cache only (src/lib/model-test/lines.ts), so until they're voiced
  the browser's voice reads them. Voicing them costs money: ask the owner, then
  `npm run generate:audio -- --tests --dry-run` for the characters and
  `npm run generate:audio -- --tests --budget <n>`; `--test <id>` keeps one test's
  lines and `--voice main|second|third` one voice's (to voice a new mock alone, or redo one
  voice). `--prune` keeps them, and drops clips of a voice no longer used.
- **Writing** is marked by the learner: the criteria (English, through
  `instructions.ts` like the tasks, with their points) and a model answer of the
  right length in taught words. No machine marks it yet (an LLM grader is a later
  pilot). A writing task's picture is an existing course picture (`picture`:
  "lessonId#exerciseId"), so a mock costs no pictures.
- **Light page**: the page carries where each card is taught and the rules' cards;
  every other card, and the words' hover labels, come from `/api/test-card` in the
  learner's language when needed.

## Automatic

These follow from the content; there's nothing to run.

- **Dictionary.** Every intro card, grammar-card example, matching pair and
  grammar card is indexed at build time and served as `/api/dictionary`, which
  the search on /learn fetches when first used. New content is searchable after
  the next deploy. It holds every course; the search shows the courses a learner
  can see (a course that isn't launched only for its early access), and names each result's course
  once there's more than one.
- **Word review deck.** Every intro card of up to three words (not a list), or
  each word of a card that names several (`words`), becomes a review item, reviewed both ways (recognition and recall) with FSRS
  once a learner meets it; served as `/api/review-deck`. A longer intro card
  (a sentence) simply stays out of review. An item takes its intro card's picture
  (the first lesson's with one): review shows it with the question when asking
  for the Slovak; when asking for the meaning, which the picture would give away,
  only after the answer (and not at all on phones). One deck for every course: a
  word taught in A1 and in A2 is one item; a session draws on the courses the
  learner can see.
- **Wrong options in review** are other review items shaped like the answer, so
  none gives itself away, and from its topic where possible, so the choice is a
  real one: rooms among rooms, a question among questions, an adjective among
  adjectives, about as long (`distractors` in
  [session.ts](src/lib/review/session.ts)). Part of speech and topic come from
  the word's tags (stage 2); the form from the card itself, so end a question
  with "?" and a sentence or greeting with "." or "!", and leave a bare word or
  phrase unpunctuated ("byt", "jedálny lístok").
- **Spelling cards in lessons** and **picture positions**: inserted and shifted
  as the course loads, from each course's `spelling.json` and `illustrations.json`.
- **Earlier exercises in lessons**: a vocabulary or grammar lesson plays two
  exercises of earlier lessons among its own (one from two to five lessons back,
  one from an earlier unit), a unit's review lesson four or five from earlier
  units, each with a label saying where it's from. The lesson page carries about
  a dozen candidates, chosen from the course as it's built
  ([candidates.ts](src/lib/course/candidates.ts)); the device picks among them as
  the lesson starts, the ones the learner got wrong first
  ([earlier.ts](src/lib/course/earlier.ts), [misses.ts](src/lib/misses.ts)).
  Nothing to write or run; `validate:course` checks the candidates. AUTHORING.md,
  "Exercises come back", says what it asks of an exercise.
- **Exercises played by ear**: as a lesson starts, some of its choices and built
  sentences are set to play from their clip alone, the Slovak heard and not shown
  ([by-ear.ts](src/lib/course/by-ear.ts); AUTHORING.md, "Played by ear"). None in
  A1's unit 1, then more with each lesson of A1, three in four of those that may
  after it. A choice that has to be seen says so (`seen: true`).
- **Noun gender on cards**: a single noun's intro card shows its gender (or plural
  only), added as the course loads from its tags in `lexicon.ts`.
- **Memorize words** (writing lessons, tentative): each lesson's pool is the intro cards of up
  to three words since the previous writing lesson, in its own course. The rounds
  are dealt from it afresh each time the lesson starts, about 36 letters each (2–5 words); rounds the
  pool can't fill are left out.
- **Word-order tiles** show in lowercase, so the capital doesn't give the first
  word away; names keep theirs ([tile-case.ts](src/lib/course/tile-case.ts)). A
  name the course only ever writes at the start of a sentence needs adding to
  `properNames` in `names.ts` (as "Martin" was).
- **Loading**: each lesson fetches its pictures and audio in the background as it
  starts.

## When you change existing content

| You change | Then |
| --- | --- |
| English text | `npm run i18n:sync`, retranslate the stale entries |
| Slovak text | `npm run generate:audio`; `npm run plan:spelling` if it's in or before a typed sentence; the picture plan if the exercise has a picture (its text snapshot no longer matches) |
| A typed sentence | `npm run plan:spelling`; add any new name to `names.ts` |
| The exercises in a lesson (add, remove, reorder) | `npm run course:ids` for new ones; `npm run plan:spelling`. Nothing else shifts: translations, `ref`s and pictures follow exercise ids. A removed exercise's picture fails `validate:course` until its entry leaves `map-uN.json` and `illustrations.json` |
| An exercise's lesson (moving it) | Its pointers change lesson (`u1-l1#…` → `u1-l2#…`): update `ref`s and picture entries as `validate:course` says, and move its translation entries before `npm run i18n:sync` |
| A lesson's pictures | Edit `map-uN.json`, `build-plan.ts`, then `render-plan.ts` |
| Words a reading text uses (an intro card removed or moved after it, or a new one before it) | `npm run -s course:coverage`, part 5: rephrase the text, gloss the word, or drop a gloss for a word now taught |
| Slovak words new to the course | `npm run -s morph:check`: add each new word to the word table (AUTHORING.md, "Word forms") |
| Intro cards a model test's words point at | `npm run -s model-test:check`: gloss a word that lost its card, or point it at another ([Model tests](#model-tests-experiment)) |
| Lessons named in a level's checklist (renamed, moved, rewritten) | `npm run -s course:coverage`: it names each item whose lessons or probe no longer hold; update `in` in `levels/<level>.ts` |

## Never in git, never to the model

- The textbook PDF and its crops (`illustrations/book-refs/`).
- The textbook inventories, points and coverage decisions (`research/`, stage 1),
  and anything quoted from them: a reading text's glossed meanings are written
  afresh, never taken from the glossaries' English.
- The style references (`illustrations/style-refs/`): pages from Beatrice
  Alemagna's *On a Magical Do-Nothing Day*, kept local; the renders' look is
  their own.
- API keys (`.env.local` only).

## Not covered yet

Gaps in the pipeline, most also tracked in [DEBT.md](DEBT.md):

- **Native-speaker review.** The Slovak and the four translations were written
  and checked by AI. As of October 2026 the English has been read and is fine,
  Ukrainian and Russian readers are reviewing, and Uzbek and Georgian are
  planned (A1's; A2's and B1's have had no native reader yet). A Slovak teacher
  should still review the Slovak before launch.
- **Automation.** CI has run the stage 10 checks on every push to `main` since
  2026-11-06, but a red run doesn't stop Vercel's deploy, a docs-only push
  skips it, and `course:coverage` isn't in it: its textbook parts need the
  local `research/`.
- **Free production.** No exercise asks the learner to type a Slovak sentence
  from scratch, so the gate's "taught" means seen and assembled from tiles, not
  produced.
- **Grammar cards are mostly unillustrated**, and about 40 exercises reuse an
  earlier picture.
- **Spelling cards show a meaning** only for words taught on their own intro card;
  the rest are audio only.
- **The dictionary knows no synonyms**: "праворуч" doesn't find "направо".
- **Word tags cover review words only** (intro cards of up to three words, and
  the words a card of several names), not
  the longer sentences or the words inside them, and record no aspect, case or
  declension pattern yet.
