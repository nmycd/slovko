# Writing Slovko lessons

Slovko teaches Slovak to English speakers at CEFR level A1. The course has
10 units that follow the syllabus of the textbook *Krížom-krážom Slovenčina
A1* (Lekcia 1–10): same topics, same grammar order, vocabulary drawn from
each lesson. **The lessons themselves are original.**

Each unit lives in `src/lib/course/units/unitN.ts` and exports `unitN: Unit`.
Types are in `types.ts`; read them first. The A2 course follows *Krížom-krážom
Slovenčina A2* the same way, in its own folder, and the B1 course *Krížom-krážom
Slovenčina B1* in another: see "More than one course".

## More than one course

The courses are listed in `courses.ts`, in order: A1, A2, then B1. Each unit and
lesson id says its course, so ids are unique across courses: learners' progress,
translations, pictures, spelling cards and audio are all keyed by them. A1's ids
never change. B1 works exactly like A2, with `b1` for `a2`:

| | A1 | A2 (B1: `b1` for `a2`) |
| --- | --- | --- |
| Unit file | `units/unitN.ts`, exports `unitN` | `a2/units/unitN.ts`, exports `unitN` too; add it to `a2/index.ts`, and its four catalogs to `a2/catalogs.ts` |
| Unit id and number | `u3`, `number: 3` | `a2-u3`, `number: 3` (units 1–10 within A2) |
| Lesson ids | `u3-l1`, `u3-rodina`, `u3-pisanie` | `a2-u3-l1`, `a2-u3-vianoce`, `a2-u3-pisanie` |
| Exercise pointers | `u3-l1#dobry-den` | `a2-u3-l1#dobry-den` |
| Translations | `translations/<locale>/unitN.json` | `a2/translations/<locale>/unitN.json` |
| Spelling plan | `spelling.json` | `a2/spelling.json` |
| Pictures | `illustrations.json` | `a2/illustrations.json` |
| Picture plan, book crops | `illustrations/plan/`, `illustrations/book-refs/` | `illustrations/plan/a2/`, `illustrations/book-refs/a2/` |
| Premium | units 1–2 free (`premium: false`), 3–10 `premium: true` | unit 1 free (`premium: false`), 2–10 `premium: true` |

- **A1 comes before all of A2.** An A2 explanation may `ref` an A1 grammar card
  (`ref: "u3-l2#grammar-one-adjective-three"`); "See the rule" opens it, marked
  "A1 · Unit 3 · Lesson 2". "Introduce before you test" counts A1's words as
  taught. A spelling card isn't needed for a word A1 had the learner spell, and
  may show an A1 intro card's meaning.
- **B1 comes after both.** A B1 explanation may `ref` an A1 or A2 grammar card
  ("See the rule" says "A2 · Unit 4 · Lesson 3"), and A1's and A2's words count
  as taught.
- **Shared by every course:** word tags (`lexicon.ts`: one entry per word,
  wherever it's taught; tag A2's new review words there), names (`names.ts`),
  little words, and word review: one deck, so a word taught in A1 and again in A2
  is one card. Picture and audio files share their folders, named by the ids.
- **Each course's own:** its writing lessons' word pools (A2's memorize rounds
  deal A2's words only), its path at `/learn/a2`, and the course percentage in the
  lesson header.
- **Scripts take `--course a2` or `--course b1`** and work on A1 without it:
  `validate:course`, `i18n:sync`, `plan:spelling`, `course:ids`,
  `course:coverage` (or `-- a2`, `-- b1`), `generate:audio`, and the illustration
  tools; `morph:check` takes `a2` or `b1` for one level. One unit: `npm run -s
  validate:course -- --course b1 b1-u3`.
- **A course is hidden until launch.** Before it, only its `earlyAccess` (in
  `courses.ts`) sees its path and plays it like any course (units after the free
  ones still need Premium): `"dev"`, the default, is dev-mode accounts (every
  signed-in tester during the tester phase), and everyone else's tab says
  "coming soon"; `"staff"` is the real developers only (`app_metadata.dev`), and
  everyone else's tab says "coming soon" too. Launching is one line:
  `launched: true` (the pricing page then lists the whole course). **B1 was
  launched on 2026-10-29**, after two days open to testers.

## Using the textbook (and what not to copy)

Use the book for **what** to teach: the unit's topics and situations, its
vocabulary (the unit's glossary section is the best word list), its grammar
points, their order, and the grammar tables. Work from the lesson's inventory
([INVENTORY.md](INVENTORY.md); CONTENT-PIPELINE.md, stage 1), which lists all of
these with page numbers, and from the level's checklist items placed in your
unit (`levels/<level>.ts`). Teach the lesson's functions and its everyday words
(family, shopping and paying, free time, the phone…), not only its topic: A1's
first units kept their setting's words and lost the everyday ones, and the
coverage gate now checks for it.

Do **not** reproduce the book's dialogues, reading texts, exercise items,
characters (Johanna, Zuzana, Róbert, Carlo, …) or their stories. Short
formulaic phrases every textbook shares are fine ("Ako sa máš?", "Teší ma.").
Write your own sentences with Slovko's own cast:

| Name | Who |
| --- | --- |
| **Emma** | Exchange student from Ireland, learning Slovak in Bratislava (the learner's stand-in) |
| **Lucia** | Slovak student, Emma's roommate in the dormitory (internát) |
| **Tomáš** | Lucia's friend, a programmer from Košice |
| **Marek** | Lucia's brother, a cook in a restaurant |
| **pani Horváthová** | Slovak teacher at the university |
| **pán Kováč** | Porter (vrátnik) at the dormitory |

Other everyday names are fine (Peter, Jana, Martin, Zuzka is fine as a common
nickname, but not the book's Zuzana Šoltýsová).

## Unit structure

- **Order the lessons like the book**: situation and vocabulary first, grammar
  where the book introduces it. Cover what the book's lesson teaches, its everyday
  words and situations as well as its topic.
- `kind: "vocab"` (default): new words and phrases for a topic, then practice.
- `kind: "grammar"`: teaches **one** grammar point. Starts with 1–2 grammar
  cards (exercise 1–3), may add one more card mid-lesson, then 8–12 drills
  that use the point (fill and build are the workhorses).
- `kind: "review"`: **the last lesson of every unit.** Mixed practice of the
  whole unit: no intro or grammar cards, 12–16 exercises.
- `kind: "writing"` (experimental): **just before the review lesson**, id
  `uN-pisanie` (`a2-uN-pisanie`), title "Píšeme". Most of the unit's writing happens here: up to five
  `memorize` rounds, then the unit's dictations (`listen`), one of them early. The
  standard lessons keep very few dictations (two in unit 1, one in every later
  unit); A1's units 1–2 build theirs from tiles (see "How much typing").
- `kind: "reading"`: one reading text (`read`) and nothing else, id
  `uN-citanie-` and a name (`u7-citanie-budik`), title the text's title. Two a unit
  (A1 from unit 3): one around the middle, after the lesson whose situation it reads,
  and one at the end, just before the review lesson. Its words are those taught
  before it; its story only what earlier lessons have shown, never a later event,
  even in the same unit. See CONTENT-PIPELINE.md, "Graded reading".
- Every unit whose book lesson has grammar gets at least 2 grammar lessons.

## Lesson rules

- 10–18 exercises (a reading lesson: its one text). Teaching cards (intro + grammar) at most ~40%.
- Introduce before you test: every Slovak word a learner must produce or
  recognise was taught in this lesson or earlier in the course (for A2, A1
  counts as earlier). Distractors may use known words.
- Start with 2–3 intro cards, then interleave practice; don't stack 8 intros.
- Use at least 4 exercise types per lesson. Aim for ≥1 `listen` and ≥1
  `speak` per lesson, and at most 2 `match`.
- Never end a lesson on a teaching card.
- Speaking goes where its phrase is being learned, not at the lesson's end (it sat
  there in almost every lesson until November 2026, when a script moved it):
  right after the card that teaches the phrase; or right after the first exercise
  that has the learner work the sentence out (built, picked, filled in or heard),
  so that saying it comes once it's known and never just before, where it would
  give the answer away; otherwise somewhere in the middle of the lesson, after a
  practice exercise. Always after every new word of the phrase has been shown and
  after the card of any of its words; never right after a grammar card, next to
  another speaking exercise or just before a dictation. It ends a lesson only when
  its words come up at the very end (`validate:course` mentions those).
- Lesson ids are names, like exercise ids: learners' progress (on the device
  and in Supabase), translation keys, `ref`s, pictures and spelling cards point
  at them, so a lesson never changes its id. The first lessons were numbered
  `uN-l1`, `uN-l2`, … and keep those numbers; a lesson added later, wherever it
  goes in the unit, takes the unit and a name: `u4-rodina`. The path shows
  lessons in file order, so a lesson inserted before a learner's place becomes
  their next one. `title` is Slovak, `titleEn` English.

## Exercise types

| Type | Use it for | Rules |
| --- | --- | --- |
| `intro` | A new word or phrase | `sk`, `en`, optional short `note` (1–2 sentences; may use `**highlight**`). One of up to three words is a review word: tag it in `lexicon.ts` (see CONTENT-PIPELINE.md, stage 2); a single noun's card then shows its gender from those tags. A card of two or more words ("chlieb a maslo", "víno, pivo a džús") names them in `words: [{ sk: "chlieb", en: "bread" }, { sk: "maslo", en: "butter" }]`, each as the card has it and with its own meaning: word review and writing practice then take them one by one, and each needs its tags. Not for a sentence or a set expression, which stays whole ("Dámy a páni!", "Na jednej strane…, na druhej strane…"), nor for a pair one of whose words an earlier card already teaches with another meaning (východ is "exit" in A1, so A2's "východ a západ" stays a pair). A card about a person whose form differs by gender gets `otherGender: { sk, gender }`, the other form, shown as "For a woman: čašníčka" or "For a man: Som chorý." (jobs like `čašník`, phrases said by or to a woman like `Som chorá.`). Cards that already give both forms ("Slovák, Slovenka") don't need it; and the `note` needn't repeat it. |
| `grammar` | Explaining a rule | `title`; `body` 1–3 short paragraphs of plain English; optional `table` (≤8 rows, 2–4 columns, `head` optional); 2–4 `examples` (each is voiced). Wrap endings in `**…**`: `študent**ka**`. Markup only here and in intro notes. |
| `choice` | Recognition | English `question`; 3 options (2–4 allowed); `optionsLang` says which language the options are in; optional `sk` shows and plays a Slovak phrase (it may mark in `**bold**` the part a question asks about: "Which question asks about the part in bold?"); `audioOnly: true` plays it without showing it until the answer is checked (a listening item); `seen: true` when the Slovak has to be seen, so the player never plays it by ear (see "Played by ear"); optional `why` (see "Explanations after a wrong answer"). |
| `fill` | Endings, forms, small words | `before` + gap + `after`; 2–4 options that are real forms (e.g. `študent` / `študentka` / `študenti`); `en` is the translation of the full sentence; optional `why` (see "Explanations after a wrong answer"). When the options are forms of one word, the player sometimes asks for the form typed from that word in brackets, with no options (`typesForm` in lesson-player.tsx): so `en` must settle which form is meant ("We'll be in the mountains", not a sentence where *sme* would do as well as *budeme*). |
| `build` | Producing sentences | `answers[0]` is split into word tiles (punctuation dropped), so it must be buildable from its own words. Add alternative correct answers (e.g. with/without the pronoun). `distractors`: 1–3 single words that are **not** in `answers[0]`, plausibly wrong (wrong ending, gender, case). For `promptLang: "sk"`, answers are English. With a Slovak answer, add `traps` for the distractors that compete with one tile (see "Explanations after a wrong answer"). |
| `listen` | Hearing | A short sentence (≤8 words) typed back; checking forgives missing accents. Mostly in the unit's writing lesson. With `distractors` (one word each; words that sound close make good ones: *dobrý* for *dobré*, *máš* for *mám*) it's built from tiles as it's heard ("Tap what you hear") instead: required outside writing lessons in A1's units 1–2, where nothing is typed (see "How much typing"). |
| `memorize` | Spelling (writing lessons only) | A bare stub, `{ id: "memorize-1", type: "memorize" }`. When the lesson starts it's dealt words from the intro cards since the previous writing lesson (those word review takes: up to three words), about 36 letters a round: 2–5 words, more short ones or fewer long ones. The learner studies them, then types each from its meaning once the rows have blurred and cleared with the meanings in a new order. Only letter-perfect words count, accents included; the score is the share of words right. Rounds the words can't fill are left out. |
| `speak` | Pronunciation | ≤6 words, a common phrase. Where it goes in the lesson: "Lesson rules". |
| `match` | Vocabulary sets | 4–5 pairs; both sides unique. |
| `read` | Reading (alone in a reading lesson) | A short Slovak `text` (a sentence per item), optional Slovak `title`, every word taught before it, or a word of the book's glossary (this unit's book lesson or earlier) listed in `glosses` with a meaning in your own words, never the book's (`course:coverage`, part 5). A dialogue adds `speakers`, a name (or null for the narrator) for each sentence, and drops the quotes and "hovorí"; each name is in the cast (`cast.ts`), which gives each speaker a voice (two women's voices, one man's), and a dialogue in two voices or more is heard before it's read, its lesson shown as a listening lesson, unless it's an exchange of written messages (a chat, a note, a postcard): mark that one `written: true` (CONTENT-PIPELINE.md, "Voices and listening"). 3–6 English `questions` in the text's order: yes or no (`answer: true`/`false`) or with 2–4 `options` (`answer`: index); each names the `sentence` that answers it (index from 0), or the sentences an answer joins (`[2, 6]`); at A2 some ask what only the whole text tells (CONTENT-PIPELINE.md, "Questions that need understanding"). `draft: true` on its lesson until the owner approves it. See CONTENT-PIPELINE.md, "Graded reading". |

## Exercise ids

Every exercise starts with an `id`, its name in the lesson:
`{ id: "dobry-den", type: "intro", … }`. Translations (`u1-l1.dobry-den.note`),
explanations' `ref`s, pictures and spelling cards point at exercises by it
(`u1-l1#dobry-den`), so exercises can be added, removed and reordered like lines
in a document: nothing else shifts.

- Write a new exercise without one and run `npm run course:ids`. It names every
  exercise that has no id and never changes an existing one: an intro card by its
  Slovak (`dobry-den`), a grammar card by its title
  (`grammar-adjective-three-endings`), anything else by its type and a few words
  of its Slovak (`choice-dovidenia`, `fill-dobre-rano-emma`). Or write one
  yourself: lowercase letters, digits and hyphens, unique in the lesson (`spell-`
  is for spelling cards).
- Keep the id when you change the exercise, even its type: it's a name, not a
  description. Changed text shows where it matters: its translations go stale, and
  `render-plan.ts` drops a picture whose exercise text changed.
- Don't give a removed exercise's id to a different exercise: its translations
  and picture would attach to it.
- Moving an exercise to another lesson changes its pointers (`u1-l1#…` becomes
  `u1-l2#…`). The course check names the `ref`s and pictures to update; move its
  entries in `translations/*/unitN.json` to the new key before
  `npm run i18n:sync`, which drops keys that are gone.

## Grammar cards: style

- One idea per card. A1 learners: plain words, short sentences.
- Name the concept simply, then the Slovak term if useful: "the accusative
  (the object case)".
- Show the pattern with a small table, highlight what changes with `**`.
- Contrast is the fastest teacher: masculine vs feminine, ja vs ty, present
  vs past.
- Examples are short, natural, and use the unit's vocabulary.

Example:

```ts
{
  id: "grammar-jobs-masculine-feminine",
  type: "grammar",
  title: "Jobs: masculine and feminine",
  body: [
    "Most jobs have a masculine and a feminine form. The feminine one usually adds **-ka**.",
    "Slovak has no word for “a” or “the”: Som učiteľ = I am a teacher.",
  ],
  table: {
    head: ["he", "she"],
    rows: [
      ["študent", "študent**ka**"],
      ["učiteľ", "učiteľ**ka**"],
      ["lekár", "lekár**ka**"],
    ],
  },
  examples: [
    { sk: "Lucia je študent**ka**.", en: "Lucia is a student." },
    { sk: "Tomáš je programátor.", en: "Tomáš is a programmer." },
  ],
}
```

## Explanations after a wrong answer (`why`)

A `choice` or `fill` exercise can carry a `why`: a sentence or two shown under the
correct answer when the learner picks a wrong one.

- **Write one when the answer follows from something the learner can reason
  about**: a grammar rule (an ending, case, gender, person, tense, sa or si, word
  order, agreement), how a set phrase is built (dať **si** kávu, kliknúť **na**), or
  a contrast that's easy to mix up (zamestnanie, the job, and zamestnávateľ, the
  employer).
- **Leave it out when the exercise only checks a word's meaning** ("What does this
  mean? Tomáš otvoril súbor."). The correct answer already says everything.
- Name the rule, then show it in the exercise's own sentence. If a wrong option is
  tempting, say in a few words why it doesn't fit.
- Plain English, about 30 words at most, with the terms the grammar cards use (the
  object form, the past tense, ja, ty, on…). Bold the key form with `**…**`.
- Don't repeat the whole correct answer just to show it: the footer shows it.
- Word-order exercises explain their wrong tiles instead: `traps: [{ wrong, right,
  why }]` pairs a distractor with the answer tile it competes with ("Bratislava" for
  "Bratislave") and says why the right one is right. A learner who uses it sees the
  why, under the accepted order closest to theirs with the misplaced and missing
  words marked. Several whys follow the answer's word order, so each must make sense
  on its own. A distractor that competes with no particular tile gets no trap.
- Point it to the grammar card it rests on with `ref: "lessonId#exerciseId"`
  (`ref: "u3-l2#grammar-one-adjective-three"`), a card in the same lesson before
  the exercise or in an earlier one (an A2 exercise may point to an A1 card).
  The learner gets "See the rule", which opens that card over the lesson. Leave
  `ref` out when no card states the rule; the course check rejects a later card.
- Each native language gets its own explanation, written for its speakers, not a
  translation: a Ukrainian or Russian reader learns sa from -ся, an Uzbek reader
  the object form from -ni (see TRANSLATING.md). `npm run i18n:sync` adds the
  empty entries.

From unit 9:

| Exercise | `why` |
|---|---|
| Which one means "Tomáš is washing (himself)"? | Washing yourself, with no object, takes **sa**: Tomáš **sa** umýva. **Si** needs something after it: umýva si ruky. |
| Tomáš dostal ___ na konferenciu. (pozvánku) | The invitation is what Tomáš got, the object, so pozvánka changes -a to **-u**: dostal **pozvánku**. |
| Aká je vaša ___? (národnosť) | Nationality is **národnosť**. It's also the only feminine word here, which fits **aká** and **vaša**. |
| What does this mean? Tomáš otvoril súbor. | (none: it only checks the word) |

## Language quality

- Standard Slovak (spisovná slovenčina). Check every diacritic, gender
  agreement and case ending. No Czech forms (ě, ř, ů are never Slovak).
- Clitics (`sa`, `si`, `som`, `si`, `sme`, `ste`) go in second position:
  "Volám sa Emma.", "Včera som bola doma."
- Use natural English for translations; don't translate word for word.
- Formal `vy` with strangers/teachers, `ty` with friends; be consistent
  within a scene.

## Translations

Every English string you write is also shown in Ukrainian and Russian. After
adding or changing lessons, run `npm run i18n:sync`: new or changed strings
show up as missing/stale in `translations/uk` and `translations/ru` and need
translating (see `TRANSLATING.md`). Keep English notes free of jokes or
references that only work in English; they get translated.

## How much typing

Typing Slovak is the course's hardest ask, so it comes in gradually and keeps
growing, since the exams have learners write (the owner, 2026-11-08; the rule is
in [typing.ts](typing.ts)):

- **A1 units 1–2** (the free units): nothing typed in their standard lessons. Their
  dictations have `distractors` and are built from tiles, they get no spelling cards,
  and a `fill` is always picked from its options.
- **From A1 unit 3**: dictations are typed, with spelling cards before them, and a
  `fill` whose options are forms of one word is typed by chance once the form has
  been met: 0.4 at unit 3, rising lesson by lesson to always by A2's last lesson.
  B1 types every met form.
- **Writing lessons**, optional, are all typing, in every unit from the first.

`validate:course` fails a dictation without distractors in A1's units 1–2.

## Exercises come back

A lesson plays a few exercises of earlier lessons among its own (two; a review
lesson four or five), each under a label saying where it's from, so that old
words and a learner's own mistakes return ([earlier.ts](earlier.ts); REWORK.md,
part 4). Any `choice`, `fill`, `build` or `match` of a vocabulary, grammar or
review lesson may be the one. Nothing to write for it, but it asks this of every
such exercise:

- **It stands on its own.** No "as above", "the same as before" or "in this
  lesson"; nothing that needs the exercise before it or the card it follows. A
  scene set in its own question ("Tomáš sneezes. What do you say?") is fine. Its
  picture travels with it.
- **Its id stays** (see "Exercise ids"): a learner's missed exercises are kept by
  lesson and exercise id, and a renamed one is forgotten.
- Lesson length (10–18) counts the exercises you write: the two that come back
  are on top.

Not from texts or writing practice, never into A1's unit 1, and only from the
same course. A word form brought back is typed as often as the lesson it's
played in types one (see "How much typing"), and a choice or a built sentence may
be played by ear (below).

## Played by ear

The exams give listening 25 points of 70, and until November 2026 a learner heard
Slovak without seeing it in under 2 % of exercises. Every sentence has its clip,
so the player plays some exercises from the clip alone, with nothing new to write
(the rule is in [by-ear.ts](by-ear.ts)):

| As written | Played by ear |
| --- | --- |
| `choice` with `sk` and English options | The Slovak is heard, not shown, until the answer is checked. |
| `build` from Slovak (`promptLang: "sk"`) | The Slovak is heard, and its meaning built from the same tiles. |
| `build` into Slovak | The Slovak (`answers[0]`) is heard and built from the same tiles, like a dictation from tiles; only that sentence counts, and its meaning shows once it's answered. |

Nothing is typed. Which exercise goes by ear is decided as a lesson starts, by
chance, and only for what the learner has already seen written: in a review
lesson, in the later half of any other, on a second try, or an exercise brought
back from an earlier lesson. The chance is none in
A1's unit 1, rises lesson by lesson through A1 to three in four at its end, and
stays there (hearing without seeing is harder than reading, and the course goes
easy on a beginner; the owner, 2026-11-09). In A1's units 1–2 only the third kind
is played. That makes about 8 % of A1's exercises heard, texts included, and 13 %
of A2's and B1's. "Can't listen now" turns them back for the rest of the lesson.

What it asks of a writer:

- A `choice` whose Slovak has to be seen gets `seen: true`: something read, not
  heard (a sign, a headline, a poster, an ad, a form, an e-mail, a text message, a
  postcard), a question about how it's written or sounds, or one that points at a
  word in it ("What does *zavináč* mean here?"). A part marked in `**bold**`
  keeps it visible without the flag. Read the question as if you only heard the
  Slovak: "What does the notice say?" doesn't survive that.
- A `build` needs nothing: its first answer is what's said.
- A word's form picked for a gap (`fill`) is never by ear: that would turn a
  grammar decision into a matter of hearing.

## Spelling cards

Before a word turns up in a typed `listen` sentence, the learner types it once on its
own, on a "spell" card (a dictation built from tiles needs none, and A1's units 1–2,
which type nothing, get none). Don't write these: `npm run plan:spelling` places them
(in `spelling.json`, see `spelling.ts`), skipping names and little words. Rerun
it after adding or changing lessons; `npm run validate:course` (whole course)
fails until you do. New spelling words need audio: `npm run generate:audio`.
A new name in a `listen` sentence goes in `names.ts`.

## Word forms

The coverage gate (its reading-text part) and the A2 model test look words up in
the course's word table, [`morphology/`](morphology/): every form of every word
the course uses, made from a few principal parts (the design and what to do when
it's wrong: [WORD-FORMS.md](WORD-FORMS.md)). A new word needs one line there, in
the file for its kind (`data/nouns.ts`, `verbs.ts`, `adjectives.ts`, `other.ts`,
`names.ts`; each file's header says what a line holds):

```
kufor        stroj        kufra          a noun: its pattern, genitive singular
zvládnuť     zvládnem     zvládnu        a verb: first person singular, third plural
zavolať      <volať                      a prefixed verb borrows its base's forms
pomaly adverb <pomalý                    an adverb names its adjective
```

`npm run -s morph:check -- u3` fails on a form the table doesn't know, and on a form
two words share unless `data/homographs.ts` lists it (je: byť or jesť, the usual
reading first). `-- --lemma kufor` prints a word's forms to check by eye. When a
rule gets a word wrong, give the form outright (`imp=`, `past=`, `Gpl=`) instead
of adding a rule, and add a line to `golden.txt`. Locally, `-- --glossary`
compares our principal parts with the textbook's.

## Checking your work

```bash
npm run -s course:ids                # names new exercises
npm run -s validate:course -- u3     # must print "✓ no errors"; fix warnings where sensible
npx tsc --noEmit 2>&1 | grep unit3   # must print nothing
npm run -s course:coverage -- u3     # what the unit still leaves out (CONTENT-PIPELINE.md, stage 3)
npm run -s morph:check -- u3         # every word in the word table ("Word forms" above)
```

For an A2 unit, name the course: `npm run -s course:ids -- --course a2`,
`npm run -s validate:course -- --course a2 a2-u3`, `npm run -s course:coverage -- a2 a2-u3`
(`npx tsc` as above, grepping for `a2/units/unit3`).

Then reread every Slovak sentence once more, slowly.
