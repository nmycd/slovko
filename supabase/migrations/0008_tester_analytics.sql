-- Tester analytics, for calibrating the course's material mix (ANALYTICS.md): every
-- answer, every lesson or session started, finished or left, and problems learners
-- report on an exercise. Written by the app in batches as the learner's own rows;
-- learners can't read, change or delete them. Read them in the SQL editor. A learner's
-- rows go with their account; the rest are deleted after the retention period (below).
-- Speaking attempts themselves are in stt_attempts (0007).

-- One row per answered exercise: in a lesson, a word review or a practice session.
create table public.answer_events (
  -- Made on the device, so a batch sent twice is stored once.
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  received_at timestamptz not null default now(),
  -- When it was answered, by the device's clock.
  answered_at timestamptz not null,
  -- The lesson run or session it was part of (lesson_events.session_id).
  session_id uuid not null,
  source text not null check (source in ('lesson', 'review', 'practice')),
  course text check (char_length(course) <= 10),
  unit smallint,
  -- Review and practice: the lesson the word or sentence comes from.
  lesson_id text check (char_length(lesson_id) <= 100),
  -- The exercise's id in its lesson; a review card's id.
  exercise_id text not null check (char_length(exercise_id) <= 200),
  exercise_type text not null check (char_length(exercise_type) <= 20),
  -- The exercise's number in its lesson (a review card's in its session), from 1.
  position smallint,
  -- The second try at the end of a lesson (or session) for a missed exercise.
  retry boolean not null default false,
  -- "Can't speak now" / "Can't listen now": no answer, so no grade.
  skipped boolean not null default false,
  correct boolean,
  -- How the grader took it: right, right but for accents, a forgiven slip (a typo, a
  -- misspelt name, an extra word, a near miss in speech), or wrong.
  mark text check (mark in ('right', 'accents', 'typo', 'wrong')),
  -- Memorize rounds: the share of words spelled right; reading: of questions (0–100).
  score smallint check (score between 0 and 100),
  -- What the learner gave: the text typed, the option picked, the sentence built.
  -- None for speaking (stt_attempts has what was heard) and matching.
  answer text check (char_length(answer) <= 500),
  -- From the exercise appearing to the answer.
  ms integer check (ms >= 0),
  -- Writing exercises (dictation, spelling, memorize): the hint was on when answered.
  hint boolean,
  -- Word review: the drill asked (read, listen, pick, dictation, type) and the FSRS
  -- rating the answer gave the card (1 again, 2 hard, 3 good).
  drill text check (char_length(drill) <= 20),
  rating smallint check (rating between 1 and 4),
  -- The learner's native language at the time.
  locale text check (char_length(locale) <= 5)
);

create index answer_events_user_time on public.answer_events (user_id, answered_at);
create index answer_events_received on public.answer_events (received_at);

-- Lessons and sessions: started, finished, or left before the end (a session left and
-- then come back to can have a quit before its finish). Also a daily snapshot of the
-- learner's word-review backlog.
create table public.lesson_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  received_at timestamptz not null default now(),
  at timestamptz not null,
  session_id uuid not null,
  event text not null check (event in ('start', 'finish', 'quit', 'backlog')),
  -- A course lesson, a word review session, writing or pronunciation practice, or a
  -- grammar lesson opened in the grammar reference (start only).
  kind text not null check (kind in ('lesson', 'review', 'writing', 'pronunciation', 'grammar')),
  -- Lessons: vocab, grammar, review, writing (optional) or reading (optional).
  lesson_kind text check (char_length(lesson_kind) <= 20),
  course text check (char_length(course) <= 10),
  unit smallint,
  lesson_id text check (char_length(lesson_id) <= 100),
  -- Quit: the exercise on screen (its number in the lesson, from 1), of `total`.
  position smallint,
  total smallint,
  exercise_id text check (char_length(exercise_id) <= 200),
  exercise_type text check (char_length(exercise_type) <= 20),
  -- Finish and quit: exercises answered so far, and time since the start.
  answered smallint,
  ms integer check (ms >= 0),
  -- Finish: the lesson's score (share right the first time, 0–100).
  score smallint check (score between 0 and 100),
  -- Small extras by kind: a review's cards due and new at the start (and the backlog
  -- snapshot's), whether a quit came during the second tries.
  detail jsonb check (pg_column_size(detail) <= 2000),
  locale text check (char_length(locale) <= 5)
);

create index lesson_events_user_time on public.lesson_events (user_id, at);
create index lesson_events_received on public.lesson_events (received_at);

-- "Report a problem" on an exercise.
create table public.problem_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  source text not null check (source in ('lesson', 'review', 'practice')),
  course text check (char_length(course) <= 10),
  lesson_id text check (char_length(lesson_id) <= 100),
  exercise_id text not null check (char_length(exercise_id) <= 200),
  exercise_type text check (char_length(exercise_type) <= 20),
  reason text not null check (reason in ('wrong_answer', 'bad_audio', 'confusing', 'other')),
  note text check (char_length(note) <= 1000),
  -- The learner's answer and its grade, if they had answered.
  answer text check (char_length(answer) <= 500),
  correct boolean,
  locale text check (char_length(locale) <= 5),
  -- Set by hand once dealt with.
  resolved_at timestamptz
);

create index problem_reports_user on public.problem_reports (user_id);

-- Learners add their own rows and nothing else: no reading back, no changes.
alter table public.answer_events enable row level security;
alter table public.lesson_events enable row level security;
alter table public.problem_reports enable row level security;

create policy "Users log their own answers" on public.answer_events
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users log their own lessons" on public.lesson_events
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users send their own reports" on public.problem_reports
  for insert to authenticated with check ((select auth.uid()) = user_id);

revoke all on public.answer_events, public.lesson_events, public.problem_reports from anon, authenticated;
grant insert on public.answer_events, public.lesson_events, public.problem_reports to authenticated;

-- Retention: answers and lesson events for 180 days, reports for a year. Daily at 03:17 UTC.
create extension if not exists pg_cron;
select cron.schedule(
  'purge-tester-analytics',
  '17 3 * * *',
  $$
    delete from public.answer_events where received_at < now() - interval '180 days';
    delete from public.lesson_events where received_at < now() - interval '180 days';
    delete from public.problem_reports where created_at < now() - interval '1 year';
  $$
);
