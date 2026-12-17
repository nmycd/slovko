# Debt

What's unfinished, half-done or waiting on someone. Two kinds:

- **Needs the owner:** keys, accounts, payments and decisions that code can't
  do. Each says where to click and what to set.
- **Tech and content debt:** shortcuts in the code or course, and what fixing
  them involves.

Jobs that come back on a schedule, such as renewing Apple's client secret, are
in [MAINTENANCE.md](MAINTENANCE.md).

Production is https://slovko.eu (Vercel Pro, deploys every push to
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
  - Done 2026-11-30: Porkbun forwards `hello@slovko.eu` to the owner's inbox
    (MX `fwd1`/`fwd2.porkbun.com` on slovko.eu; Resend's sending records stay on
    `send.slovko.eu`). Replies to sign-up emails and Apple's checks reach it.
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
- [x] **Contact form emails (Resend).** Messages are stored in Supabase
  (`contact_messages`). Until 2026-11-30 nothing emailed them, as
  `CONTACT_TO_EMAIL` was never set on Vercel. Since then each one also goes to
  `hello@slovko.eu`, which Porkbun forwards to the owner (`src/lib/resend.ts`);
  the owner's test message arrived the same day. Messages sent before then are
  only in the table.

### The phone app

The plan, the decisions (2026-10-27) and what the app does differently:
[MOBILE.md](MOBILE.md).

- [ ] **Sell in the app and put it in the App Store** (the owner's "App Store first",
  2026-11-30). Every step, the six products and the listing's words are in
  [APP-STORE.md](APP-STORE.md); steps 1–8 are the owner's (Apple's
  Paid Apps agreement, the products, RevenueCat, five settings on Vercel, the
  webhook, TestFlight, the listing and review notes, submitting), step 9 is
  code on launch day. Done in code: In-App Purchase through RevenueCat (shell 7,
  uploaded 2026-11-30; MOBILE.md, "Payments"), the website pointing buyers to
  the app (`WEB_SALES` off), no dev mode or tester Premium in the app except
  for developer accounts (the owner's own account still shows the Dev badge:
  not for screenshots), no "coming soon" tab, a yes before the first recording
  goes to ElevenLabs (guideline 5.1.2(i)), Sign in with Apple revoked when an
  Apple account is deleted in the app (5.1.1(v); needs the Apple key on Vercel),
  and iPhone only (iPad can come later, never be dropped once in). Once it's
  listed, its link goes in `STORE_URLS.ios` in `src/lib/platform.ts`, which
  turns on everything that points at the app: the "Get the app" card and
  badges, the pricing page's "Buy in the Slovko app", Safari's banner,
  `/get-app` and the "please update" link (MOBILE.md, "Getting the app").

- [ ] **Set the app up under Dima's developer account** (before launch; the owner's
  decision of 2026-11-30: APP-STORE.md, "Who sells"). Nothing has been released, so
  there's no transfer: a new app record under Dima's team, with a new bundle id (for
  example `eu.slovko.app`; `com.slovko.app` stays with the owner's team), his Team ID in
  `TEAM_ID` (`src/lib/apple-revoke.ts`) and the Xcode project, a Sign in with Apple
  capability and key under his team (then `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, the Apple
  client id in `src/lib/native-sign-in.ts`, a new Services ID for the web and Supabase's
  Apple provider: client ids and secret), a new Google iOS client and URL scheme, new
  product ids (`appStoreProducts` in `src/lib/plans.ts`), RevenueCat on the new app, and
  uploads signed for his team (Admin access for the owner, or an App Store Connect key
  from him). Testers who signed in with Apple get new accounts (Apple's user ids differ
  per team). Then the owner removes the unreleased "Slovko" from his own App Store
  Connect, so Dima's record can take the name.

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

- [x] **End the tester phase.** Done 2026-12-01, ahead of launch day, the owner's call
  so a new account could test a real purchase: `everyoneTests = false` in
  `src/lib/env.ts`. Every account signed in on the website used to get dev mode and
  Premium (never in the app since 2026-11-30). Now Premium means a purchase again, and dev
  mode is only for the accounts flagged for it. Staff still see the store (and the note
  on /pricing that payments are real).
  Testers keep what they bought in test mode (the owner, 2026-10-29): their
  `course_entitlements` rows (`livemode = false`) stay valid, nothing to wipe.
  Still open: a test-mode Premium *subscription*. Since Stripe went live, the
  test-mode webhook no longer reaches the site, so such an account's
  `profiles.is_premium = true` never ends. On 2026-12-01 two accounts had one, both
  staff (`app_metadata.dev`), renewing 2026-12-14. Keep them (Premium for good) or
  reset them (`subscriptions` rows hold the test ids). Because of it, those accounts
  can't test buying: checkout answers "Premium already includes every course".
  What switching it off took from every account on the website (counted
  2026-11-30; the app already worked this way):
  - **Premium:** only the free units stay open: A1 units 1–2 (25 lessons), A2
    unit 1 (22) and B1 unit 1 (29). Everything else locks: A1's other 106
    lessons, A2's 209 and B1's 281, unless the account bought them in Stripe's
    test mode. And while `WEB_SALES` is off, the website can't sell them, so
    a tester without an iPhone can't go on past the free units at all.
  - **A2 unit 11** (16 lessons, drafts) leaves the A2 path.
  - **The mock exams:** A2 mocks 1–3 and B1 mocks 1–3 were drafts, so they left
    the path while the landing page still promised them. The owner launched all six
    on 2026-12-01: no longer drafts, they're back at the end of their course's path
    for its owners and Premium, and the pricing page lists them with their courses.
    The A2 model test (`/test/a2`) stays off the path (an experiment), though its
    link still opens for A2's owners. The A1 level check stays, free.
  - **Dev tools:** the "Dev" badge in lessons, opening any exercise, answering
    again, `?step=` links, and the progress tools on Account.

- [x] **Leave Vercel Hobby.** Slovko is on Vercel Pro (the owner, 2026-11-30), whose
  terms allow commercial use.
- [x] **Supabase Pro** (the owner, 2026-11-30). On the Free plan, course audio
  (about 836 MB) filled most of its 1 GB of storage, the audio Vercel's cache
  refetches after every deploy counted against 5 GB of traffic a month, and
  there were no backups. Over a quota for long, Supabase can make the database
  read-only or refuse requests. Pro's quotas are far larger, and it keeps daily
  backups. Its usage is in Supabase → Usage (and the dashboard item, below).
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
- [ ] **Web sales** (the owner's decisions of 2026-11-30; `WEB_SALES` in `src/lib/plans.ts`
  stays off until the steps below are done, and `/api/stripe/checkout` refuses until then).
  Selling on the web makes someone the seller, owing VAT from the first sale. The owner chose:
  - **Seller: Dima** (Dmytro Drulov), a sole trader in Slovakia, IČO 55441645, Kadnárova
    2540/106, 831 06 Bratislava-Rača, +421 951 928 113 (`SELLER` in `src/lib/seller.ts`). He is the
    App Store seller too (APP-STORE.md, "Who sells"). The terms, the refund policy, the
    privacy policy (as controller) and the purchase email name him.
  - **VAT: Stripe Managed Payments.** Stripe's Link is the merchant of record: it charges,
    files and pays each buyer's VAT or sales tax (more than 80 countries), sends receipts and
    handles fraud and disputes, for 3.5 % a sale on top of the card fee. If Stripe's review
    turns Dima down, the fallback is Dima selling directly with Stripe Tax (0.5 %, prices
    with tax included) and VAT as his accountant says: Slovakia's rules for small businesses,
    EU OSS once sales to consumers in other EU countries pass €10,000 a year, the UK from the
    first sale. Not checked with an accountant either way.
  - **Stripe account:** the existing one goes to Dima: he joins, becomes its owner and
    activates it. It's the owner's Stripe login (melnyk.eugene.o@gmail.com). The keys in
    `.env.local`, the test prices and the test webhook are in its sandbox, "slovko sandbox"
    (`acct_1UQXmnBFKEU0K2zy`, Slovakia, made 2026-10-14), which only ever runs in test mode;
    live mode is the main account's ("Exit sandbox" in the Dashboard leads there). The sandbox
    stays for testing, and `npm run stripe:live` copies its prices to the main account.
  - **Withdrawal:** a tick box before Stripe (below). Refunds on request, the owner's call
    each time (2026-10-29). Premium withdrawn within 14 days gets its unused part back (from
    the first terms draft, 06c546a), since a subscription may count as a digital service.

  Done in code (2026-11-30):
  - `/terms` and `/refunds`, linked in the footer, from Profile (terms) and from the tick box;
    the privacy policy now names Dima as controller, Link as the website's seller, and Resend
    (missing before). See *Legal pages*.
  - **The tick box.** Buying on the website first opens "Before you pay" (`ConsentDialog` in
    `src/components/checkout.tsx`): what's bought and its price, and for a course "I want
    access to start right away. I understand that I then lose my 14-day right to withdraw
    from this purchase."; for Premium, that if they then withdraw within 14 days they get back
    only the unused part. "Continue to payment" stays off until it's ticked. Stripe's own checkout can't
    say this under Managed Payments: in test mode it answered "You cannot use custom_text with
    Managed Payments", and its plain terms tick box needs the terms URL in the Dashboard.
    `/api/stripe/checkout` refuses a purchase without `consent: true`, and puts
    `withdrawal_waiver` (the time) and `terms` (`TERMS_UPDATED`) on the session's, payment's
    and subscription's metadata. Checked in a local copy with web sales switched on: the box
    for a course and for Premium, in English and Ukrainian, on a phone.
  - **The purchase email** (EU law wants the consent confirmed on a durable medium):
    `src/lib/email/purchase-email.ts`, sent by the webhook through Resend after a paid
    checkout that carries `withdrawal_waiver`: what was bought, the amount and date, the
    consent, a button back to the course, the terms and refund links, reply-to
    hello@slovko.eu, in the learner's language; one per checkout (Resend's idempotency key).
    The uz and ka wording wants a native speaker's read. Not yet sent for real.
  - A Stripe customer made in test mode isn't there once the keys are live: checkout makes a
    new one, and the portal says there's no billing account (`customerExists` in
    `src/lib/stripe.ts`). Account deletion already skipped such subscriptions.
  - `npm run stripe:live` copies the six prices to live mode (a report; `-- --apply` creates
    what's missing): the same amounts and lookup keys (`course_a1`, `course_a2`, `course_b1`,
    `bundle_a1_a2`, and `premium_monthly`, `premium_yearly` for Premium's two), tax included,
    tax code `txcd_20060058`. It prints the live ids for `STRIPE_PRICE_MONTHLY` and
    `STRIPE_PRICE_YEARLY`. It reads the test key and writes with `STRIPE_LIVE_SECRET_KEY`.

  Done in Stripe (2026-12-01):
  - Steps 1 and 2: Dima owns the main account, his identity check passed, and payments and
    payouts are active (Cartes Bancaires and Scalapay stay paused; not needed). Left over from
    activation: the business name reads "slovko" (should be "Slovko") and the statement
    descriptor "HTTPS://SLOVKO.EU" (should be SLOVKO). Stripe has Galbavého 1860/1, 841 01
    Bratislava as the address, because Kadnárova gave an error; the site says Kadnárova
    2540/106. Whichever the trade licence gives as *miesto podnikania* goes in both.
  - Step 5: `STRIPE_LIVE_SECRET_KEY` is a restricted key (`rk_live_`). It can write products
    and prices and read customers, subscriptions, checkout sessions, portal settings and
    webhook endpoints. Its other write rights aren't checked. As production's key it needs
    Checkout Sessions, Customers, Customer portal and Subscriptions (cancelling on account
    deletion) to write, and Prices to read.
  - Step 6, first half: the six products and prices are in live mode. `STRIPE_PRICE_MONTHLY`
    is `price_1Ui00hB8SvJ7UwMvggUPoDl0` and `STRIPE_PRICE_YEARLY` is
    `price_1Ui00hB8SvJ7UwMvkjNIj8Ns`. Premium's description, set by hand in the Dashboard and
    still "Units 3–10 of the Slovak A1 course", now reads "Every unit of every Slovak course,
    with the mock exams and new lessons as they are released, for as long as you subscribe."
    in both modes.
  - Step 4: the live portal settings are saved (cancel at the end of the period, payment
    method, invoices, customer details; plan switching off). The business name now reads Slovko
    and the descriptor SLOVKO. The support address Stripe shows is still Galbavého.
  - Steps 3 and 6, done the same day. Live mode accepts checkouts with `managed_payments` on;
    one was made and expired at once. Its tests also confirmed the restricted key may create
    customers, checkouts and portal sessions and cancel subscriptions. The live webhook
    `we_1Ui0ItB8SvJ7UwMvdghSULs9` (the seven events, API version 2026-09-30.endive, the SDK's)
    was made through the API, and its secret is in `.env.local` as
    `STRIPE_LIVE_WEBHOOK_SECRET`. Vercel production now has the live `STRIPE_SECRET_KEY`,
    `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_MONTHLY` and `STRIPE_PRICE_YEARLY`, and
    `STRIPE_MANAGED_PAYMENTS=true`. `WEB_SALES = true`. During the tester phase only staff
    reach checkout: testers see "You're Premium", and the staff note on /pricing says payments
    are real. Left: steps 7 and 8, and the VAT ID below.
  - Managed Payments set-up: the checkout step needed nothing. Checkout already sends
    `managed_payments`, and the SDK's API version 2026-09-30 is newer than the 2025-03-31 Stripe
    asks for. A course checkout and a Premium checkout with it on were accepted in the sandbox
    and then expired. Afterwards Stripe asked for a **Business VAT ID** (Account status,
    "Update your business information", past due), which only Dima can answer. **For his
    accountant, not settled:** a Slovak sole trader below the VAT threshold usually still
    needs the special registration under § 7a of the VAT Act (IČ DPH) before selling services
    to, or buying them from, a business in another EU country. Supplying Link (Ireland) and
    paying Stripe's fees may both count, and so may his App Store sales through Apple
    (Ireland). Only a real IČ DPH (SK and ten digits) goes in that field, never the IČO or
    DIČ.

  Steps, in order:
  1. **Owner:** in the main account, not the sandbox ("Exit sandbox" first): Settings →
     Team and security → Team: invite Dima as Administrator; once he has joined, make him the
     account's owner.
  2. **Dima:** activate the account: individual / sole proprietor in Slovakia, his IČO,
     address and phone, a bank account, his ID. Public details: business name Slovko, website
     https://slovko.eu, support email hello@slovko.eu, statement descriptor SLOVKO, terms of
     service https://slovko.eu/terms, privacy policy https://slovko.eu/privacy. Checkout
     settings: the terms, privacy and refund policy (https://slovko.eu/refunds) links.
  3. **Dima, or the owner as Administrator:** Settings → Managed Payments → apply. Stripe
     reviews the account first: it takes businesses in Slovakia and lists online courses as
     eligible; whether a sole trader passes, only that review says.
  4. **Owner:** in live mode, Settings → Billing → Customer portal: cancelling (at the end
     of the period), updating the payment method, invoice history. Check whether Managed
     Payments subscriptions are managed there or through Link.
  5. **Owner:** in live mode, Developers → API keys: put the secret key in
     `~/Developer/slovko/.env.local` as `STRIPE_LIVE_SECRET_KEY=` (local development keeps
     the test key in `STRIPE_SECRET_KEY`), and tell Claude.
  6. **Claude:** `npm run stripe:live -- --apply`. The live webhook endpoint
     `https://slovko.eu/api/stripe/webhook` with the seven events
     (`checkout.session.completed`, `checkout.session.async_payment_succeeded`,
     `customer.subscription.created`, `.updated`, `.deleted`, `charge.refunded`,
     `charge.dispute.closed`): the owner adds it in Developers → Webhooks and puts its secret
     in `.env.local` as `STRIPE_LIVE_WEBHOOK_SECRET=`, or tells Claude to create it through the
     API. Then Vercel production, piped from `.env.local` without printing:
     `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_MONTHLY`,
     `STRIPE_PRICE_YEARLY` and `STRIPE_MANAGED_PAYMENTS=true`. Then `WEB_SALES = true`, push.
  7. **Owner, with Claude:** a real purchase with a real card (the A1 course, €19.99): the
     course opens, the purchase email and Link's receipt arrive. Refund it in the Dashboard:
     the course goes. Then Premium monthly: subscribe, cancel in Account → Manage billing,
     refund.
     *A1, 2026-12-01, a new non-staff account, a Slovak Visa debit card:* paid 23:31 UTC.
     The course was granted at 23:31:59 (`course_entitlements`, `livemode`) and revoked on the
     refund at 23:35:16 ("refund"). Every webhook event was delivered. The payment's balance
     record: €19.99, less €3.74 Slovak VAT withheld (23 %, which Link pays) and €0.55
     processing fee, gives €15.70 net. The owner saw €15.40 somewhere, not explained yet.
     The 3.5 % Managed Payments fee isn't on the record (billed separately?). The refund
     returned the VAT but not the fee, so a refunded sale costs €0.55. Whether the purchase
     email and Link's receipt arrived is the owner's to say: Resend's key here only sends, and
     `vercel logs` returned nothing. Premium monthly not yet tried.
  8. Done 2026-12-17: the sandbox's test webhook endpoint `we_1UYVkiBFKEU0K2zyZRAbYZRx`
     is disabled (not deleted; through the API with the sandbox key, on the owner's yes).
     With Vercel on the live secret its events failed: Stripe emailed about two from
     2026-12-14 (most likely the staff accounts' test-mode Premium renewing), and would have
     stopped sending on 2026-12-23.
  9. Launch day: *End the tester phase*.

  What learners see under Managed Payments: "Sold through Link" at checkout and on receipts,
  `LINK.COM* …` on bank statements, prices in their own currency (can't be turned off), and
  Stripe's receipts and refund emails. Stripe can refund on its own within 60 days if it asks
  about a purchase and hears nothing for 48 hours, so hello@slovko.eu must be read; the
  webhook takes the course back as for any full refund. Subscriptions started before the
  switch stay outside it. Still Dima's: income tax and contributions as a sole trader (his
  accountant), help with the course, and the terms.
- [ ] **Legal pages** (2026-11-30): `/privacy` (since 2026-11-03), `/terms` and `/refunds`,
  English only, written for the choices above. The first draft (06c546a: the `Seller` type
  with the trade register and supervisory authority, `/terms` off until filled in) and the
  web-sales one were merged once the owner gave Dima's details; `SELLER` is filled in, so
  all three pages are live. The date both new pages show is
  `TERMS_UPDATED` in `src/lib/seller.ts`, which checkout records with each purchase: change
  it with them. The footer links all three; the app's Profile links privacy and terms. Owed:
  - A lawyer's read under Slovak consumer law, in particular: whether Premium counts as a
    digital *service*, where withdrawing mid-period earns a proportional refund rather than
    the right ending at once; whether the EU's "withdraw here" button (Directive (EU)
    2023/2673, from 19 June 2026) applies once the waiver is ticked; whether the purchase
    email's link to the terms is enough or they should be attached; and that under Managed
    Payments the buyer's contract of sale is with Link while Dima provides the course.
  - Done 2026-11-30: the trade register entry (Okresný úrad Bratislava, č. 110-327595, from
    Dima) is in `register` in `src/lib/seller.ts`. The supervisory authority's address (SOI's
    office for the Bratislava region, Bajkalská 21/A) matches SOI's 2019 contract in the
    government contracts register (crz.gov.sk).
  - The owner's yes to what the terms promise: 30 days' notice and a refund of unused web
    Premium if Slovko closes; Premium withdrawn within 14 days refunded for the unused part;
    30 days' notice before a renewal price changes; the unused part back if a change takes
    away a significant part of what was bought; the note that the lessons, pictures and audio
    were made with the help of AI tools.
  - The uz and ka wording of the footer links and the tick box wants a native read.
    The refund page: a full refund for a double charge, a purchase made by mistake and not
    used, or a fault that can't be fixed; otherwise case by case; a refunded Premium payment
    also ends the subscription (cancel it in the Dashboard when refunding).
  - Keep the privacy policy in step: a new table, service or retention period changes it.
  - Decide on a cookie notice: the app only uses its own functional storage today.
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
  check fails the run too since 2026-11-30, when the last 13 reading words
  joined the table. The repo is private, so runs use GitHub's free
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
  official format (CONTENT-PIPELINE.md, "Mock exams"): A2 mocks 1–3 and B1 mocks 1–3
  (`/test/a2-mock-1`…, launched 2026-12-01 for each course's owners and Premium) in
  three timed parts with practice and exam modes,
  listening (lines in the course's voices; all 402 were voiced by a
  `generate:audio -- --tests --dry-run` of 2026-11-09, and on 2026-12-01 each of the
  A2 and B1 mocks' 360 lines played from slovko.eu) and writing marked by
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
  with their unit. The 13 of the texts' words missing from the word table joined it on
  2026-11-30, so their hint links work. The 22 single words
  the texts play on their own got their clips the same day.
- **Native-speaker review.** The courses were written and proofread by AI,
  plus editorial passes. The Slovak: native speakers (a tutor Dima found) looked
  at it and found it fine (the owner, 2026-11-30; which courses and how much,
  the owner doesn't know). The translations: as of October 2026, English read
  and fine, Ukrainian and Russian under review; Georgian and Uzbek testers are
  waiting to try the beta (2026-11-30), and their notes are the native read
  those two languages still want (the A2 and B1 items below, and the uz and ka
  notes elsewhere in this file).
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
