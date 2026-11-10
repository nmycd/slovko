# Tester analytics

What the app records about how lessons go, so the course's mix can be tuned:
lesson length, the balance of exercise types, how much typing the writing and
memorize exercises ask for, the review pace, and whether learners open the
optional reading and writing lessons. Since October 2026 (migration
`0008_tester_analytics.sql`).

With a handful of testers, read the results by exercise type and by unit, and
look at how many answers and testers stand behind a percentage before trusting
it: one tester's bad evening can swing a unit.

## What's recorded

Three tables, written by the app as the learner's own rows. Every signed-in
account is logged, dev-mode accounts too (the queries below leave those out).

- **`answer_events`**: one row per answered exercise, in a lesson, a word
  review or a writing or pronunciation practice session. Which exercise
  (`exercise_id`, `exercise_type` ("fill-typed" for a fill whose form was typed
  instead of picked, "read-heard" for a dialogue heard before it's read,
  "listen-tiles" for a dictation built from tiles, not typed; for an exercise the
  lesson played by ear, AUTHORING.md, "Played by ear": "choice-heard", its Slovak
  heard and the meaning picked, "build-heard", heard and the meaning built,
  "build-dictated", heard and built in Slovak from the tiles),
  `lesson_id`, `unit`, `course`, `position` in
  the lesson), whether it was right the first time (`correct`; `retry` marks the
  second try at the end of a lesson), how the grader took it (`mark`: right,
  accents, typo, wrong; typo covers every forgiven slip: a typo, a misspelt
  name, an extra word, a near miss in speech), what the learner gave (`answer`:
  the text typed, the option picked, the sentence built), the time from the
  exercise appearing to the answer (`ms`), whether the typing hint was on
  (`hint`, typed answers only: writing exercises and typed fills; for "read-heard",
  whether the text was shown before checking), and skips ("Can't speak now", "Can't listen
  now": `skipped`, no grade; in a lesson, "Can't listen now" is logged under the by-ear
  name, and the exercise is then answered as written, a second row under its plain name). Memorize rounds and reading texts have a `score`
  (share of words or questions right). An exercise a lesson brought back from an
  earlier one (AUTHORING.md, "Exercises come back") is logged under the lesson it
  comes from (`lesson_id`, `unit`), with `drill` "back", or "back-missed" when it
  came back because the learner had missed it; `position` is its place in the
  lesson being played, which `session_id` leads to. A lesson's own exercises have
  no `drill`. Word review adds the `drill` asked and
  the FSRS `rating` the answer gave the card (1 again, 2 hard, 3 good); its
  `lesson_id` and `unit` are the lesson the word comes from, as for practice.
  The drills since 2026-11-09 (lib/review/session): "read" and "listen" (pick the
  meaning, seen or heard), "dictation" (heard and typed: a recognition card of 21
  days' strength, every other review; before that date a recall card of 7 to 21
  days), "pick" (the Slovak picked for a meaning) and "type" (typed from the
  meaning: a recall card from 4 days' strength, before that date from 21). A typed
  answer with the hint on (`hint`) is rated hard at best since then.
- **`lesson_events`**: lessons and sessions started, finished or left (`event`
  start / finish / quit, `kind` lesson / review / writing / pronunciation /
  grammar). Lessons carry their `lesson_kind`, so the optional reading and
  writing lessons can be told apart. A quit says which exercise was on screen
  (`position` of `total`, `exercise_type`; `detail.retry` if it was during the
  second tries) and how long the learner had been in it. A finish has the
  lesson's score and duration. Opening a grammar lesson in the grammar
  reference is a start with nothing after it. Once a day per account, a
  `backlog` row records the word-review deck: cards due, new, and in all
  (`detail`). A review session's start has the same counts, and since 2026-11-09
  both also say how many cards were already reviewed that day (`today`), which a
  day's sessions stop at 40 of unless the learner asks for more.
- **`problem_reports`**: "Report a problem" (the flag in an exercise's footer):
  the exercise, a `reason` (wrong_answer, bad_audio, confusing, other), an
  optional `note`, and the learner's answer and grade if they had answered.
  Set `resolved_at` once dealt with.

Speaking attempts themselves (what the recogniser heard, per attempt) are in
`stt_attempts` (migration 0007) and aren't copied here.

Not recorded: names, emails, IP addresses, browsers, audio. Rows hold only the
account's random id (`user_id`).

## Privacy, consent and retention

- **Who can read it:** only the owner, in the Supabase SQL editor. Learners
  can add their own rows and nothing else: no reading back, no changes (row
  level security, insert only).
- **Retention:** answers and lesson events are deleted 180 days after they
  arrive, reports after a year, by a daily `pg_cron` job
  (`purge-tester-analytics`, 03:17 UTC). To change the periods, run
  `cron.schedule` again with the same name and new intervals; to stop it,
  `select cron.unschedule('purge-tester-analytics');`.
- **Deleting a learner's data:** deleting the account (Supabase →
  Authentication → Users) deletes their rows in all three tables. The app has
  no self-service account deletion yet, so a tester who asks is deleted by
  hand.
- **Consent:** testers are told in their invitation. A paragraph to send:

  > While you test Slovko, the app records how you use it so we can tune the
  > lessons: each answer you give (whether it was right, what you typed or
  > picked, how long it took, whether the hint was on), which lessons and
  > practice sessions you start, finish or leave, and any problem you report
  > with the flag button. It's stored under your account's random ID, not your
  > name or email; only the Slovko team can read it, and it's deleted after 180
  > days (reports after a year), or right away if you ask us to delete your
  > account. Speaking answers are kept as the text the app heard, never as
  > audio.

- **The privacy policy** (`/privacy`, src/app/(site)/privacy/page.tsx) says the
  same for everyone, since every signed-in account is logged: change it with
  this list.

## How it works

`src/lib/analytics.ts` keeps an outbox on the device (localStorage, at most
500 events) and sends it in batches: a few seconds after an answer, at once
when 20 are waiting or the page is put away or closed, and again when back
online. Nothing in the app waits for it. Each event gets its id on the
device, so a batch sent twice (a lost reply, two tabs) is stored once: on a
duplicate the batch goes again one row at a time. Rows the database refuses
for good are dropped; network trouble is retried after 30 seconds and on the
next visit. Signing out empties the outbox.

The lesson, review and practice players start a run when they open
(`useRun`) and log each answer and the finish; a run whose screen goes away
first logs a quit. Coming back with Back continues the same run, so a session
can have a quit and then a finish. Phones that kill a tab in the background
log no quit at all: the session just stops (the quit-point query falls back
to its last answer).

## Reading it: queries

Paste into the Supabase SQL editor. Every query starts with the same `testers`
list, which leaves out dev-mode accounts.

To check data is arriving:

```sql
select 'answers' as what, count(*), max(received_at) from answer_events
union all select 'lesson events', count(*), max(received_at) from lesson_events
union all select 'reports', count(*), max(created_at) from problem_reports;
```

### Accuracy and time by exercise type

First-try accuracy (`retry` and skips left out), how many passed only thanks to
a forgiven accent or slip, and the median time to answer. `drill is null` keeps
these three queries to a lesson's own exercises: the ones brought back from
earlier lessons have a query of their own below.

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select exercise_type,
       count(*) as answers,
       count(distinct user_id) as testers,
       round(100.0 * avg(correct::int), 1) as first_try_pct,
       round(100.0 * avg((mark in ('accents', 'typo'))::int), 1) as forgiven_pct,
       round((percentile_cont(0.5) within group (order by ms) / 1000)::numeric, 1) as median_s
from answer_events join testers using (user_id)
where source = 'lesson' and drill is null and not retry and not skipped
group by exercise_type
order by first_try_pct;
```

### By unit, and by type within each unit

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select course, unit, exercise_type,
       count(*) as answers,
       count(distinct user_id) as testers,
       round(100.0 * avg(correct::int)) as first_try_pct,
       round((percentile_cont(0.5) within group (order by ms) / 1000)::numeric, 1) as median_s
from answer_events join testers using (user_id)
where source = 'lesson' and drill is null and not retry and not skipped
group by rollup (course, unit, exercise_type)
order by course, unit, exercise_type;
```

The rows with an empty `exercise_type` are the whole unit (and with an empty
`unit`, the whole course).

### The hardest exercises, and what learners answered

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select lesson_id, exercise_id, exercise_type,
       count(distinct user_id) as testers,
       round(100.0 * avg(correct::int)) as first_try_pct,
       round((percentile_cont(0.5) within group (order by ms) / 1000)::numeric, 1) as median_s
from answer_events join testers using (user_id)
where source = 'lesson' and drill is null and not retry and not skipped
group by lesson_id, exercise_id, exercise_type
having count(distinct user_id) >= 3
order by first_try_pct, median_s desc
limit 30;
```

### Earlier exercises brought back

How an exercise goes when a later lesson brings it back, against the first time
it was met: by lot ("back"), or because the learner had missed it ("back-missed").
How many misses come back at all is the second query: each miss has one place
kept for it two to five lessons on, and loses it when a lesson has more than two
waiting.

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select coalesce(drill, 'first time') as met,
       count(*) as answers,
       count(distinct user_id) as testers,
       round(100.0 * avg(correct::int), 1) as first_try_pct,
       round((percentile_cont(0.5) within group (order by ms) / 1000)::numeric, 1) as median_s
from answer_events join testers using (user_id)
where source = 'lesson' and not retry and not skipped
  and exercise_type like any (array['choice%', 'fill%', 'build%', 'match'])
group by 1
order by 1;
```

```sql
-- Misses in lessons, and how many came back later (a learner's miss of an exercise, once).
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
), missed as (
  select user_id, lesson_id, exercise_id, min(answered_at) as missed_at
  from answer_events join testers using (user_id)
  where source = 'lesson' and drill is null and not retry and not skipped and not correct
    and exercise_type like any (array['choice%', 'fill%', 'build%'])
  group by 1, 2, 3
)
select count(*) as misses,
       count(*) filter (where exists (
         select 1 from answer_events a
         where a.user_id = m.user_id and a.lesson_id = m.lesson_id and a.exercise_id = m.exercise_id
           and a.drill = 'back-missed' and a.answered_at > m.missed_at)) as came_back
from missed m;
```

```sql
-- One exercise's wrong answers, most common first.
select answer, count(*)
from answer_events
where lesson_id = 'u3-l2' and exercise_id = 'build-example' and not correct
group by answer
order by count(*) desc;
```

### Lesson length and completion

Per lesson: runs started, the share finished, and the median length of a
finished run.

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
),
runs as (
  select session_id, lesson_id, lesson_kind, course, unit,
         bool_or(event = 'finish') as finished,
         max(ms) filter (where event = 'finish') as finish_ms,
         max(answered) filter (where event = 'finish') as answers
  from lesson_events join testers using (user_id)
  where kind = 'lesson'
  group by session_id, lesson_id, lesson_kind, course, unit
)
select course, unit, lesson_id, lesson_kind,
       count(*) as runs,
       round(100.0 * avg(finished::int)) as finished_pct,
       round((percentile_cont(0.5) within group (order by finish_ms) / 60000)::numeric, 1) as median_min,
       percentile_cont(0.5) within group (order by answers) as median_answers
from runs
group by course, unit, lesson_id, lesson_kind
order by course, unit, lesson_id;
```

(`u1-l10` sorts before `u1-l2`.)

### Quit points

Where unfinished runs stopped: the exercise on screen at the quit, or, with no
quit logged, the last one answered.

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
),
runs as (
  select session_id, min(lesson_id) as lesson_id, min(total) as total,
         bool_or(event = 'finish') as finished,
         (array_agg(position order by at desc) filter (where event = 'quit'))[1] as quit_at,
         (array_agg(exercise_type order by at desc) filter (where event = 'quit'))[1] as on_screen,
         coalesce((array_agg(detail ->> 'retry' order by at desc) filter (where event = 'quit'))[1], 'false') as in_retries
  from lesson_events join testers using (user_id)
  where kind = 'lesson'
  group by session_id
),
last_answer as (
  select session_id, max(position) as position from answer_events group by session_id
)
select r.lesson_id, r.total,
       coalesce(r.quit_at, a.position) as left_at,
       r.on_screen, r.in_retries,
       count(*) as runs
from runs r left join last_answer a using (session_id)
where not r.finished
group by 1, 2, 3, 4, 5
order by 1, 3;
```

Which exercise types people leave on, per 100 answers of that type (teaching
cards have no answers, so no rate):

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
),
quits as (
  select exercise_type, count(*) as quits
  from lesson_events join testers using (user_id)
  where kind = 'lesson' and event = 'quit'
  group by exercise_type
),
answers as (
  select exercise_type, count(*) as answers
  from answer_events join testers using (user_id)
  where source = 'lesson'
  group by exercise_type
)
select exercise_type, quits, answers, round(100.0 * quits / nullif(answers, 0), 1) as quits_per_100
from quits left join answers using (exercise_type)
order by quits_per_100 desc nulls last;
```

### Hint on versus off, and the typing load

Side by side; learners who struggle are more likely to turn the hint on, so
the second query compares each learner with themselves.

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select exercise_type, hint,
       count(*) as answers,
       count(distinct user_id) as testers,
       round(100.0 * avg(correct::int), 1) as first_try_pct,
       round(100.0 * avg((mark = 'right')::int), 1) as exact_pct,
       round((percentile_cont(0.5) within group (order by ms) / 1000)::numeric, 1) as median_s
from answer_events join testers using (user_id)
where hint is not null and not retry and not skipped
group by exercise_type, hint
order by exercise_type, hint;
```

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
),
per as (
  select user_id, exercise_type, hint, avg(correct::int) as acc
  from answer_events join testers using (user_id)
  where hint is not null and not retry and not skipped
  group by user_id, exercise_type, hint
)
select exercise_type,
       count(*) as testers_with_both,
       round(100 * avg(h_on.acc - h_off.acc), 1) as on_minus_off_pts
from per h_on join per h_off using (user_id, exercise_type)
where h_on.hint and not h_off.hint
group by exercise_type;
```

The share of each lesson's answering time spent typing (dictation, spelling,
memorize), and how memorize rounds go:

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select lesson_id,
       round(100.0 * sum(ms) filter (where exercise_type in ('listen', 'spell', 'memorize')) / sum(ms)) as typing_time_pct,
       round(avg(score) filter (where exercise_type = 'memorize')) as memorize_avg_score
from answer_events join testers using (user_id)
where source = 'lesson' and not skipped
group by lesson_id
order by typing_time_pct desc nulls last;
```

### Optional content: reading and writing lessons, practice, grammar reference

For each optional lesson anyone has opened: testers who finished some other
lesson in its unit, how many of them opened it, and how many finished it.

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
),
optional as (
  select distinct lesson_id, lesson_kind, course, unit
  from lesson_events
  where kind = 'lesson' and lesson_kind in ('reading', 'writing')
),
in_unit as (
  select distinct user_id, course, unit
  from lesson_events join testers using (user_id)
  where kind = 'lesson' and event = 'finish' and lesson_kind not in ('reading', 'writing')
),
opened as (
  select user_id, lesson_id, bool_or(event = 'finish') as finished
  from lesson_events
  where kind = 'lesson' and lesson_kind in ('reading', 'writing')
  group by user_id, lesson_id
)
select o.course, o.unit, o.lesson_id, o.lesson_kind,
       count(*) as in_unit,
       count(p.user_id) as opened,
       count(*) filter (where p.finished) as finished
from optional o
join in_unit u using (course, unit)
left join opened p on p.user_id = u.user_id and p.lesson_id = o.lesson_id
group by o.course, o.unit, o.lesson_id, o.lesson_kind
order by o.course, o.unit, o.lesson_id;
```

```sql
-- Word review, practice and the grammar reference: who uses them, how often.
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select kind,
       count(distinct user_id) as testers,
       count(*) filter (where event = 'start') as opened,
       count(*) filter (where event = 'finish') as finished
from lesson_events join testers using (user_id)
where kind in ('review', 'writing', 'pronunciation', 'grammar')
group by kind;
```

### Word review: backlog and pace

The backlog week by week (from the daily snapshot), then each tester's.

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select date_trunc('week', at)::date as week,
       count(distinct user_id) as testers,
       percentile_cont(0.5) within group (order by (detail ->> 'due')::int) as median_due,
       max((detail ->> 'due')::int) as max_due,
       percentile_cont(0.5) within group (order by (detail ->> 'fresh')::int) as median_new
from lesson_events join testers using (user_id)
where event = 'backlog'
group by 1
order by 1;
```

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select user_id, at::date as day,
       (detail ->> 'due')::int as due,
       (detail ->> 'fresh')::int as new,
       (detail ->> 'cards')::int as cards
from lesson_events join testers using (user_id)
where event = 'backlog'
order by user_id, day;
```

Cards reviewed per tester per week, and how each drill goes:

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select user_id, date_trunc('week', answered_at)::date as week,
       count(*) as reviewed,
       round(100.0 * avg(correct::int)) as first_try_pct
from answer_events join testers using (user_id)
where source = 'review' and not retry and not skipped
group by 1, 2
order by 1, 2;
```

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select drill,
       count(*) as answers,
       round(100.0 * avg(correct::int), 1) as first_try_pct,
       round(100.0 * avg((rating = 2)::int), 1) as rated_hard_pct,
       round((percentile_cont(0.5) within group (order by ms) / 1000)::numeric, 1) as median_s
from answer_events join testers using (user_id)
where source = 'review' and not retry and not skipped
group by drill;
```

### Problem reports

```sql
select created_at, reason, lesson_id, exercise_id, exercise_type, answer, correct, note, locale, id
from problem_reports
where resolved_at is null
order by created_at desc;

-- Once dealt with:
update problem_reports set resolved_at = now() where id = '…';
```

### Who's testing

```sql
with testers as (
  select id as user_id from auth.users where coalesce(raw_app_meta_data ->> 'dev', '') <> 'true'
)
select user_id,
       min(at)::date as first_day,
       max(at)::date as last_day,
       count(distinct at::date) as active_days,
       count(*) filter (where kind = 'lesson' and event = 'finish') as lessons_finished
from lesson_events join testers using (user_id)
group by user_id
order by active_days desc;
```

## Caveats

- **`ms`** runs from the exercise appearing to the answer: a memorize round's
  includes studying the words, speaking's includes recording and recognition,
  matching's lasts until the last pair. Teaching cards have no answer row; their
  time is in the lesson's duration.
- **Speaking** counts its in-exercise second try: `correct` is the answer that
  counted. For each attempt, look in `stt_attempts` (same `user_id`, around
  `answered_at`).
- **Matching** always ends right; wrong taps aren't recorded.
- **Word review's second tries** aren't rated (`rating` is empty), as in the
  scheduler.
- **Times on the device:** `answered_at` and `at` come from the learner's
  clock; `received_at` is the server's.
- **Dev mode** can jump to any exercise (`?step=`) and answer again; only the
  first answer is logged, and the queries leave dev accounts out anyway.
