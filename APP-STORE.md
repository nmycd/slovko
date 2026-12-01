# Selling and the App Store

Everything to do, in order, to sell Slovko and put the app in the App Store, and the
words to paste into App Store Connect. The owner's first choice of 2026-11-30 was **App Store
first** (Apple is the seller in the app and handles VAT, invoices and refunds). Later that day
the website was given its own way to sell, *Selling on the website* below, which has been on
since 2026-12-01 (`WEB_SALES` in `src/lib/plans.ts`). How the code sells: MOBILE.md,
"Payments".

**Who sells:** Dima, from his own Apple developer account (the owner's decision later on
2026-11-30, replacing "the owner at launch"). The account holder is the one Apple pays,
the seller named on the store and the trader on the EU product page; Apple sells to the
buyer and handles VAT, invoices and refunds. Dima enrolls, declares himself a trader,
signs the Paid Apps agreement, gives his bank and tax details and invites the owner as
Admin (steps sent to him in Russian); the owner and Claude then set the app up again under
his team: a new app ID, Sign in with Apple, the products, the shell build. The app record
"Slovko" on the owner's account is removed to free the name. Until then, testers use
TestFlight from the owner's account, which sells nothing. Dima sells on the website too,
through Stripe (below, and DEBT.md, "Web sales").

Status: the code is in (shell 7, uploaded to App Store Connect on 2026-11-30). Every
step marked **you** is the owner's: accounts, agreements, money and Apple's and
RevenueCat's dashboards. Steps marked **Claude** are code.

## 1. Accounts and agreements (you, once)

1. **Vercel Pro** (done: the site is on Pro, which allows commercial use).
2. **App Store Connect → Business** (Agreements, Tax, and Banking): the Paid Apps
   agreement, a bank account and the tax forms it asks for, until it shows **Active**.
   Nothing sells without it, not even in TestFlight. On the way it asks about the EU's
   **Digital Services Act**: Slovko sells in the EU, so pick **"I'm a trader"**. Apple
   then checks and shows an address, a phone number and an email on the EU product page,
   publicly; they needn't be your private ones (hello@slovko.eu, which Porkbun
   forwards since 2026-11-30; a separate phone number works if it can take Apple's code;
   a business address if you have one). "Not a
   trader" is for apps that earn nothing; a seller who picks it risks the app being taken
   off the EU's App Store.
3. **Small Business Program** (optional, recommended): developer.apple.com → Programs →
   App Store Small Business Program. Apple then keeps 15% instead of 30%.
4. **RevenueCat:** sign up at revenuecat.com, make a project "Slovko" and add an App
   Store app with bundle id `com.slovko.app`. For its In-App Purchase key: App Store
   Connect → Users and Access → Integrations → In-App Purchase → generate a key, download
   the `.p8` (once only) and give RevenueCat the file, its key id and the issuer id
   shown on that page. Keep "Restore behavior" (Project settings) at **Transfer to new
   App User ID**.

## 2. The products (you)

App Store Connect → Slovko → Monetization. Each product needs the fields below, a
review screenshot (an iPhone screenshot of the app's pricing page, Profile → Go
Premium, once the products load) and the review note *"On the plans page (Profile → Go
Premium); a course also from a locked unit's lesson."*

**Subscriptions:** a group with reference name and display name **Slovko Premium**,
both subscriptions on the same level (same content, different length).

| Reference name | Product ID | Length | Price | Display name | Description |
| --- | --- | --- | --- | --- | --- |
| Premium Monthly | `com.slovko.app.premium.monthly` | 1 month | €9.99 | Premium Monthly | Every course and unit, monthly |
| Premium Yearly | `com.slovko.app.premium.yearly` | 1 year | €99.99 | Premium Yearly | Every course and unit, yearly |

**In-App Purchases,** type **Non-Consumable:**

| Reference name | Product ID | Price | Display name | Description |
| --- | --- | --- | --- | --- |
| A1 course | `com.slovko.app.course.a1` | €19.99 | A1 Slovak course | The whole A1 course, for good |
| A2 course | `com.slovko.app.course.a2` | €39.99 | A2 Slovak course | The whole A2 course, for good |
| B1 course | `com.slovko.app.course.b1` | €59.99 | B1 Slovak course | The whole B1 course, for good |
| A1 + A2 | `com.slovko.app.bundle.a1a2` | €49.99 | A1 + A2 Slovak courses | A1 and A2, both for good |

Pick each price in euros and let Apple fill in the other countries. The website's prices
are the same (`src/lib/plans.ts`), and the pricing page's "2 months free" for the yearly
plan holds at these two prices. Then in RevenueCat → Products, import them all.
(RevenueCat's entitlements are optional: the server goes by product ids.)

## 3. Settings on Vercel (you, or Claude on your word)

Vercel → slovko → Settings → Environment Variables, **Production**:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_REVENUECAT_IOS_KEY` | RevenueCat → API keys → the app's public key (`appl_…`) |
| `REVENUECAT_SECRET_KEY` | RevenueCat → API keys → a new secret key (`sk_…`) |
| `REVENUECAT_WEBHOOK_AUTH` | A long random value of your own, e.g. `Bearer ` and 40 random characters |
| `APPLE_KEY_ID` | `YSPZ43Z6HW` (the Sign in with Apple key's id) |
| `APPLE_PRIVATE_KEY` | The whole contents of `AuthKey_YSPZ43Z6HW.p8` |

The first is read when the site is built: redeploy after adding it (or push anything).
The Apple pair revokes Sign in with Apple when such an account is deleted in the app.

Done 2026-11-30 (Claude, on the owner's word): `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` and
`REVENUECAT_WEBHOOK_AUTH` (a new random value, also in the main checkout's `.env.local`,
for step 4). Left: the two RevenueCat keys. Put them in `.env.local` as
`NEXT_PUBLIC_REVENUECAT_IOS_KEY=` and `REVENUECAT_SECRET_KEY=` and tell Claude, who adds
them to Vercel and redeploys (secret keys stay out of chats).

## 4. RevenueCat's webhook (you)

RevenueCat → Integrations → Webhooks → add: URL
`https://slovko.eu/api/revenuecat/webhook`, Authorization header value exactly the
`REVENUECAT_WEBHOOK_AUTH` value: copy it from the `REVENUECAT_WEBHOOK_AUTH=` line in
`~/Developer/slovko/.env.local` (everything after the `=`, starting `Bearer`). Send the
test event: it should answer 200.

## 5. Try it in TestFlight (you)

Install the newest build (shell 7) from TestFlight. TestFlight's purchases are free (Apple's
sandbox) and count in Slovko as real ones do, as App Review's will. On an account that
owns nothing:

- The pricing page (Profile → Go Premium) shows the prices in your currency, the
  subscription terms and "Restore purchases".
- Buy the A1 course: A1's unit 3 opens, and the pricing page says "Owned".
- Sign out and in, or use another phone with the same account: still owned. Tap
  "Restore purchases": "Your purchases are back."
- Subscribe to Premium Monthly: every course opens; Profile shows "Manage subscription".
  Cancel it there; it ends when the period does (sooner than a real month: Apple speeds up
  renewals in testing).
- The same account on slovko.eu: the purchases open there too.

And the rest of what App Review will try, on a real iPhone: Sign in with Apple in the
app (not tried yet), an email sign-up and its email, a lesson with speaking (Slovko's
question about ElevenLabs, then the microphone prompt), a start with no network, the
reminders prompt, and deleting an Apple account (Apple's sheet comes up first).

## 6. The listing (you)

App Store Connect → Slovko → App Information and the version page.

- **Name:** Slovko. **Subtitle:** Learn Slovak, A1 to B1
- **Category:** Education
- **Support URL:** https://slovko.eu/contact **Marketing URL:** https://slovko.eu
  **Privacy Policy URL:** https://slovko.eu/privacy
- **Keywords** (99 characters):
  `slovak,slovakia,learn slovak,slovencina,slovensky,language,vocabulary,grammar,lessons,exam,a1,a2,b1`
- **Copyright:** 2026 and the seller's name (yours, as on the Apple account).
- **Screenshots:** iPhone 6.9" only (the app is iPhone-only): the course path, a lesson
  with a picture, a speaking exercise, grammar, the review, a mock exam. Not with a
  developer account (it shows the Dev badge).
- **Promotional text:**
  > Learn Slovak from the first word to B1: short lessons, every sentence voiced, speaking
  > practice, reading and mock exams.
- **Description:**
  > Slovko teaches Slovak step by step, from your first "Ahoj" to the B1 level.
  >
  > • Three courses, A1, A2 and B1, in short lessons: new words, grammar explained in
  > your own language, and exercises that bring both back.
  > • Every Slovak sentence voiced.
  > • Speaking practice: say the sentence, and Slovko checks what it heard.
  > • Reading texts for each unit, with every word's meaning a tap away.
  > • Word review that brings back what you're about to forget.
  > • Mock exams in the format of the Slovak language exams, timed and scored.
  > • Explanations in English, Ukrainian, Russian, Uzbek or Georgian.
  > • Lessons you've opened work offline, and a daily reminder keeps your streak.
  >
  > The first units of A1 are free. Slovko Premium (monthly or yearly) opens every
  > course; or buy one course once and keep it for good. Payment is charged to your Apple
  > ID. A subscription renews automatically unless you cancel it at least 24 hours before
  > the period ends; manage or cancel it in your App Store account settings.
  >
  > Terms of Use: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
  > Privacy policy: https://slovko.eu/privacy

  Keep exam wording to "the format of": nothing official (the test-prep notes couldn't
  confirm the ministry's own page).
- **Age rating:** answer the questions; Slovko has no objectionable content, no
  user-to-user contact and no unrestricted web access (it shows only slovko.eu; other
  links open in Safari), so it should come out at the lowest rating.
- **App Privacy** (data collected, all linked to the user, none used for tracking):
  Contact Info → Email Address, Name (from Apple or Google sign-in, optional); Identifiers
  → User ID; Purchases → Purchase History; Usage Data → Product Interaction (the answer
  logs, for analytics and app functionality); User Content → Audio Data (speaking
  answers, sent to ElevenLabs to turn into text, not kept).

## 7. App Review information (you)

- **Sign-in required:** a demo account's email and password: confirmed, not a developer
  account, owning nothing (so the reviewer can buy and restore), a few lessons done.
- **Notes:**
  > Slovko teaches Slovak. Everything needs an account (progress, review cards and
  > purchases sync with slovko.eu), so please use the demo account. Purchases: Profile →
  > Go Premium shows Premium (monthly, yearly) and the single courses (A1, A2, B1, and A1 +
  > A2); a locked unit (A1 unit 3 onward) also offers its course. "Restore purchases" is on
  > that page and in Profile. A speaking exercise asks once before a recording is sent to
  > our speech-recognition provider (ElevenLabs), then iOS asks for the microphone.
  > Deleting the account is in Profile (an Apple account confirms with Apple, and its Sign
  > in with Apple is revoked). Native features: Sign in with Apple and Google, In-App
  > Purchase, haptics on answers, daily reminders, offline lessons once opened, swipe
  > gestures. The app shows our own site, slovko.eu; it doesn't browse other sites.

## 8. Submit (you)

The version page → Build → the newest shell 7 build; "In-App Purchases and Subscriptions"
→ add all six products (their first review goes with the app); Submit for Review.

## 9. Launch day (Claude, on your word)

- End the tester phase (`everyoneTests` in `src/lib/env.ts`): otherwise every account
  signed in on the website still gets Premium free (DEBT.md, "End the tester phase").
- Put the App Store link in `STORE_URLS.ios` (`src/lib/platform.ts`): the website's
  "Get the app" badges, the pricing page's "Buy in the Slovko app", Safari's banner and
  `/get-app` then lead to it.

## Selling on the website

Decided on 2026-11-30 (DEBT.md, "Web sales"): Dima, as a sole trader in Slovakia, sells on
the website too, through Stripe Managed Payments, where Stripe's Link is the merchant of
record and handles VAT. The terms (`/terms`), the refund and withdrawal policy (`/refunds`),
the tick box before Stripe and the purchase email are in code. Since 2026-12-01 the website
sells in Stripe's live mode (`WEB_SALES = true`), from Dima's activated account with Managed
Payments on. Left: a real purchase and refund, and the VAT ID Stripe asks Dima for (DEBT.md,
"Web sales"). The App Store side doesn't change: what's bought in either place opens in
both.
