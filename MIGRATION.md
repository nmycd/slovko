# Moving Slovko to the EU

A plan for moving the Supabase project from AWS us-west-2 (Oregon) to
eu-central-1 (Frankfurt), and Vercel's functions from `iad1` (Virginia) to
`fra1` (Frankfurt), before the real launch. Written on 2026-11-06. Linked
from DEBT.md.

## Progress

- **2026-11-06, preparation started.** The owner said go (checkpoint A) and
  made the new project, `lmscciqhxwtfdyvymios`. Its database address is in
  AWS's eu-central-1 range. It runs Postgres 17.11, like the old one.
- **Switched on 2026-11-30.** slovko.eu runs on `lmscciqhxwtfdyvymios`
  (eu-central-1), with its functions in `fra1`. Done: 1.1 to 2.7, 3.1, 3.4
  and 3.5, and 3.2 on 2026-12-02. Open: 3.3 (*Next*, at the end of this
  section).
  Checkpoint B was given on 2026-11-06.
- **What the live project holds** (read-only, 2026-11-06):
  - *Schema:* `public` matches what migrations 0001–0010 build, exactly. A
    `pg_dump --schema-only` of each was compared: 401 lines, 92 tables,
    policies, functions, grants and RLS switches, no difference. So there's
    no `0011`.
  - *Outside `public`:* one trigger of ours (`on_auth_user_created`) and one
    cron job (`purge-tester-analytics`, 03:17 UTC), and the private `tts`
    bucket. No schemas, roles, publications, database webhooks, Vault
    secrets or MFA factors of our own. Extensions are the same on both.
  - *Data*, about 3,500 rows:

    | Table | Rows |
    | --- | --- |
    | `auth.users` (2 with dev mode, 1 unconfirmed) | 7 |
    | `auth.identities` (4 email, 3 Google, 1 Apple) | 8 |
    | `profiles` | 7 |
    | `lesson_progress` | 754 |
    | `review_cards` | 1,718 |
    | `answer_events` | 455 |
    | `lesson_events` | 451 |
    | `stt_attempts` | 91 |
    | `stt_usage` | 12 |
    | `course_entitlements` | 9 |
    | `contact_messages` | 4 |
    | `subscriptions` | 2 |
    | `problem_reports` | 0 |

  - *Audio:* 31,514 files, 875 MB. The copy takes 26,997 of them (836 MB):
    575 MB of phrases, 127 MB of `takes/`, 94 MB of `tile-styles/e2/`,
    22 MB of `word-takes/` and 19 MB of `words/`. The 4,517 dead tile clips
    (38 MB) stay behind. At about 2.5 files a second that's roughly three
    hours, in the background. On the Free plan it fills 84 % of the new
    project's 1 GB of storage, and downloading it uses 836 MB of the old
    project's 5 GB monthly egress.
- **The new project now** has migrations 0001–0010: the same tables, the
  `auth.users` trigger, the cron job, and the private `tts` bucket with the
  audio.
- **The audio copy (1.6)** ran 2026-11-06 from 21:10 to 23:28 UTC: 26,997
  files, 836.4 MB, none failed, in 2 h 18 min (about 3.3 files a second).
  Checked three ways:
  - Another `copy-storage.ts --dry-run` finds every file in the new bucket
    at its old size, with nothing left to copy.
  - `compare.sh` shows the same objects and bytes on both sides.
  - `generate:audio --dry-run` for A1, A2 and B1, each also with
    `--readings` and `--drafts`, and `--tests`, run against both projects
    with a dummy ElevenLabs key, finds the same on both. The only
    difference is the 894 dead `tiles/` clips that stayed behind. Both
    already lack 12 tile clips (A1 2, A2 10) and 3 single-word takes
    (about 360 characters). That's a gap from before the move, for the
    next audio batch.
- **2026-11-30, step 1.5 under way.** The Frankfurt project was still up,
  and its schema still current (no migration after 0010). In three weeks,
  735 new audio files (26 MB) were added to the old bucket; the next copy
  takes them.
  - The owner set Apple (the provider, and the Services ID's new domain and
    return URL), Google (slovko web and iOS), the redirect URLs and the Send
    Email hook. Its secret is in `.env.migration.local`.
  - Code checked: Apple, Google and email sign-in are on in the new project.
  - Launch limits were decided the same day (*Rate limits* below), with Resend
    Pro. The server's own sign-in calls now pass on the learner's address
    (`src/lib/supabase/sign-in-key.ts`). Tested against the new project: email
    links, the proxy's refresh and the redirects all work. Without "IP Address
    Forwarding", 35 taps from 35 claimed addresses still shared one bucket of
    30, as on Vercel today.
  - The owner then moved Resend to Pro and set 500 emails an hour and IP
    Address Forwarding on both projects. On the live project, forwarding
    works: a made-up address was refused after 30 email-link checks while
    this Mac's own went through.
  - On the new project the first save didn't take, so forwarded calls still
    counted against this Mac. After the owner saved again, the same check
    passed: 31 bad email-link tokens from one made-up address, the 31st
    refused, then one from this Mac without the header, which went through.
    Through the site (`next dev` on the new project), 35 taps from 35
    addresses were none of them refused.
  - On the owner's word, Vercel's `SEND_EMAIL_HOOK_SECRET` became the old
    secret and the new one, separated by a space, and production was
    redeployed (the same commit, 6b236c7). Checked with a signed hook call
    for an email type Slovko never sends, so nothing went out: both secrets
    are accepted (422) and a wrong one is refused (401).
- **The rehearsal (1.7) passed on 2026-11-30**, 19:57–20:15 UTC:

  | Step | Took |
  | --- | --- |
  | Audio top-up, `copy-storage.ts` (735 files new since 2026-11-06, 26 MB, none failed) | 4 min 6 s |
  | Data dump from the live project (13 tables, 1.1 MB) | 11 s |
  | Restore into the new project (one transaction, triggers paused) | 7 s |
  | `compare.sh` | 2 s |

  - Every count matched: 9 users, 10 identities, 792 `lesson_progress`, 2,051
    `review_cards`, 27,732 audio files and the rest.
  - The site ran locally against the new project on port 3000. That's the
    port Google's and Supabase's local return addresses allow. The launcher
    linked the main checkout's `.env.local` into the worktree and set only the
    Supabase values, plus `TTS_LIVE_GENERATION=false`.
  - The owner checked: password, Google and Apple sign-in (the first use of
    the Apple return URL on the new project), progress and courses, the
    review deck, audio, speaking, the contact form, a sign-up email, and a
    password reset. All of them worked.
  - The emails went through slovko.eu's hook with the new secret and Resend.
    The address used had waited unconfirmed since 2026-11-06, so signing up
    again resent its confirmation.
  - A real checkout couldn't be tried: every account gets Premium in the
    tester phase. Instead, a made-up `checkout.session.completed` for one
    course, signed with the local webhook secret, granted the course in the
    new project (row deleted afterwards). That's the path a real purchase
    takes after Stripe.
  - Supabase clears `confirmation_sent_at` and `recovery_sent_at` once a link
    is used. To see whether an email worked, look at `email_confirmed_at`,
    `last_sign_in_at` and `updated_at`.
  - The new project now holds the rehearsal's rows on top of the copy. Step
    2.2 clears them. The dump was deleted.
- **The switch, 2026-11-30.** At ✋ C the owner said go the same evening: the
  testers are few and know about it. The switch commit (1.8) was 1db6437.

  | UTC | Step |
  | --- | --- |
  | 20:18 | Push hold for the other sessions (shared notes, and a message to the one working). Audio top-up: nothing new. |
  | 20:20:57 | **T0:** the owner turned off sign-ups in the old project (2.1). |
  | +2 s | Rehearsal rows cleared from the new project (2.2). |
  | +17 s | Final dump (10 s, 1.0 MB) and restore (7 s). `compare.sh`: all match (2.3, ✋ D). |
  | 20:22:02 | Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (2.4). `SEND_EMAIL_HOOK_SECRET` already held both secrets. |
  | 20:22:09 | 1db6437 pushed (2.5). Ready about 2 minutes later as `dpl_8x62MvT5XWjwT52gsoKHu8dfeFx2`. |

  - Sign-ups were paused for about 3½ minutes, not the 15–20 planned.
  - The rollback target was `dpl_C5sG7tRNqK8s3NaHNztAb9EwufJ8` (cd4e800), the
    last deployment from before.
  - Checked after 2.5:
    - slovko.eu serves the new deployment, and `/get-app` and `/api/tts`
      answer from `::fra1::`.
    - The page's scripts name only the new project.
    - Audio plays, and the hook accepts both secrets.
    - Stripe had no events since T0, so nothing was resent.
  - The owner's smoke test (2.6) passed: password, Google and Apple sign-in
    on slovko.eu, and native Apple sign-in in the TestFlight app.
  - Sign-ups are on in the new project and off in the old one (2.7).
  - Afterwards:
    - The push hold was lifted.
    - This Mac's `.env.local` (main checkout) now points at the new project:
      the URL, both keys, `SUPABASE_DB_PASSWORD`, and both hook secrets as on
      Vercel. The old file is `.env.local.before-eu-move`, next to it;
      delete it at 3.3.
    - The final dump was deleted (3.5).
    - Latency was measured again (3.1, *Measurements*).
- **Next:**
  - 3.2 is done, 2026-12-02. The scheduled task ran
    `scripts/migrate/copy-late-rows.sh --dry-run` from the main checkout. The
    old project took no rows after T0 (2026-11-30 20:20:57 UTC):
    `answer_events` 0, `lesson_events` 0, `problem_reports` 0,
    `contact_messages` 0, `stt_attempts` 0. Nothing was copied. The test on
    the evening of the switch also found none. A run from 2026-11-01 found
    726 rows already in the new project and added none.
  - 3.3, from 2026-12-14, with no rollback by then:
    - The owner deletes the old project and removes its domain and return
      URL from Apple's Services ID.
    - Code drops the old secret from `SEND_EMAIL_HOOK_SECRET` (Vercel and
      `.env.local`), and deletes `.env.local.before-eu-move` and this
      worktree's `.env.migration.local`.
    - After that, the Apple client secret (MAINTENANCE.md) only goes into the
      new project.
    - A scheduled task (*slovko-eu-old-project*) starts this on 2026-12-14.
  - The migration's credentials (`.env.migration.local`) are also in the main
    checkout since 2026-11-30, so the scripts run from there.
- Where things are:
  - Both projects' values are in `.env.migration.local`, in the worktree of
    the session doing the move (`.claude/worktrees/dreamy-leakey-f79141`).
    The repo's guard keeps sessions from writing to the main checkout.
  - The old project's values were copied there from `.env.local`, so they
    survive the switch for the rollback and step 3.2.
  - `psql` and `pg_dump` 18.6 are installed (Homebrew `libpq`).

## Why

Nearly every learner lives in Slovakia. Today their sign-in, progress and
audio cross the Atlantic, and on the server they cross the US too. Measured
from Bratislava on 2026-11-06 (method under *Measurements*):

| What a learner waits for | Today | Expected after |
| --- | --- | --- |
| One request from the browser to Supabase (sign-in, loading progress, saving a review card, sending analytics) | about 210 ms; 570–670 ms in 8 of 19 tries, when Cloudflare opens a new connection to Oregon | 30–50 ms |
| Loading the account after sign-in (3–4 rounds of Supabase calls in `app-provider.tsx`, one after another) | 0.7–0.9 s | 0.1–0.2 s |
| A request to one of our functions (`/get-app`: no Supabase) | 160–240 ms | 70–150 ms |
| An audio clip not yet in Vercel's CDN (function, then Supabase Storage) | 345–820 ms, typically about 410 | typically 200–250 ms |
| An audio clip already in Vercel's CDN | 47–72 ms | the same |
| Each Supabase call a function makes (`iad1` → Oregon, `fra1` → Frankfurt) | 62–78 ms | 2–3 ms |

Audio misses matter more than they look: Vercel empties its CDN on every
deployment (0403e5f), and `main` deploys many times a day. A speaking answer
(`/api/stt`) makes 2–3 Supabase calls from the function, so it gains about
150–200 ms. Its ElevenLabs call costs about the same either way: today the
browser's request crosses the Atlantic, and after the move the function's
does.

The other reason is where personal data sits. Today the database, sign-in
records and speaking-answer logs are in Oregon. After the move they're in
Frankfurt. The privacy policy's sentence on processing "mainly in the United
States" then concerns mostly ElevenLabs, Stripe, and Google and Apple sign-in.
Supabase and Vercel are still US companies, so their data processing terms
still apply (step 1.8).

From the US (the owner's own testing), every request gets about 100 ms slower.
That's expected.

## What learners notice

- **Everyone is signed out once, on every device and in the app.** A new
  project has its own signing keys. The current project signs with an ES256
  key whose private half can't be exported (its JWKS, checked 2026-11-06), and
  the auth cookie's name (`sb-<project ref>-auth-token`) contains the project
  ref. Passwords, Google and Apple accounts, progress, purchases and review
  cards all carry over: user ids stay the same, so Stripe's links
  (`supabase_user_id`) keep working.
- **Sign-ups pause for about 20 minutes** during the switch (step 2.1).
  Signing in, lessons and audio stay up throughout.
- Nothing changes in the phone app's shell. It loads the site, and nothing
  in `ios/` or `capacitor.config.ts` names Supabase, so no new TestFlight
  build is needed.

## Ways to move it

| Way | Verdict |
| --- | --- |
| Supabase's **Restore to a new project** | Not possible: "the data will remain in the same region as the source project". It also needs a paid plan with physical backups. Supabase can't change a project's region in place. |
| Supabase's **dashboard backup** | The Free plan has no platform backups. Supabase tells Free projects to export with `db dump`. |
| **CLI dump and restore** (Supabase's *Backup and Restore using the CLI*: roles, schema and data with `supabase db dump`, restored with `psql` and `session_replication_role = replica`) | The documented way, and it carries the `auth` schema with password hashes. Its caveats: custom triggers on `auth` tables must be restored separately (we have one, `on_auth_user_created`); `supabase_admin` ownership and `cli_login_postgres` errors; storage files don't come along. |
| **Our migrations for the schema, `pg_dump --data-only` for the data** | **Chosen.** `supabase/migrations` 0001–0010 build the schema on the new project, including the `auth.users` trigger (which the CLI way has to restore separately), the `tts` bucket and the `pg_cron` job. A schema diff against the live database first catches anything done by hand (step 1.4). The data comes from `pg_dump`: every table in `public`, plus `auth.users` and `auth.identities`. That takes no Docker and avoids the ownership errors. |
| Community tools (`supabase-migrator`, `supabase-migrate`) | Not used. They're third-party code handed both projects' service keys and database passwords, and a project this small doesn't need them. |
| **Storage: a Storage API copy script** (Supabase's guide has one: list, download, upload with `upsert`) | **Chosen**, narrowed to the `tts` bucket, skipping dead clips, and resumable. |
| Storage: regenerate the audio with ElevenLabs | No. It costs credits, and the takes could come out different. |
| Keeping sessions across the move | Not possible (see above). Signing everyone out once is the price. |

## Inventory

### Database

Schema: `supabase/migrations` 0001–0010. Data that moves (all `pg_dump --data-only`):

| Table | Holds |
| --- | --- |
| `auth.users` | Accounts: email, bcrypt password hash, `raw_app_meta_data` (the `dev` flag), sign-up language |
| `auth.identities` | Google and Apple links (`provider`, `provider_id`). Apple's id is per developer team, which stays the same, so the links still match. |
| `profiles` | Names, XP, streak, daily goal, `is_premium`, `stripe_customer_id`, native language |
| `lesson_progress`, `review_cards` | Progress and word review (also kept on each device and merged at sign-in) |
| `subscriptions`, `course_entitlements` | Premium and single-course purchases (written by the Stripe webhook) |
| `stt_usage`, `stt_attempts` | Speaking caps and the speaking-answer log (`stt_attempts` has an identity column; `pg_dump` sets its sequence) |
| `answer_events`, `lesson_events`, `problem_reports` | Tester analytics (ANALYTICS.md) |
| `contact_messages` | The contact form |

Left behind: `auth.sessions`, `auth.refresh_tokens`, `auth.one_time_tokens` and
`auth.flow_state`, which are useless under new keys. A learner halfway through
confirming an email or resetting a password asks for a new email. MFA is off.

Also checked after the restore (step 1.4):
- Functions `handle_new_user` and `consume_stt`, and the trigger
  `on_auth_user_created` on `auth.users`.
- RLS policies, and the column grants on `profiles`: a learner can change
  `display_name` but not `is_premium`.
- The `pg_cron` job `purge-tester-analytics`: exactly one, daily at 03:17 UTC.

### Storage

- One bucket, **`tts`** (private), written only by `npm run generate:audio`
  (production never generates: `TTS_LIVE_GENERATION=false`). Paths, from
  `src/lib/tts-cache.ts`: phrase clips at the top level, `tile-styles/<style>/`,
  `takes/`, `words/`, `word-takes/`.
- Not copied: the dead clips in `tiles/` and in `tile-styles/` A–D and E1
  (DEBT.md, *Word clips*), which nothing plays.
- Its size is in Supabase → Storage. The new project, on the Free plan too,
  has the same 1 GB cap, and copying counts against the old project's
  monthly egress (5 GB on Free).

### Supabase settings, set by hand on the new project

Open the old and new dashboards side by side and copy each page:

- **Authentication → URL Configuration:** Site URL `https://slovko.eu`;
  redirect URLs `https://slovko.eu/**` and `http://localhost:3000/**`. Leave
  out:
  - the `slovko-eight.vercel.app` ones: since 2026-11-06 the proxy sends every
    page there on to slovko.eu, so no sign-in starts on that address;
  - the old trycloudflare ones (DEBT.md, *Housekeeping*).

  Locally, the address Supabase sends people back to carries `?next=…`
  (`/auth/callback?next=…`), so the rehearsal needs the `**` rather than the
  exact callback. Otherwise Supabase falls back to the Site URL, and a local
  Apple sign-in or email link lands on slovko.eu, which still uses the old
  project.
- **Sign In / Providers:**
  - Email: the same switches as the old project (confirm email and the rest).
  - Apple: Client IDs `com.slovko.app.web,com.slovko.app`, with the Services
    ID first. The secret key is the client-secret JWT. It names the Services
    ID, not the Supabase project, so the current one works. Or make a fresh
    one from the `.p8`, which resets the renewal date in MAINTENANCE.md.
  - Google: Client IDs `<slovko web>,<iOS>` (both `974006441459-…`, the
    Google Cloud project "slovko"), and slovko web's secret
    (`GOOGLE_WEB_CLIENT_SECRET`). "Skip nonce checks" stays off. Supabase only
    checks Google's ID tokens: the site and the app both sign in with
    `signInWithIdToken`, so Google never redirects to Supabase.
- **Hooks → Send Email:** Add hook → Send Email. Turn it on, choose hook
  type **HTTPS** (not Postgres) and the URL
  `https://slovko.eu/api/auth/send-email`, then **Generate secret** and Create
  hook. The secret ("v1,whsec_…") goes into `.env.migration.local` as
  `NEW_SEND_EMAIL_HOOK_SECRET`, never into a chat. Code then sets Vercel's
  `SEND_EMAIL_HOOK_SECRET` to the old secret and the new one, separated by a
  space (step 1.3). The next deploy picks it up. Until then the new project
  can't send email, which is fine while it has no learners.
- **Rate Limits** (launch values, decided 2026-11-30; set them on **both**
  projects, since the old one is live until the switch). Supabase's *Rate
  limits* page says what each covers:

  | Limit | Set to | Why |
  | --- | --- | --- |
  | Sending emails, per hour, the whole project | **500** (was 20) | Raise it only once Resend is on Pro: 50,000 a month, no daily cap, 10 a second. 500 blocks no real launch spike. Fake sign-ups at full speed would need four days to use up the month's emails, time enough to notice. Applies with the hook too. |
  | IP Address Forwarding (a section on the same page) | **on**, then check it took (the test in *Progress*) | Since 2026-11-30, the server's sign-in calls send the learner's address in `Sb-Forwarded-For`, with the secret key (`src/lib/supabase/sign-in-key.ts`). That covers Google on the site, `/auth/callback`, email links and the proxy's refresh. Without forwarding, Supabase counts them all against Vercel's address, one bucket for everyone. |
  | Token refreshes (the whole token endpoint: password, refresh, ID-token and PKCE sign-ins), per IP, 5 min | 150 (default) | Counted per learner once forwarding is on. It also bounds password guessing from one address. |
  | Token verifications (email links), per IP, 5 min | 30 (default) | Per learner too. It also guards the 6-digit codes against guessing. |
  | Sign-ups and sign-ins (sign-up, reset, resend, OTP), per IP, 5 min | 30 (default) | Made from the learner's own browser. |
  | SMS, anonymous, Web3 | defaults | Unused. |
  | Minimum interval per user | 60 s (unchanged) | The dashboard says it applies only with custom SMTP, which the hook replaces. |

- Sessions and JWT expiry, password rules, attack protection: the old
  project's numbers.
- Email templates and SMTP: unused, since the hook sends the email.
- **API keys:** the new publishable and secret keys.
- **Database:** check the old project's Postgres version (Settings →
  Infrastructure); the new one may be newer, which is fine.

### Outside Supabase

| Where | What changes |
| --- | --- |
| Apple Developer → Identifiers → `com.slovko.app.web` → Sign In with Apple → Configure | Add the domain `<new ref>.supabase.co` and the return URL `https://<new ref>.supabase.co/auth/v1/callback`. Keep the old ones until step 3.3. |
| Google Cloud | Nothing: Google sends learners back to slovko.eu (`/auth/google/callback`), not to Supabase. |
| Vercel → slovko → Settings → Environment Variables (Production) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SEND_EMAIL_HOOK_SECRET`. The other eleven stay as they are (`NEXT_PUBLIC_SITE_URL`, `TTS_LIVE_GENERATION`, `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY`, `RESEND_API_KEY`, `GOOGLE_WEB_CLIENT_ID`, `GOOGLE_WEB_CLIENT_SECRET`). `NEXT_PUBLIC_*` values are built into the pages, so they need a new deployment. |
| Vercel function region | A new `vercel.json` with `"regions": ["fra1"]`, which overrides Project Settings. Hobby allows one region, any one. Pages and the proxy are served from Vercel's edge and don't move. |
| `.env.local` (this Mac) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_DB_PASSWORD`, `SEND_EMAIL_HOOK_SECRET`. The database is reached through the session pooler (IPv4, port 5432), whose host changes from `aws-1-us-west-2.pooler.supabase.com` to the Frankfurt one the new project's Connect dialog shows. |
| The repo | MOBILE.md, *Setting up sign-in*: the project ref, the Apple domain and the return URL. The privacy page (`src/app/(site)/privacy/page.tsx`): where data is processed. Nothing else names the project: no CSP, image host or shell setting. |
| Browsers | Old `sb-vjcabyqwiylgclxyjxkj-auth-token` cookies linger, harmless, until they expire. The proxy could delete them (step 3.4). |
| Unaffected | Stripe (its webhook goes to slovko.eu), Resend, ElevenLabs, Porkbun DNS, App Store Connect, RevenueCat (not set up yet) |

## The plan

✋ marks a checkpoint where the owner says go in chat. "Code" means a Claude
session, which never prints a secret: values go from a git-ignored file to
where they're needed. Dumps hold password hashes and personal data, so they
live in the session's scratchpad, never in the repo, and are deleted in step
3.5.

### 0. Decide (owner)

- 0.1 Read this. Pick a night for the switch: about 21:00 Eastern is 03:00 in
  Bratislava, when testers are asleep and the owner is awake.
- 0.2 The plan for the new project: Free, as today, or Pro (daily backups, and
  a custom domain such as `auth.slovko.eu`, which would keep Apple's settings
  fixed through any future move; Google's screen already names Slovko). The Free plan allows two active projects: check there's room
  for a second.

✋ **A: go ahead with the preparation.**

### 1. Prepare (days before; learners notice nothing)

- 1.1 **Owner:** create the project, Central EU (Frankfurt), on the chosen
  plan, with a strong database password. Put the new URL, publishable key,
  secret key, session-pooler connection string and password in
  `.env.migration.local` (git-ignored by `.env*`; see *Progress* for where it
  is).
- 1.2 **Code:** install `libpq` with Homebrew (for `pg_dump` and `psql`). Write
  two scripts:
  - `scripts/migrate/compare.sh`: row counts for every table above, plus the
    audio bucket's files and bytes and the cron jobs, on both projects side
    by side. The audio rows count only the clips the copy takes, so they
    match after it. It exits 1 when anything differs. `compare.sh new` (or
    `old`) shows one side.
  - `scripts/migrate/copy-storage.ts`: copies `tts` from the old project to
    the new one, skipping dead prefixes and any file already there at the
    same size, 8 at a time. `--dry-run` sizes the job. It prints totals and
    can be stopped and run again. On the new project's Storage API it moved
    about 2.5 files a second, so the real bucket takes a while: run it in
    the background.
- 1.3 **Code:** let `SEND_EMAIL_HOOK_SECRET` hold two secrets, separated by a
  space, accepting a signature from either. Then both projects' hooks work
  during the rehearsal and a rollback. A small change to
  `src/app/api/auth/send-email/route.ts`, pushed as usual.

✋ **B: read-only dumps of the live database to this Mac.**

- 1.4 **Code:** dump the live `public` schema (`pg_dump --schema-only`). Run
  migrations 0001–0010 in order on the new project, dump its schema, and diff
  the two. Anything in the live database that the migrations lack becomes
  `0011_…sql` in the repo, after the owner's OK, and runs on the new project.
  Then check the trigger, the functions, the grants and the cron job
  (*Inventory*).
- 1.5 **Owner:** the Supabase settings (*Supabase settings, set by hand*), the
  Apple redirect additions, and the Send Email hook. Code adds the
  new hook secret as the second value in `SEND_EMAIL_HOOK_SECRET` on Vercel
  and redeploys.
- 1.6 **Code:** copy storage. Check it with
  `npm run generate:audio -- --dry-run`, run against the new project with
  each batch flag (readings, tests, drafts): it should find nothing to make,
  and a dry run costs no credits. From here until the switch, no audio batches
  (tell the other sessions), or run the copy again just before step 2.1.
- 1.7 **Rehearsal (code, with the owner):**
  - Dump the data (`--data-only`: schema `public`, tables `auth.users` and
    `auth.identities`) and restore it into the new project. That's one `psql`
    transaction, starting with `SET session_replication_role = replica`, so
    triggers don't fire twice and foreign keys wait.
  - `compare.sh` must match table for table.
  - Run the site locally (`npm run dev`, with `.env.local` pointing at the
    new project) and test: the owner's password sign-in; Google and Apple on
    the web; progress, Premium and bought courses; the review deck; audio; a
    speaking answer; the contact form; a sign-up email and a password reset.
    The hook is still served by slovko.eu, which accepts both secrets after
    1.3. The email's link follows `redirect_to`, so a local sign-up gets a
    localhost link. Last, a Stripe test checkout through `stripe listen` that
    writes its `course_entitlements` row.
  - Time each step, to size the real window.
- 1.8 **Code:** the switch commit on a branch, not pushed: `vercel.json`, the
  MOBILE.md ref, and the privacy page wording.

✋ **C: the rehearsal passed.** The owner sets the night and tells testers:
"Tonight you'll be signed out once. Sign in again with the same account;
nothing is lost."

### 2. Switch (about 30–45 minutes)

- 2.0 **Everyone:** no pushes to `main` from here until step 2.6 is done. On
  Hobby, Instant Rollback only goes back to the previous production
  deployment, so that one has to be the last one from before the switch.
- 2.1 **Owner:** old project → Authentication → Sign In / Providers → turn off
  "Allow new users to sign up". Note the time: T0.
- 2.2 **Code:** clear the rehearsal's rows from the new project:
  `delete from auth.users` (it cascades to every learner table), then
  `delete from public.contact_messages`. `compare.sh` shows zeros on the new
  side.
- 2.3 **Code:** the final data dump from the old project, restored as in the
  rehearsal (a few minutes at tester scale). `compare.sh` must match.

✋ **D: the counts match.** Switch.

- 2.4 **Code**, on the owner's word: on Vercel, the four production values
  for the new project. `SEND_EMAIL_HOOK_SECRET` keeps both secrets.
- 2.5 **Code:** push the switch commit. The build takes about 2 minutes, and
  the new deployment takes over all at once. Check that `x-vercel-id` on
  `/get-app` shows `::fra1::`, and that the site's scripts name the new
  Supabase URL.
- 2.6 **Code and owner:** a short smoke test on slovko.eu (the rehearsal's
  list) and in the TestFlight app (native Apple sign-in). In Stripe (test
  mode), list the events since T0 and resend any checkout, subscription or
  charge event. The webhook is idempotent.
- 2.7 Sign-ups are on in the new project. The old project keeps them off.

**What it costs:** sign-ups paused for about 15–20 minutes (2.1 to 2.5), and
everyone signed out once at 2.5. Signing in, lessons and audio never stop.
Writes the old project takes after T0 (progress, analytics, a purchase) are
handled by 2.6 and 3.2. Progress also lives on each device and is merged into
the account at the next sign-in.

### 3. After

- 3.1 **Code:** measure again (*Measurements*) and put the numbers in this
  file.
- 3.2 **Code**, after a day or two: tabs left open and apps left in the
  background keep the old page's code, and with it the old project, until
  they reload. Copy the old project's rows from after T0 into the new one
  (`scripts/migrate/copy-late-rows.sh`): `answer_events`, `lesson_events`,
  `problem_reports`, `stt_attempts`, `contact_messages`. Rows with random ids
  are skipped when already there; `stt_attempts` gets new ids, matched on
  user, time and sentence, since both projects number from the same value.
  Progress and review cards merge from devices.
- 3.3 **Owner**, after two weeks with no rollback (a Free project with no
  traffic pauses after a week; a paused project can be restored for 90 days):
  - Delete the old project.
  - Remove its domain and return URL from Apple's Services ID.
  - Code drops the old secret from `SEND_EMAIL_HOOK_SECRET`.
- 3.4 **Code:** DEBT.md, MOBILE.md, and the memory notes (pooler host,
  project ref); the privacy page if not already in 1.8. Optionally, the proxy
  deletes stale `sb-vjcabyqwiylgclxyjxkj-auth-token*` cookies.
- 3.5 **Code:** delete the dump files.

**Effort:** code about half a day before the rehearsal (two scripts, the
two-secret hook, the switch commit, the schema diff); the rehearsal 1–2 hours
with the owner. The owner spends about an hour in dashboards, and is there for
the switch.

## Rolling back

- **Before step 2.5:** nothing has changed for learners. The owner turns
  sign-ups back on in the old project.
- **After step 2.5:**
  - Vercel → Deployments → the previous production deployment → Instant
    Rollback. That takes seconds, and that deployment has the old URL, keys
    and `iad1` built in. The hook keeps working, since it accepts both
    secrets.
  - Then set the four Vercel values back, revert the switch commit (so the
    next push doesn't switch again), and turn sign-ups back on in the old
    project.
  - Learners are signed out once more.
  - Anything written to the new project since the switch goes back with the
    same scripts in reverse: accounts made since (`auth.users` and
    `auth.identities` by `created_at`), and the append-only tables. Stripe
    events are resent. Progress merges from devices.

## Measurements

Taken 2026-11-06 with [Globalping](https://globalping.io)'s free API (HTTP
timings and TCP pings on port 443), from probes in Bratislava, Poprad, Zvolen
and Bardejov (several networks), plus Ashburn (next to `iad1`) and Frankfurt
(next to `fra1`). Nothing was read from the database. All targets are public
hosts: `slovko.eu`, the project's public API host, and AWS's regional
endpoints standing in for the regions. "Today" is time to first byte, warm,
over two to three passes.

| Path | Result |
| --- | --- |
| Slovakia → `<ref>.supabase.co/storage/v1/version` (answered in Oregon) | 192–232 ms; 566–669 ms in 8 of 19 |
| Slovakia → `slovko.eu/get-app` (function in `iad1`) | 158–243 ms; 717–966 ms the first time |
| Slovakia → `slovko.eu/api/tts`, a CDN miss (an unused query parameter added) | 345–817 ms |
| Slovakia → `slovko.eu/api/tts`, a CDN hit | 47–72 ms |
| TCP round trip, Slovakia → AWS us-west-2 / us-east-1 / eu-central-1 | 168–216 / 97–124 / 14–22 ms |
| TCP round trip, Ashburn → us-west-2 (`iad1` to the database today) | 62–78 ms |
| TCP round trip, Frankfurt → eu-central-1 (`fra1` to the database after) | 2.0–2.4 ms |
| TCP round trip, Frankfurt → us-east-1 | 94–112 ms |

The "after" column in *Why* is today's time minus the round trips the move
removes, estimated, not measured. Step 3.1 measures it.

**After the switch** (3.1, 2026-11-30, about 21:00 UTC; four Bratislava probes
on four networks, the second of two passes):

| Path | Before | After |
| --- | --- | --- |
| Slovakia → `<ref>.supabase.co/storage/v1/version`, time to first byte | 192–232 ms; 566–669 ms in 8 of 19 | **36–91 ms**. The old project at the same moment: 202–556 ms. |
| Slovakia → `slovko.eu/get-app` (a function, now `fra1`) | 158–243 ms | **69–131 ms** |
| Slovakia → `slovko.eu/api/tts`, a CDN miss | 345–817 ms | **142–173 ms** |
| Slovakia → `slovko.eu/api/tts`, a CDN hit | 47–72 ms | 24–83 ms (the CDN, unchanged) |

The first pass, minutes after the deployment, took 0.4–1.6 s for the function
routes: cold starts, which every deploy brings (memory note *vercel-deploy*).

Seen in passing: the first round of `/api/tts` from four Slovak probes at once
took **7.0–8.5 s**, when the function hadn't run for a while. The region
doesn't cause that (the next rounds took under 1 s), and the move won't fix
it. It's worth a look on its own.

Sources: Supabase's *Restore to a new project*, *Backup and Restore using the
CLI*, *Migrating Auth Users Between Projects*, *Change Project Region* and
*Database Backups* pages, and Vercel's *Configuring regions for Vercel
Functions* (all read 2026-11-06).
