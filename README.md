# Slovko

## Description
* This is a language learning app for Slovakian, meant to be distributed commercially.
* From tech point of view this is a fairly simple webapp whose main functionality is a sequence of units/lessons/exercises. Exercises come in 13 different types, with much more emphasis on grammar and reading than existing gamified language apps like Duolingo.
* We use ElevenLabs API for text-to-speech generation and speech-to-text recognition.
* An FSRS spaced repetition system is embedded into the course: words are added to the user's deck upon encounter. The word review exercises are aware of user's prior proficiency with particular words, allowing for a dynamic word-review difficulty: from multiple-choice-recogntion to writing-word-from-meaning.

The contents of the course have been written by an agent based on a few provided textbooks. Five source (learner) languages are supported: English, Ukrainian, Russian, Uzbek, Georgian.The current pipeline involves several rounds of reviews, post-writing additions and rebalances/rearrangements. See CONTENT-PIPELINE.md for details. Iterating on the prompt with which Claude writes a language course comprised a major part of my work (as can be seen by the number of commits to CONTENT-PIPELINE.md). 

This approach of vibe-writing has non-immediately-obvious benefits. One thing Claude can do which human writers (reasonably) can't is provide a specific contextual explanation for every mistake a learning can make in each of thousands of exercises. Another one is the extent to which Claude's explanations are tuned to the learner's native language (a demo of this can be found on the landing page). 


## Verification

This is just a webapp, and rather simple one at that.
1) I started with independent fresh-context audits by Fable 5.2, Astra 6.1, Neon. Only the first round by Astra surfaced some mild vulnerabilities, which Opus then fixed. 
2) The app is simple. There are like 3 user states: {guest, signed-in, premium} and no more than a handful of views: {landing page, account page, /learn, tests, lessons}. I just manually tried going through every possibility in the product States X Pages to make sure everything functions as expected.
3) Then there was the matter of verifying content. Things like: audio recording and illustrations being wired to the right exercises. My partner on this project manually went through all of A1 and A2 and majority of B1 to check this. This surfaced a few instances of unvoiced text, which we fixed.
4) Lastly, there is a matter of whether the generated course contents are good. Which is vague, and concerns such aspects as interestingness, difficulty, variety. Our plan is to enroll free testers from facebook (who are self-motivated to learn the language) and collect analytics of their usage and make adjustments based on that. 


Claude-maintained repo description follows after this.
----------------------------

A Duolingo-style web app for learning Slovak, in three courses: A1, A2 and B1.
Each follows the syllabus order of its *Krížom-krážom Slovenčina* textbook
(A1, A2, B1); the lesson content is original.

**Stack:** Next.js 16 (App Router, Cache Components) · Tailwind 4 · Supabase
(auth + Postgres) · Stripe (Premium subscriptions, single courses) · ElevenLabs (TTS + STT)

```bash
npm install
cp .env.example .env.local   # fill in what you have
npm run dev                  # http://localhost:3000
```

Every service is optional locally. With Supabase configured, lessons require
an account (the proxy redirects signed-out visitors to /login), except A1's unit 1,
which a signed-out visitor plays in a browser, its progress kept on the device until
they sign up or in (`openToGuests` in `src/lib/course/courses.ts`); without Supabase the
app runs in guest mode throughout (progress in localStorage). Without ElevenLabs, audio falls back to the
browser's speech synthesis and speaking exercises can be skipped.

## Project layout

| Path | What |
| --- | --- |
| `src/lib/course/` | Course content, one file per unit: A1 in `units/`, following Krížom-krážom A1 (Lekcia 1–10), A2 in `a2/units/` and B1 in `b1/units/`. Server-only; the browser receives one lesson at a time. |
| `src/lib/course/translations/` | Ukrainian, Russian, Uzbek and Georgian versions of every translation and explanation (one JSON catalog per unit and language); A2's and B1's are in `a2/translations/` and `b1/translations/`. |
| `src/lib/i18n/` | Interface strings in uk / en / ru / uz / ka, and the learner's language (device + account). |
| `src/lib/answers.ts` | Answer checking: accent-insensitive typing with typo tolerance, and speech graded word by word with the recogniser's quirks forgiven. |
| `src/components/lesson/` | Lesson player and the exercise types: intro and grammar cards, choice, fill, build, listen, match, speak. |
| `src/components/app-provider.tsx` | Auth session, XP, streak, completed lessons; syncs to Supabase when signed in. |
| `src/app/api/tts` | Course audio, served from the Supabase Storage cache (`npm run generate:audio` fills it). Only course phrases are accepted. |
| `src/lib/analytics.ts` | Tester analytics: answers, lesson starts, finishes and quits, and problem reports, batched to Supabase (`answer_events`, `lesson_events`, `problem_reports`). What's logged and the queries to read it: [ANALYTICS.md](ANALYTICS.md). |
| `src/app/api/stt` | ElevenLabs speech-to-text (Scribe), biased towards the expected sentence's words. Requires sign-in, with hidden per-user and monthly caps (`src/lib/stt-quota.ts`). Each answer is logged (no audio) in `stt_attempts`. |
| `src/app/api/stripe/*` | Checkout, customer portal, webhook. |
| `supabase/migrations/` | Database schema with RLS. |
| `src/lib/platform.ts` | Browser or phone app: the one place that tells them apart. The app, its plan and every way it differs from the site: [MOBILE.md](MOBILE.md). |
| `public/sw.js` | Service worker: keeps opened pages, pictures and audio for offline use. Icons and launch screens: `npm run app:assets`. |

## Native languages

Learners pick Українська, English, Русский, Oʻzbekcha or ქართული: at sign-up,
in the footer, or on their profile. It sets the interface language and the language of every
translation and grammar explanation in the course (the Slovak and its audio
are shared). The choice is stored on the device and, when signed in, in
`profiles.native_language`.

- Interface strings: `src/lib/i18n/messages/{en,uk,ru,uz,ka}.ts` (the type
  checker makes the other four define every English key).
- Course: English lives in the unit files; Ukrainian, Russian, Uzbek and
  Georgian in `src/lib/course/translations/` (A2's and B1's in their course's
  own `translations/`). See
  [src/lib/course/TRANSLATING.md](src/lib/course/TRANSLATING.md).

## Adding lessons

Read [src/lib/course/AUTHORING.md](src/lib/course/AUTHORING.md) (lesson
structure, exercise rules, grammar cards, the cast, what may and may not be
taken from the textbook). Then check your unit:

```bash
npm run course:ids              # give new exercises their ids
npm run validate:course -- u3   # one unit; omit the argument for the whole course
npm run i18n:sync               # after changing English text: update the uk/ru/uz/ka catalogs
```

The validator also checks the four translated catalogs: missing or
stale translations (the English changed since) are errors.

Every Slovak string in the course is automatically allowed for TTS.

## Setting up services

### Supabase (accounts + progress)

1. Create a project at supabase.com.
2. Run the files in `supabase/migrations/` in order, from `0001_init.sql` on, in the SQL editor.
3. Copy the project URL, publishable key and secret key into `.env.local`.
4. Authentication → URL Configuration: add `http://localhost:3000/auth/callback`
   (and your production URL) to the redirect URLs.
5. Optional: "Continue with Google". The button goes through the site's own
   redirect (`/auth/google`), so Google's screen names Slovko, not Supabase. In
   Google Cloud, a web OAuth client with the redirect URIs
   `https://slovko.eu/auth/google/callback` and
   `http://localhost:3000/auth/google/callback`; its ID and secret in
   `GOOGLE_WEB_CLIENT_ID` and `GOOGLE_WEB_CLIENT_SECRET`; and in Supabase, the
   Google provider enabled with that ID (and the app's iOS client ID) in Client IDs.

Dev mode for lessons is a per-account flag. With it, every exercise bar opens, a checked
exercise can be answered again ("Change answer"), and `?step=` links work. Set it in
the SQL editor; it takes effect at the account's next sign-in, or within the hour:

```sql
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"dev": true}' where email = '…';
```

### Stripe (Premium subscription, single courses)

1. Create a product "Slovko Premium" with a monthly and a yearly recurring price.
   Put the price IDs in `STRIPE_PRICE_MONTHLY` / `STRIPE_PRICE_YEARLY`, and the
   displayed amounts in `src/lib/plans.ts`.
2. For each course sold on its own, a product ("Slovko A1 course") with one
   one-time EUR price whose **lookup key** is `course_<id>` (`course_a1`,
   `course_a2`, `course_b1`). No env vars: checkout finds the price by its key.
   Displayed amounts are `coursePrices` in `src/lib/plans.ts`. The webhook writes
   a row in `course_entitlements` (migration 0009) per purchase. A bundle (A1
   and A2 together, `bundles` in `src/lib/plans.ts`) is one more product, whose
   price's lookup key is `bundle_<courses>` (`bundle_a1_a2`); its payment
   writes a row for each course (migration 0010).
3. Enable the customer portal (Settings → Billing → Customer portal).
4. Local webhooks:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   Put the printed `whsec_…` in `STRIPE_WEBHOOK_SECRET`. In production, add an
   endpoint for `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`, `customer.subscription.*`,
   `charge.refunded` and `charge.dispute.closed`.
5. Managed Payments (Stripe as the seller, handling VAT; DEBT.md): every price
   includes tax and every product has the tax code `txcd_20060058`.
   `npm run stripe:managed` checks that, and `-- --apply` sets it, in the mode
   of `STRIPE_SECRET_KEY`. Checkout uses it when `STRIPE_MANAGED_PAYMENTS=true`.
6. Before Stripe, the website asks for a tick box: access starts at once, which ends the
   EU's 14-day right to withdraw from a course (Premium keeps it, for the unused part)
   (`ConsentDialog` in `src/components/checkout.tsx`; the terms, "Your right to withdraw"). Checkout refuses
   without it and records it in the metadata (`withdrawal_waiver`, `terms`); the webhook
   then sends the purchase email through Resend (`src/lib/email/purchase-email.ts`).
   Who sells is `SELLER` in `src/lib/seller.ts`, which the legal pages and the email name.
7. Live mode: `npm run stripe:live` reports, and `-- --apply` creates, the live copies of
   the test prices (same amounts and lookup keys; Premium's get `premium_monthly` and
   `premium_yearly`), reading with the test key and writing with `STRIPE_LIVE_SECRET_KEY`.
   The order of the whole switch is in DEBT.md, "Web sales".

### ElevenLabs (voice)

Set `ELEVENLABS_API_KEY`, and pick a native Slovak voice from the Voice
Library for `ELEVENLABS_VOICE_ID`. Defaults: `eleven_multilingual_v2` for TTS,
`scribe_v2` for STT.

Pre-generate all course audio into Supabase Storage (B1's alone was about
193,000 characters; re-runs only generate new or changed phrases):

```bash
npm run generate:audio -- --dry-run   # what's missing and what it costs
npm run generate:audio -- --prune     # generate, and delete clips no longer used
```

In production set `TTS_LIVE_GENERATION=false` so requests never spend credits.
Speech-to-text is capped per user per day (`STT_DAILY_LIMIT`, default 100) and
for all users per month (`STT_MONTHLY_LIMIT`, default 20,000); past a cap the
learner sees a friendly "try tomorrow" message and can skip the exercise.
Each transcription is sent the expected sentence's words as keyterms, which
costs 20% more. Every answer is logged in the `stt_attempts` table: the
sentence, what was heard and the grade, but no audio (read it in the Supabase
Table Editor to see where speaking goes wrong).

### Resend (sign-up emails and contact form email)

Sign-up confirmation emails come from Slovko, not Supabase: Supabase's Send
Email hook (Authentication → Hooks, HTTPS) calls `/api/auth/send-email`, which
writes the email in the learner's language and sends it through Resend from
`AUTH_EMAIL_FROM` (default `Slovko <hello@slovko.eu>`; the domain must be
verified in Resend). Its link leads to `/auth/confirm`, a page with one button:
the token is used only on that tap, since mail filters open every link to
check it (Microsoft's did within seconds and spent the first one). The tap
signs the learner in wherever the link was opened. Sign-in's "Forgot password?"
sends the same kind of email, whose link goes on to `/account/password`. It needs `RESEND_API_KEY` and `SEND_EMAIL_HOOK_SECRET`
(the hook's secret); while the hook is on and they're missing, sign-ups fail.
The words are in `src/lib/email/auth-email-copy.ts`.

Messages from `/contact` are stored in the `contact_messages` table (read them
in the Supabase Table Editor), and with `RESEND_API_KEY` set each one is also
emailed to `hello@slovko.eu` (which Porkbun forwards to the owner), from
`hello@slovko.eu`; replying answers the sender. `CONTACT_TO_EMAIL` and
`CONTACT_FROM_EMAIL` change those addresses.

### RevenueCat (In-App Purchase in the app)

The phone app sells Premium and the courses through Apple's In-App Purchase, by way of
RevenueCat (MOBILE.md, "Payments"; the setup steps are in APP-STORE.md). `NEXT_PUBLIC_REVENUECAT_IOS_KEY` is RevenueCat's public iOS SDK key (`appl_…`),
read at build time: without it the app sells nothing and says buying is coming soon.
`REVENUECAT_SECRET_KEY` (a secret API key, `sk_…`) lets the server read an account's
purchases from RevenueCat after a purchase or restore (`/api/purchases/sync`) and on
every webhook. `REVENUECAT_WEBHOOK_AUTH` is the Authorization header value set on
RevenueCat's webhook (`https://slovko.eu/api/revenuecat/webhook`). What the App Store
sold lands in the same tables as Stripe's sales (`subscriptions` rows with `apple:` ids,
`course_entitlements` rows with source `apple`; `src/lib/app-store-sync.ts`).

### Sign in with Apple (revoking on deletion)

Apple requires an app with Sign in with Apple to revoke it when the account is
deleted. In the app, deleting an Apple account asks Apple's sheet for a one-time
code, and `/api/account/delete` trades it for the learner's token and revokes it
(`src/lib/apple-revoke.ts`). That needs the Sign in with Apple key: set
`APPLE_KEY_ID` (the key's ID, as in its file name `AuthKey_<key id>.p8`) and
`APPLE_PRIVATE_KEY` (the file's contents, the `-----BEGIN PRIVATE KEY-----`
lines included) on the host. Without them the account is still deleted, with a
log line saying nothing was revoked. The same key makes the site's client secret
in Supabase (DEBT.md, "Renew Apple's client secret").

## Known limitations (MVP)

- XP and streak are written by the client, so a determined user can
  edit them. Premium status and bought courses are only written by the Stripe
  webhook.
- Premium units are gated in the UI only: any signed-in user can open a
  premium lesson's URL directly.
- Speaking checks compare the transcript to the target phrase. Open-ended
  answers will need an LLM grader (planned).
