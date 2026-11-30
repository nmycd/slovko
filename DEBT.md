# Debt

What's unfinished, half-done or waiting on someone. Two kinds:

- **Needs the owner:** keys, accounts, payments and decisions that code can't
  do. Each says where to click and what to set.
- **Tech and content debt:** shortcuts in the code or course, and what fixing
  them involves.

Jobs that come back on a schedule, such as renewing Apple's client secret, are
in [MAINTENANCE.md](MAINTENANCE.md).

Production is https://slovko.eu (Vercel Hobby, deploys every push to
`main`); the old https://slovko-eight.vercel.app sends page loads there. After
changing a Vercel environment variable, redeploy.

## Needs the owner

### High priority

- [x] **Sign-up emails from slovko.eu.** Supabase's built-in sender is meant
  for testing: it allows only a few auth emails an hour and often lands in
  spam. Since 2026-11-06 Supabase's Send Email hook (on) calls
  `/api/auth/send-email`, which sends Slovko's own email through Resend from
  `hello@slovko.eu`, in the learner's language (README, *Resend*). `slovko.eu`
  is verified in Resend (Ireland), with its records and a `_dmarc` policy
  (`p=none`) at Porkbun; `RESEND_API_KEY` and `SEND_EMAIL_HOOK_SECRET` are on
  Vercel. The owner's Gmail test arrived, and its link signed in. Left:
  - The uz and ka wording wants a native speaker's read.
  - Microsoft 365 (an iu.edu test address) opened the link with its robot and
    the email never reached the inbox or Junk (quarantined or dropped): a new
    domain has no reputation yet. Check again with a Microsoft address in a
    few weeks.
  - Optional: Porkbun's email forwarding for `hello@slovko.eu`, so replies
    reach a real inbox (they bounce today).
- [x] **Sign-up presses and dead links** (2026-11-08). A tester pressed
  "Create account" again and met Supabase's one-email-a-minute limit, in
  English; a later press sent a second email, and Supabase keeps only the
  newest link, so the first one died. Sign-up now turns into "Check your
  email" with a timed "Send it again", Supabase's errors are translated
  (`src/lib/auth-errors.ts`), and a used or replaced link says so. Worth
  knowing: when an unconfirmed email sign-up later signs in with Google for
  the same address, Supabase merges them and drops the password (that
  tester's account is Google-only now). The owner clicked the new sign-up
  through the same day.
- [x] **"Forgot password?"** (2026-11-06). Sign-in's link asks for the
  email; Supabase sends the reset email through the hook; its link signs the
  learner in (`/auth/confirm`) and goes on to `/account/password`. The owner
  tested it the same day, after raising Supabase's email rate limit
  (Authentication → Rate Limits; the default allows 2 emails an hour).
- [ ] **Rotate the Gemini API keys.** Two Gemini keys were pasted into a chat
  on 2026-10-14. In Google AI Studio, delete the unused one (the free-tier key
  starting `AQ.`) and rotate the live one, then update `GEMINI_API_KEY` in
  `.env.local`. It's used only by the local illustration tools, never on Vercel.
- [ ] **Tell testers what's recorded.** Since October 2026 the app logs every
  answer, lesson start, finish and quit, and problem reports, for calibrating
  the course (ANALYTICS.md). Send testers the paragraph in ANALYTICS.md,
  *Consent*, with their invitation. Every signed-in account is logged, not
  only testers: before anyone else signs up, the privacy policy has to cover it
  (see *Legal pages*). Retention: 180 days, reports a year (a daily `pg_cron`
  job); a tester who asks to be deleted is deleted with their account in
  Supabase → Authentication.
- [ ] **Contact form emails (Resend).** Messages are stored in Supabase
  (`contact_messages`); read them in the Supabase table editor. To also get
  each one by email: create a Resend API key, and on Vercel set
  `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (your inbox). Without a verified
  domain, Resend only delivers to your Resend account's own address. Once the
  domain is verified, set `CONTACT_FROM_EMAIL` too.

### The phone app

The plan, the decisions (2026-10-27) and what the app does differently:
[MOBILE.md](MOBILE.md).

- [ ] **Put the app in the App Store.** It's on TestFlight only (internal
  testers), so the site's "Slovko is better in the app" card says "Coming soon
  to the App Store". The app sells through In-App Purchase (2026-11-30; the
  free first version of 2026-11-25 was undone the same week: see *In-App
  Purchase setup* below, which comes first). Done in code for the review: no
  dev mode or tester Premium in the app except for developer accounts (so a
  demo account meets the app and its store as they ship, but the owner's own
  account still shows the Dev badge: don't take screenshots with it), no "coming soon" tab (the driving exam), a yes asked before the first
  recording goes to ElevenLabs (guideline 5.1.2(i)), Sign in with Apple revoked
  when an Apple account is deleted in the app (guideline 5.1.1(v)), and iPhone
  only (no iPad screenshots needed; iPad can come in a later version, never be
  dropped once in). Left for the owner:
  - Accept Apple's updated Program License Agreement (developer.apple.com →
    Account, as the account holder). Until then uploads fail ("PLA Update
    available", then "No signing certificate iOS Distribution found"); the
    iPhone-only build archived on 2026-11-25 but couldn't be uploaded. After
    accepting, `npm run app:upload` sends a build that has every change above
    (shell 7, with In-App Purchase, since 2026-11-30).
  - Set `APPLE_KEY_ID` (YSPZ43Z6HW, from the key's file name) and
    `APPLE_PRIVATE_KEY` (the `.p8` file's contents) on Vercel, production, so
    deleting an Apple account revokes it (README, "Sign in with Apple").
  - A demo account for App Review: email and password, confirmed, not a
    developer account, ideally with a few lessons done. It must not own
    anything, so the reviewer can buy (Apple's sandbox, free) and restore.
  - On a real iPhone, with the build to submit: Sign in with Apple in the app
    (not tried yet), an email sign-up and its email, a lesson with speaking
    (the new yes, then the microphone prompt), a start offline, the reminders
    prompt, and deleting an Apple account (Apple's sheet should come up).
  - In App Store Connect → the Slovko app: description, keywords, iPhone
    screenshots (6.9"), the support URL (`/contact`) and privacy policy URL
    (`/privacy`), category Education, the age rating questions, the App Privacy
    answers (email and name, user ID, usage data from the answer logs, audio
    sent to ElevenLabs, purchase history; all linked to the account, none
    used for tracking), and review notes: the demo account, that everything
    needs an account, where the purchases are (a locked unit's lesson, the
    pricing page from Profile → Go Premium, "Restore purchases" there and in
    Profile), and what's native (Apple and Google sign-in, In-App Purchase,
    haptics, reminders, offline lessons, speaking, swipe gestures).
    Keep exam wording careful: nothing official (test prep notes). Then pick
    the TestFlight build → Submit for Review.
  - The shell opens slovko.eu since 2026-11-05. Once
  it's listed, put its link in `STORE_URLS.ios` in `src/lib/platform.ts`. That
  one change makes everything that points at the app lead to it: the phone
  card's "Get the app" button, the App Store badges (under the landing page's
  sign-in buttons, and in "Slovko on your phone" in the course path's side
  column and in Profile, all shown already as "coming soon"), Safari's own
  banner, `/get-app`, and the "please update" link (MOBILE.md, "Getting the
  app").
- [ ] **In-App Purchase setup** (the code is in since 2026-11-30, shell 7: MOBILE.md,
  "Payments"; nothing sells in the app until these are done):
  1. App Store Connect → Business (Agreements, Tax, and Banking): the Paid
     Applications Agreement active, with a bank account and tax forms. Sandbox
     purchases need it too. Optional: the Small Business Program (Apple keeps
     15% instead of 30%).
  2. App Store Connect → Slovko → Monetization → Subscriptions: a group
     "Slovko Premium" with `com.slovko.app.premium.monthly` (1 month, €9.99)
     and `com.slovko.app.premium.yearly` (1 year, €99.99; the pricing page
     says "2 months free", which holds at those prices).
  3. … → In-App Purchases, type Non-Consumable: `com.slovko.app.course.a1`
     (€19.99), `com.slovko.app.course.a2` (€39.99), `com.slovko.app.course.b1`
     (€59.99), `com.slovko.app.bundle.a1a2` (€49.99). Each product, the
     subscriptions too, needs a display name, a description and a review
     screenshot (the app's pricing page). The first ones go to review with the
     app version: add them in the version's "In-App Purchases and
     Subscriptions" section before submitting.
  4. RevenueCat: an account and a project "Slovko" with an App Store app
     (bundle id `com.slovko.app`), its In-App Purchase key (App Store Connect →
     Users and Access → Integrations → In-App Purchase, a `.p8`, with the
     issuer id), the products imported. Entitlements are optional (the server
     goes by product ids). Keep the restore behaviour at "Transfer to new App
     User ID" (the server follows transfers).
  5. Vercel, production: `NEXT_PUBLIC_REVENUECAT_IOS_KEY` (RevenueCat →
     API keys, the public iOS key, `appl_…`; a public key, read at build time,
     so redeploy after), `REVENUECAT_SECRET_KEY` (a secret API key, `sk_…`),
     `REVENUECAT_WEBHOOK_AUTH` (a long random value of your own).
  6. RevenueCat → Integrations → Webhooks: URL
     `https://slovko.eu/api/revenuecat/webhook`, Authorization header the
     same value as `REVENUECAT_WEBHOOK_AUTH`; send its test event (answers 200).
  7. After the license agreement, `npm run app:upload` (shell 7), then in
     TestFlight with a Sandbox account (App Store Connect → Users and Access →
     Sandbox; on the phone, Settings → App Store → Sandbox Account): buy A1,
     "Restore purchases", subscribe, cancel in Settings, and see each come
     through (the lesson opens; Profile shows the plan).

### Domain and name

- [x] **Pick and buy a domain.** slovko.eu, bought at Porkbun on 2026-11-05.
  Its DNS is at Porkbun: two A records to Vercel and www as a CNAME to Vercel.
  In Vercel, www redirects to slovko.eu. Others were taken by live sites:
  slovko.com (a Balkan word game), slovko.app and slovko.sk.
- [x] **Put slovko.eu in an eligible holder's name** (2026-11-05, the owner).
  It was first registered with the owner's US address. A .eu holder must be an
  EU or EEA citizen, someone living in the EU or EEA, or a company there. The
  registration is now in the partner's name; he lives in Slovakia. The Porkbun
  account stays the owner's. Keep the holder's email one he reads: the
  registry's checks go there.
- [x] **Check the "Slovko" name before investing in the brand** (2026-11-05).
  No trademark "Slovko", registered or applied for, anywhere in TMview. That
  covers the EUIPO, every EU office (Slovak and Czech among them), Ukraine,
  Russia, the US, the UK and WIPO's Madrid marks. The Slovak office's own
  register, updated that day, has no "Slovko" either; its near-matches,
  SLOVKONCERT and SLOVKOLA, are long dead. Live marks nearby in software (9) or education (41):
  - SŁÓWKO WYDAWNICTWO: a Polish publisher (Poltext), registered in Poland
    for classes 9 and 41. It could oppose an EU-wide "Slovko" filing, which
    covers Poland too.
  - SLOVEKO: a Slovak company with class 9 but not education.
  The name is free but crowded. slovko.app is a Ukrainian-language flashcard
  app for learning languages, with no trademark of its own. slovko.com and
  slovko.sk are word games. This was a register search, not a lawyer's
  clearance.
- [ ] **After the domain** (begun 2026-11-05). Done:
  - It's in Vercel, and `NEXT_PUBLIC_SITE_URL` is `https://slovko.eu`, which
    is where Stripe sends people back.
  - Supabase's Site URL is `https://slovko.eu`, with `https://slovko.eu/**`
    added to the redirect URLs and the vercel.app ones kept.
  - The Stripe test webhook now goes to `https://slovko.eu/api/stripe/webhook`
    (`we_1UYVkiBFKEU0K2zyZRAbYZRx`), with its secret only in Vercel. The old
    endpoint, `we_1UQfYvBFKEU0K2zyCkRy9pA4`, is disabled, not deleted.

  - Signing in on slovko.eu works; the owner checked it on 2026-11-05.
  - Resend verified `slovko.eu` on 2026-11-06 (see *Sign-up emails from
    slovko.eu*).
  - The app shell opens `https://slovko.eu` (`capacitor.config.ts`), and
    `WKAppBoundDomains` lists slovko.eu instead of the vercel.app address;
    TestFlight build of 2026-11-05. Native Apple and Google sign-in use ID
    tokens, not redirects, so they don't depend on the address (both sheets
    open in the simulator). Earlier TestFlight builds opened
    slovko-eight.vercel.app; none is installed any more (the owner,
    2026-11-06).
  - Page loads on slovko-eight.vercel.app, in browsers and the app alike, go
    on to the same page on slovko.eu (a 308 from `src/proxy.ts`, 2026-11-06).
    API calls and Next's data requests from a tab left open still get
    answers there. Sessions are per address, so people sign in again on
    slovko.eu.

  Still open:
  - **Google's sign-in screen named Supabase** (fixed 2026-11-09): "Choose an
    account to continue to vjcabyqwiylgclxyjxkj.supabase.co" (seen 2026-11-06
    and again 2026-11-09), although Branding (home page `https://slovko.eu`, privacy
    policy, authorized domain `slovko.eu`) was verified and published. Google
    names the address it sends people back to, which was Supabase's, so
    Branding alone can't change it. Since 2026-11-09 the site's Google button
    goes through slovko.eu's own redirect (`/auth/google` →
    `/auth/google/callback`, `src/lib/google-web-sign-in.ts`): Google's code
    is traded for an ID token on our server and handed to
    `supabase.auth.signInWithIdToken`, as the app does. Live since
    2026-11-09: Google's page says "Sign in to continue to Slovko", with
    Slovko's privacy policy and terms. The client is a new web client
    ("slovko web") in the Google Cloud project "slovko" (974006441459), beside
    the iOS client; its ID and secret are `GOOGLE_WEB_CLIENT_ID` and
    `GOOGLE_WEB_CLIENT_SECRET` on Vercel and in .env.local, and its redirect
    URIs are `https://slovko.eu/auth/google/callback` and
    `http://localhost:3000/auth/google/callback`. Since de6f895 every Google
    sign-in on the web goes through it, locally too; Supabase's own Google
    redirect is no longer used, so Supabase only checks ID tokens (from the
    site and the app). Supabase's Google Client IDs: the old web client
    (project 668612214320, kept first, harmless), the iOS one, slovko web.
    - [x] The owner's own Google sign-in on slovko.eu, start to finish, in a
      private window (2026-11-09): it worked. A local one reaches Google's
      "continue to Slovko" page.
    - [ ] Owner: delete the old web client `668612214320-oniqjv…` and, if the
      project holds nothing else (API keys such as Gemini's, billing), shut
      project 668612214320 down. Don't give slovko web Supabase's callback:
      supabase.co would join the project's authorized domains, which
      branding wants verified as ours.
  - Google Search Console: `slovko.eu` is verified there (for Branding);
    submit `https://slovko.eu/sitemap.xml` if not done yet. The site has a
    robots.txt, a sitemap and canonical links to slovko.eu since November
    2026; the vercel.app address answers with `X-Robots-Tag: noindex`.
- [ ] **If the name changes: Apple's and Google's identifiers.** What people
  see changes freely: the app's name (`appName` in `capacitor.config.ts`, then
  `npm run app:sync`), its App Store name, and the Services ID's description,
  which Apple's sign-in page shows ("sign in to Slovko web"). The identifiers
  carry "slovko" and are another matter: the bundle id `com.slovko.app` (the
  App ID), the Services ID `com.slovko.app.web`, and the in-app products
  `com.slovko.app.course.*` (MOBILE.md). Once the app exists in App Store
  Connect its bundle id can never change, and a new one is a new app that
  learners would have to download again: rename them before that, or keep them.
  Renaming means doing MOBILE.md's "Setting up sign-in" again: a new App ID with
  Sign in with Apple; a new Services ID (same Supabase domain and return URL);
  the key configured for the new App ID; a new client secret (it names the
  Services ID); both new ids in Supabase's Apple Client IDs, the Services ID
  first; a new iOS OAuth client in Google Cloud for the new bundle id, and its
  client ID in Supabase and in the code. In the repo: `appId` in
  `capacitor.config.ts`, `PRODUCT_BUNDLE_IDENTIFIER` in
  `ios/App/App.xcodeproj/project.pbxproj`, the Apple `clientId` and
  `GOOGLE_IOS_CLIENT_ID` in `src/lib/native-sign-in.ts`, the Google URL scheme
  in `ios/App/App/Info.plist` (`npm run -s app:check` names it), and the
  product ids in MOBILE.md and RevenueCat.

### Before taking real money

- [ ] **End the tester phase.** Every signed-in account gets dev mode and Premium in
  the app (`everyoneTests` in `src/lib/env.ts`). Set it to `false` before launch, so
  Premium again means a subscription and dev mode only the accounts flagged for it.
  Testers keep what they bought in test mode (the owner, 2026-10-29): their
  `course_entitlements` rows (`livemode = false`) stay valid, nothing to wipe.
  Still open: a test-mode Premium *subscription*. Once Stripe goes live, the
  test-mode webhook goes quiet, so its `profiles.is_premium = true` would never
  end. Decide whether that is a test buy to keep (Premium for good) or to
  reset at the switch (`subscriptions` rows hold the test ids).

- [ ] **Leave Vercel Hobby.** Its terms forbid commercial use, so Stripe stays
  in test mode there. Move to Vercel Pro (about $20 a month) or a small droplet
  (about $6 a month, `next start` behind Caddy) before switching on live
  payments.
- [x] **Move Supabase and the functions to Frankfurt** (switched 2026-11-30,
  20:22 UTC). The database, sign-in and audio are now in the Supabase project
  `lmscciqhxwtfdyvymios` (eu-central-1), and the functions in `fra1`
  (`vercel.json`); before, they were in Oregon and Virginia (`iad1`). From
  Bratislava, a browser's request to Supabase went from about 210 ms (often
  570–670) to 36–91 ms, and an audio clip not yet in the CDN from about 410 ms
  to about 160 ms. Everyone was signed out once, and sign-ups paused for
  3½ minutes. The plan, the timeline and the measurements are in
  [MIGRATION.md](MIGRATION.md).
  - [ ] Still open there: around 2026-12-02, copy the rows the old project
    took after the switch (3.2). From 2026-12-14, the owner deletes the old
    project `vjcabyqwiylgclxyjxkj` and its Apple domain and return URL, and
    code drops its hook secret (3.3).
  - Google sign-in on the new project (Authentication → Sign In / Providers →
    Google): enabled, "Skip nonce checks" off, Client IDs
    `974006441459-attgo9hutkgekuv70mps0pskhghk81kj.apps.googleusercontent.com,974006441459-986e1qk6hmd3pfkm168c9iohl2ecm45b.apps.googleusercontent.com`
    (slovko web, then iOS), and slovko web's secret (`GOOGLE_WEB_CLIENT_SECRET`
    in .env.local). Nothing changes in Google Cloud: Google sends learners
    back to slovko.eu, not to Supabase.
- [ ] **Stripe live mode:** live keys and prices, plus a live webhook endpoint
  and its secret, all set on the production host. The single courses need live
  one-time prices with the same lookup keys as in test mode (`course_a1`,
  `course_a2`, `course_b1`, and the A1 + A2 bundle's `bundle_a1_a2`; README,
  Stripe), and the endpoint the same seven
  events as the test one (`checkout.session.completed`,
  `checkout.session.async_payment_succeeded`, `customer.subscription.*`,
  `charge.refunded`, `charge.dispute.closed`).
- [ ] **Legal pages:** the privacy policy is live at `/privacy` since
  2026-11-03 (English only; operator "Slovko", contact form, answers within 30
  days). Keep it in step: a new table, service or retention period changes it.
  Still owed: terms of service, and a refund and cancellation policy
  (Stripe expects one). For single courses (the owner, 2026-10-29): refunds by
  hand from the Stripe dashboard on request; a full refund or a lost chargeback
  takes the course back by itself, a partial refund doesn't. EU buyers have 14
  days to withdraw from a digital purchase unless they agree at checkout that it
  starts at once and they lose that right: Stripe Checkout can ask for that
  (`consent_collection` or `custom_text`) once the terms exist. Link them in the footer. Decide on a cookie notice: the
  app only uses its own functional storage today.
- [x] **Sign-in limits for launch** (2026-11-30; MIGRATION.md, *Rate limits*,
  has the table).
  - Resend is on **Pro**: $20 a month, 50,000 emails, no daily cap. Overage
    billing stays off unless turned on, so sending stops at 50,000.
  - Both Supabase projects send at most **500** emails an hour and have **IP
    Address Forwarding** on. The other limits are Supabase's defaults.
  - The server's sign-in calls pass on the learner's address
    (`Sb-Forwarded-For`, with the secret key; `src/lib/supabase/sign-in-key.ts`).
    Those are Google on the site, `/auth/callback`, email links and the
    proxy's refresh. A sign-in email Resend refuses as too fast (more than
    10 a second) is retried once.
  - Checked on the live project the same day: one made-up address was refused
    after 30 email-link checks while this Mac's own went through, so each
    learner has their own bucket. The owner's Google sign-in on slovko.eu
    worked in a private window after the change.

### Housekeeping

- [ ] **Supabase redirect URLs:** remove the old trycloudflare.com tunnel
  entries.
- [ ] **Stray test account:** the Google account used in the first Google
  sign-in attempt became a separate free user. Delete it in Supabase → Auth if
  you don't need it. Your main account now has Google linked.
- [ ] **Vercel preview deployments** have no environment variables (only
  Production is set), so branch previews can't sign in or pay. Add Preview
  values if you want previews.

## Tech debt

- **Testing switch:** `NEXT_PUBLIC_UNLOCK_ALL_LESSONS=true` lives in the local
  `.env.development.local`. It opens every lesson, skips Premium, and enables
  `?step=N` deep links. It must never be set on production (it isn't). Delete
  the file when you don't need it.
- **Word clips are checked by machine, not by ear.** Since October 2026 every
  word the app plays by itself (899 tiles, 246 single words) comes from a take of
  words said one at a time (CONTENT-PIPELINE.md, stage 9, "Short words are never
  voiced on their own"). The script checks each clip has a pause on both sides,
  length and loudness; a tester has heard a few exercises, nobody all of them.
  Two tiles ("Dám", "si" in u6-l7) still play the words' phrase clips. The old cut
  clips (tiles/, and A to D, E1 in tile-styles/) are no longer played anywhere (the
  dev-mode comparison rows are gone) and can be deleted from Storage; `--prune`
  deletes tiles/.
- **No automated tests; checks run in CI** (`.github/workflows/checks.yml`,
  since November 2026): types (after `next typegen`), lint, every course and
  its translations (A1, A2 and B1, each named in the workflow), the app shell
  and every model test (`model-test:check -- --all`), on every push to main
  that isn't only docs. Until 2026-11-09 the course and translation steps
  checked A1 alone and the model-test step only the first A2 test. A red run doesn't stop Vercel's deploy. The word-forms
  check runs too but doesn't fail the run yet: 13 reading words were missing
  from the table on 2026-11-06. The repo is private, so runs use GitHub's free
  Actions minutes (2,000 a month); a run takes about two minutes.
- **Offline copies are new** (October 2026). A service worker (`public/sw.js`)
  keeps pages, pictures and audio a learner has opened, for offline use. If it
  misbehaves, the kill switch is `OFFLINE_COPIES` in
  `src/components/service-worker.tsx` (MOBILE.md, "Offline").
- **No error tracking.** Production errors are only visible in Vercel's logs.
  Consider Sentry (or Vercel's own tools). Usage analytics are the tester
  tables (ANALYTICS.md), nothing on pages or traffic.
- **No dashboard** (asked for 2026-11-30). To see how Slovko is doing today, you
  run ANALYTICS.md's SQL in Supabase and look at Stripe and ElevenLabs
  separately. Wanted: one staff-only page (say `/admin`, for `app_metadata.dev`
  accounts, read on the server with the secret key; the ElevenLabs key stays
  there too), leaving dev accounts out as the queries do. It would show:
  - **New users:** sign-ups a day and a week, by sign-in method (email,
    Google, Apple) and native language (`profiles.native_language`); how many
    confirm their email, and how many finish a first lesson. Web or app isn't
    recorded yet.
  - **Retention:** weekly sign-up cohorts and the share back on days 1, 7 and
    30; daily and weekly active users; lessons finished a day (from
    `lesson_events`).
  - **ElevenLabs:** credits used and left this billing period (their
    subscription API); speaking attempts a day (`stt_attempts`), which are the
    only live cost, since course audio is pre-generated; `generate:audio` runs
    show up as jumps.
  - **Money:** purchases and revenue by product (Stripe,
    `course_entitlements`), active Premium subscriptions, refunds.
  - **Course:** quit points, the hardest exercises, problem reports and contact
    messages waiting (ANALYTICS.md's queries and `contact_messages`).
  - **Resend:** emails sent a day and a month, by kind (sign-up, password
    reset, contact form), and bounces, against the plan's daily and monthly
    caps.
  - **Supabase:** traffic (egress, mostly audio: `/api/tts` fetches a clip
    from Storage whenever Vercel's CDN doesn't have it, and the CDN is emptied
    on every deploy, so each push to `main` costs a round of refetches), auth's
    monthly active users, database and storage size, each against the plan's
    quota.
  - **Vercel:** every Hobby limit that can stop the site. Over one, Vercel
    can pause the project rather than bill, and slovko.eu goes down. The ones
    that grow with learners: data transfer (pages, the pictures in `public/`,
    audio), edge requests (a lesson loads dozens of clips and pictures),
    function invocations and CPU (`src/proxy.ts` runs on every page and API
    call, `/api/tts` on every CDN miss), image optimization (the landing's
    `next/image` pictures), and deployments a day (every push deploys). The
    commercial-use ban is "Leave Vercel Hobby" above.
  - **Errors**, once error tracking (above) is chosen.
- **Tester analytics are written straight from the browser.** Rows are checked
  (insert only, own account, lengths and values), but nothing limits how many
  an account sends; fine for testers, worth a rate limit or a server route if
  sign-ups open. The device's outbox is shared by its tabs (the last to save
  wins), so a tab closed while offline can lose a few events.
- **Deleting an account** (Account → Delete account, since November 2026;
  the owner tried it on a spare account) cancels a Stripe subscription, then
  deletes the user; every table goes with
  it (`on delete cascade`), contact messages keep their text without the
  account. In the app, an Apple account's Sign in with Apple is revoked too
  (since 2026-11-25: Apple's sheet gives a fresh code, src/lib/apple-revoke.ts).
  On the site it isn't: there's no sheet to ask, and Supabase keeps no Apple
  token. Doing it there would mean Apple's JS sign-in with a return URL on
  slovko.eu added to the Services ID, or keeping each sign-in's refresh token
  on the server (a new table). An App Store
  subscription can't be cancelled by us: the dialog says to cancel it in the
  App Store first (since 2026-11-30), and deletion leaves its `apple:` row out
  of Stripe's cancelling.
- **Light only.** Dark mode was dropped in the Ivory & Sage redesign, because
  the illustrations blend into a light page. Supporting dark mode would need a
  design for the pictures (a paper card behind them, say). The previous design
  is the git tag `design-classic`.
- **The page is hidden until hydration.** Text stays invisible until the
  client knows the learner's language, so the wrong language never flashes.
  That costs a moment of blank page, and some SEO. The alternative,
  server-side language routing via Accept-Language, was declined for now.
- **`/api/test-card` still builds the whole course when it starts.** It reads
  cards in every language (`lib/model-test/resolve.ts`, through `dictionary()`),
  so a cold instance builds all five languages first: about 1 s on a fast Mac,
  more on Vercel, not timed there. `/api/tts` and `/api/stt` stopped doing that
  on 2026-11-06 by reading `lib/course/audio.ts` alone (cold `/api/tts` was
  7–8.5 s from Slovakia); the same split would help here if it feels slow.
- **Speaking errors are vague.** Any non-JSON reply from `/api/stt` (such as a
  proxy error page) shows "Couldn't reach the server". A clearer split between
  network, server and quota errors would help support.
- **Contact spam protection** is a honeypot field, a minimum fill time and a
  per-IP or per-email rate limit. That's fine at this scale; add Cloudflare
  Turnstile if spam gets through.
- **`editorial-findings.md`** (repo root, uncommitted) is the editorial
  review's working list. All 11 findings are fixed. Delete it or move it into
  docs.
- **Course audio:** clips are pre-generated and cached in Supabase Storage,
  and production never generates new ones (`TTS_LIVE_GENERATION=false`).
  Whenever Slovak text changes, run `npm run generate:audio` (it costs
  ElevenLabs credits) or the browser voice fills in.
- **Translations:** when English course text changes, run `npm run i18n:sync`
  and translate the stale Ukrainian and Russian entries (see
  `src/lib/course/TRANSLATING.md`).

## Content debt

- **The course rework is under way** (November 2026): [REWORK.md](REWORK.md).
  Done (2026-11-09): the reading and listening texts are live as ordinary
  lessons, and word review asks for a word typed from its meaning at 4 days'
  strength instead of 21, counts a hinted answer as hard, stops at 40 reviews a
  day and puts a stop on the path right before the current lesson while words
  wait (for a day that was the path's only stop; the stops after every third
  lesson came back on 2026-11-10); and 130 cards that taught
  two or more words at once ("chlieb a maslo") now name each word (`words`), so
  word review asks them singly: 278 words. An account that had reviewed the
  pairs still holds their cards (`review_cards` rows of words the deck no longer
  has): the device drops them, so they don't count as waiting; the rows stay
  until the owner wants them deleted. Their audio is all made (121
  single-word clips and 74 phrase clips, 1,553 characters; a dry run of each
  course shows nothing left to voice). The new words' meanings in Uzbek and Georgian
  were cut from each card's own translation and want the same native read as
  the rest. Also done that day: some choices and built sentences are played by
  ear, the Slovak heard and not shown (none in A1's unit 1, more with each lesson
  of A1, three in four of those that may after it; about 8% of A1's exercises and
  13% of A2's and B1's are now heard without their text, from under 2%), and 482
  speaking exercises moved from the end of their lessons to where their phrase is
  learned. Owed for those: a listen on a phone (the sound was checked on the live
  site's clip route, not in a browser), the new title "Write what you hear in …"
  read in the four other languages, and a play-through of some moved lessons,
  which were placed by rule. Done on 2026-11-10: every vocabulary and grammar
  lesson plays two exercises of earlier lessons among its own, a unit's review
  lesson five, the ones the learner got wrong first. Owed for that: misses are
  kept on the device only (syncing them with the account needs a table, and the
  owner's yes); a lesson page is about twice as heavy as it was (the candidates
  travel in five languages); the label "From earlier · …" wants a native read in
  the four other languages; the two new queries in ANALYTICS.md haven't been run.
  Planned, not built: grammar coming back in review. Skipped by the owner
  (2026-11-10): moving grammar lessons to break up A2's and B1's long runs of one
  kind of lesson, and the recap lessons that went with it; six units still run
  five to nine lessons of one kind in a row (A2 units 5, 9 and 10; B1 units 4, 6
  and 7). The recap lessons were shelved again the same day: as sketched they
  played a unit's exercises again word for word, which the owner doesn't want,
  and written with new sentences they are a content job with audio. The earlier
  exercises now in every lesson are exact repeats in part (74% of A1's, 55% of
  A2's and 49% of B1's come back as written, the rest heard or typed); whether
  they should change form whenever they can is not decided. Two of the owner's
  decisions are still open at the top of that file. The state before any of it
  is the tag `pre-course-rework`; before exercises by ear and the speaking
  move, the tag `pre-by-ear`.
- **Writing lessons are an experiment** (October 2026). Each unit has a writing
  lesson (`uN-pisanie`, before the review lesson) with memorize rounds and most of
  the unit's dictations; standard lessons keep 11 dictations and 24 spelling cards
  (from 104 and 194). Writing lessons are optional on the path: they open once
  reached and never lock what follows, and unit completion, the course percentage
  and the word-review unlock leave them out. To undo it all, revert both commits, or
  check out the tag `pre-writing-practice`. Then rerun `npm run plan:spelling`.
- **The landing page's story section is an experiment** (October 2026). The
  made-up "Translate" card at the top is now a real exercise from A2 unit 9 (Marek
  opens the door to Veronika: "Vyzeráš krásne! Máš nové šaty?"), played with the
  lesson's own `Step`: not a lesson-1 hello, so the page doesn't promise an easy
  game. Under it, a "What's inside" band shows three live lesson pages, scaled down
  and cut off: the A2 dialogue "Nedeľa v stane" (a listening lesson, live with
  the other texts since 2026-11-09) checked with two questions missed, the "-úci, -iaci" grammar card with
  its sleeping lion, and a word review card ("vianočný stromček") half typed with
  the hint on. That hint is the card's own (`HintScope` in `src/lib/hint-pref.ts`),
  so the visitor's remembered setting never changes, and the card doesn't take the
  focus (`SpellView`'s `autoFocus`). Then a story strip: eight lesson pictures from
  A1 unit 1 to A2 unit 10, each with its Slovak line and a caption; the last fades
  out under "…and N more lessons". A "Meet the cast" row (six portraits cropped from
  our pictures, in aa4a438) and the placeholder teacher quote were taken off again.
  The section lives in `src/components/landing-story.tsx`, `landing-skills.tsx`,
  `landing-demo.tsx`, the landing page and the `landing.try/skills/story` messages.
  Its Uzbek and Georgian captions haven't been read by a native speaker. To undo it,
  revert its commits since the tag `pre-landing-story`, all titled "Landing page: …"
  (`git log --oneline --grep='^Landing page' pre-landing-story..`).
- **Idea: the /learn path behind the hero** (tried October 2026, off for now). The
  course path seen at an angle behind the landing page's title: A1's first lessons
  drawn as /learn draws them (circles, kind icons, colours, zigzag), done ones green,
  then the current one, then locked, tilted back in 3D and climbing from the left over
  the title towards the playable card, joined by dashed, wiggly lines (which /learn
  doesn't have), fading out; two-column screens only. The owner liked it more than
  expected, but not the angle, which is easier to find by eye than to describe: a
  temporary slider panel on `/?tune` moved the real path live and copied its numbers.
  Both are in git: `git cherry-pick a2fdcf1 b65e845` brings back the path
  (`landing-path.tsx`) and the panel (`landing-path-tuner.tsx`). Then find the angle
  on `/?tune`, make the copied numbers `defaultView`, and drop the panel.
- **The A2 model test is an experiment** (October 2026), for dev mode only (every
  tester, in the tester phase): `/test/a2`, listed at the end of the A2 path with the mocks.
  One long page shaped like the written part of a real A2 exam (Comenius University's
  model test, kept local and git-ignored like the book scans): twelve tasks, 100
  points, every text and item our own (Slovko's people, A2 grammar). Each task is
  checked on its own, or the whole test at the end; answers stay on the device. Hints:
  the writing exercises' word blocks (`Ghost`) for typed gaps, an option ruled out,
  the sentence that answers, a nudge. Rules open grammar cards over the page, drawn as
  the lesson draws a looked-up card (its picture too); every word the course teaches
  opens its card, found in the course's word table (`src/lib/model-test/resolve.ts`
  and `src/lib/course/morphology`: múzea opens múzeum's card), with `pointers` in the
  test where a sense or a grammar card is wanted instead (platíte, viem); a phrase the
  course teaches on a card of its own is one link to it ("Ako sa voláš?"); little words
  (prepositions, pronouns, byť, question words) by hand (`little-word-cards.ts`); words
  it doesn't teach are glossed as in graded reading. Open: answer options (buttons)
  link and gloss nothing (voda, paradajka); the tasks' instructions are in every
  language (`instructions.ts`), the rest of the page and the glosses English only;
  the exam's listening and speaking parts aren't here. Since November 2026 the page
  carries only where each card is taught (cards load from `/api/test-card` when
  opened), its UI is in every language, and it also serves the **mock exams** in the
  official format (CONTENT-PIPELINE.md, "Mock exams"): A2 mocks 1–2 and B1 mock 1
  (`/test/a2-mock-1`…, drafts) in three timed parts with practice and exam modes,
  listening (lines in the course's voices; all 402 are voiced, by a
  `generate:audio -- --tests --dry-run` of 2026-11-09) and writing marked by
  the learner; and A1 mock 1 (`/test/a1-mock-1`), a level check in the A2 exam's
  shape (`levelCheck`: there's no official A1 exam, and its page says so), launched
  and free for everyone (`free`, 2026-11-04), with a closeable pointer to it at the
  top of /learn for whoever has paid for nothing. A
  test's words link to cards of its level first, and `model-test:check` fails one
  linked above it. Open: no speaking part; writing isn't machine-marked; the pass line
  shown is a guide ("about two thirds"), not an official mark; the reading hints in
  lessons don't take the level cap yet (`textPointers` without `level`). Files: `src/app/test/[id]`,
  `src/app/api/test-card`, `src/components/model-test`, `src/lib/model-test`, the
  path's exam section (`course-path.tsx`, from `summaries.ts`), three exports in `exercises.tsx`, a test
  line branch in `/api/tts` and `generate:audio --tests`. To undo it, revert its
  commits, all titled "Model test: …" (`git log --oneline --grep='^Model test'`).
  Making another test: CONTENT-PIPELINE.md, "Model tests".
- **Typed word forms** (November 2026; the proposal is local:
  `research/test-prep/course-for-exams.md`). A `fill` whose options are forms of one
  word (the word table finds the word as the course loads: `form` on the exercise,
  `typedForm` in course/index.ts) is sometimes typed from that word in brackets instead
  of picked: when the learner has met the form (its grammar card is in an earlier
  lesson, it's in a review lesson, in the later half of a grammar lesson's forms, or
  it's the second try of a missed one) and a coin flipped as the lesson starts falls
  under its `chance`, 0.4 in A1's first lesson rising evenly to 1 in A2's last, 1 in B1
  (the owner's rule, 2026-11-03). `typesForm` in lesson-player.tsx, `FillTypedView`,
  `checkForm`: an accent slip passes, marked, only in the letters the answer shares with
  its base. Logged as `exercise_type` "fill-typed". Open: no `also` list yet for another
  form that's right too (the English on screen is meant to settle it; the "fill-typed"
  rows marked wrong will show where it doesn't).
- **A2 unit 11 "Pred skúškou" is drafts** (November 2026, the owner's decision of
  2026-11-03): sixteen lessons that ready a learner for the A2 exam (the exam and its
  task wording, signs and bans, announcements, shops and services, complaints, opinions,
  life online, question words, words in the right form, an e-mail and a picture
  workshop, texts to read and two to hear, a review), written by six writers and
  reviewed, translated into four languages. Every lesson is `draft: true`: only dev-mode
  accounts see the unit (course-path hides a unit whose lessons are all drafts), and
  drafts stay out of the dictionary, the writing lessons' word pools and spelling cards.
  Voiced on the owner's word (2026-11-04) with `generate:audio -- --drafts`, the women's
  voices and the tiles step; a draft's single words are said on their own until then.
  To launch it: the owner reads it, `draft` comes off each lesson, then `plan:spelling --
  --course a2`, `generate:audio -- --course a2` (single words and spelling cards: small,
  ask), and the strings that say "Units {from}–10" (unit-11 notes in
  research/test-prep/unit-11.md). A2 and B1 cards that now repeat what unit 11 teaches
  (reklamácia, účtenka, záruka, heslo, súhlasím s tebou) could say "from A2".
- **Dialogues in three voices, heard first** (November 2026). A reading dialogue's
  women's lines play in one of two women's voices (Emma in the second, the mocks';
  Lucia in the third; any other woman in the one left free: `cast.ts` lists every
  speaker), and a dialogue in two voices or more starts with its text hidden until the
  answers are checked, in every course: A1 12, A2 20, B1 23 listening lessons ("Show
  text", the hint button, opens it early; logged as `exercise_type` "read-heard",
  `hint` true when shown early). Written exchanges (`written: true`: A2's group chat,
  B1's message and note, postcard and reviews) stay read. Open: two men share the
  course voice (2 A1 dialogues stay read), and three women in one dialogue share a
  voice. The owner approved every text on 2026-11-09 ("mark draft lessons as
  good"): the 149 reading and listening lessons of A1, A2 units 1–10 and B1 are
  ordinary required lessons now, 55 of them heard first. A2 unit 11's four wait
  with their unit. Owed since: 13 of the texts' words missing from the word table
  (`morph:check` names them; their hint links lead nowhere). The 22 single words
  the texts play on their own got their clips the same day.
- **Native-speaker review in progress.** The A1 course (Slovak, plus the
  Ukrainian, Russian, Uzbek and Georgian versions) was written and proofread by
  AI, plus editorial passes. As of October 2026: English read and fine,
  Ukrainian and Russian under review, Uzbek and Georgian planned. A Slovak
  teacher should still review the Slovak before launch.
- **A1 coverage gaps.** The coverage review of the live A1 course (October
  2026) left 43 medium and 100 low gaps, 34 points the gate matched but the
  course doesn't really teach, 5 everyday word fields under 70 % and 7 open
  checklist items. The six high ones were added in 54f3281. The list, with a
  suggested fix for each, is [A1-GAPS.md](src/lib/course/A1-GAPS.md). Start
  with the medium ones ("Pekný deň", "Nevadí", "nefunguje", "Je tu…?", poznať,
  mať + infinitive, "Ako sa to volá po slovensky?") and the word fields (people
  around you, shop words that sit only in an English note, clothes, the
  neighbouring countries). The owner should first confirm or reject the 49
  skips the review proposed, in `research/comparison/kk1/decisions.tsv` (local).
- **B1 launched as-is (October 2026).** Ten units, 270 lessons (20 of
  them reading) and about 3,900 exercises, written, reviewed, edited and
  translated by AI through the one-pass pipeline (CONTENT-PIPELINE.md). Open to
  testers from 2026-10-27 and to everyone from 2026-10-29 (`launched: true` in
  `src/lib/course/courses.ts`): unit 1 free, units 2–10 with Premium or the B1
  course. What's open:
  - **Its 60 reading and listening texts are live** since 2026-11-09 (the
    owner's approval; they were drafts until then).
  - **Pictures and audio are made** (2026-10-27): 340 new pictures (about $17.46)
    and every phrase, word tile, single word and reading text voiced (about
    193,000 characters). Nobody has listened through the new tiles yet.
  - **Questions for the owner** in `research/b1-plan/owner-questions.md`
    (local): Emma's surname, Walsh; Emma and Lucia both graduating in July;
    Jánošík in unit 8, a national legend where the book's lesson uses real
    criminals (keep him, or an invented outlaw?).
  - **No native speaker has checked** its Slovak or its four translations.
    Questions per language in `research/b1-plan/translation-notes-<lang>.md`
    (local).
  - **Word-table generator bugs** found on the way (genitive plurals that ignore
    the rhythmic law, -stk stems, plural-only nouns, -mmi in the instrumental,
    a participle rule): `research/b1-plan/followups.md` (local). B1's words were
    given outright; the rules in `src/lib/course/morphology/` are unchanged.
- **The driving-exam course** is a "coming soon" page.
- **A2 launched as-is (October 2026).** Ten units, 181 lessons, written and
  reviewed by AI through the one-pass pipeline (CONTENT-PIPELINE.md): coverage
  gate and review per unit, an editorial pass, and per-language terms and
  editorial passes. No native speaker has checked its Slovak or its four
  translations yet. What's open:
  - **24 low coverage findings,** a drill or two each; the gate flags them as
    `open low`. List and fixes: `research/a2-plan/review-uN.md`, decisions in
    `research/inventory/a2/decisions.tsv` (local).
  - **Questions for native speakers,** per language, in
    `research/a2-plan/translation-notes-<lang>.md` and
    `translation-terms-<lang>.md` (local). Two to settle course-wide: Georgian
    A2 renders *mať rád* as მიყვარს and *páčiť sa* as მომწონს (A2 contrasts
    them), while A1's settled table has მომწონს for both; Uzbek counts floors
    the Slovak way, Uzbek speakers from the ground floor.
  - **The A2 story is invented:** Lucia's family in Žilina, Marek and Veronika,
    Emma's economics studies and internship (`research/a2-plan/story.md`,
    local). The owner may want to read it.
  - **8 word tiles play their phrase's clip** in 4 exercises (Chýba mi rodina,
    Čaj bez cukru, Dám ti kontakt, od piatku do pondelka): the voice says each
    pair as one word, and a second take didn't separate them.
  - **No book crops for A2:** `illustrations/tools/cut-panels.sh` reads only
    the A1 scan, so the A2 picture plan wasn't checked against the book's
    pictures (`"book": null`).
  - **The landlady** in three unit 10 pictures has no cast row in
    `illustrations/README.md`, so her look may vary.
  - **The pricing page** says "the first 2 units are free", A1's count; A2's
    free unit 1 isn't mentioned.
- **Illustrations:**
  - **Grammar lessons are mostly unillustrated:** only 6 of 75 grammar cards
    have a picture. One picture per grammar lesson would cost about $1.40, one
    per card about $3.25.
  - **40 exercises reuse an earlier picture.** Unique pictures for them would
    cost about $2.
  - **The illustration plan traces the textbook's situations.** The textbook
    crops stay local and git-ignored, and are never fed to the model. Keep it
    that way.
  - The web pictures (about 18 MB in `public/illustrations`) live in git. Fine
    for now; move them to object storage if the repo gets heavy.
- **Recommended resources:** Reddit couldn't be mined (it blocks automated
  access), so the picks come from university worksheets and film-institute
  lists. Many streaming links only work in Slovakia, and some DVDs are sold
  out. Recheck links now and then.
- **Answer grading** accepts listed answers, with tolerance for missing accents
  and small typos. The idea of an LLM grader for open answers that miss the
  list is not built.
