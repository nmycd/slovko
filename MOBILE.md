# The app

Slovko on phones comes two ways: the site itself, installable from the browser
(Add to Home Screen), and a store app, a thin native shell that opens the same
site. This page is the plan, the rules that keep the two in step, and the list
of every way they differ. Started October 2026: the iOS shell is in `ios/` and
runs in the simulator (Xcode 27.2 since 2026-11-03, on the iOS 17.5 simulator),
with native sign-in. The first TestFlight build went up on 2026-11-03.

## How it's built

**The site is the app.** The shell is [Capacitor](https://capacitorjs.com): a
native iOS project (and later Android) whose web view opens
https://slovko.eu (TestFlight builds from before 2026-11-05 opened
https://slovko-eight.vercel.app). Every web deploy reaches every installed app
at once. The shell's native side (plugins, permissions, icon) changes only with
a store release, which takes days to pass review and weeks to reach most phones.

**Why not bundle the site into the app?** Capacitor normally ships a static
export, but Slovko needs its server: the API routes in `src/app/api/` (tts,
stt, dictionary, review-deck, stripe, contact, dev), the sign-in redirects in
`src/proxy.ts` and the server-rendered lesson pages.

**Why not a native rewrite (SwiftUI, React Native)?** About 9,000 lines of
interface would be written again, and in SwiftUI also the 14,000 lines of
logic behind it (answer checking, audio, word review). Every later feature
would then be built twice, and the two would drift. Worth it only if the
shell turns out too limited, which nothing suggests yet.

**What the app adds over the site.** Apple rejects apps that are only a
website in a frame (guideline 4.2), so the shell has to bring its own: streak
reminders, lessons that work offline, haptics on answers, native sign-in with
Google and Apple, and audio and the microphone without the browser's limits.

## The shell

| File | What |
| --- | --- |
| [capacitor.config.ts](capacitor.config.ts) | The app id (`com.slovko.app`), the site (`server.url`, its origin only) and the page the app opens on (`appStartPath`, `/learn`), the shell's version in the user agent (`SlovkoApp/7`), the error page, the sign-in plugin's providers, no insets of iOS's own (`contentInset: "never"`, see Safe areas) |
| `ios/` | The Xcode project (Capacitor 8, Swift Package Manager, iOS 15 and up, iPhone only since 2026-11-25, signed by team `R4SQ9339PH`; iPads run it as an iPhone app, and iPad support can be added in a later version but not taken back once released). `ios/App/App/Info.plist` holds the app's name, the microphone prompt, App-Bound Domains, light mode, portrait on iPhone and Google's URL scheme; `App.entitlements` Sign in with Apple; `AppViewController.swift` is Capacitor's web view plus the catch for taps while the page glides (see Differences), which `SceneDelegate.swift` puts on screen. It needs Xcode 26 or later: Capacitor 8's core is built by Swift 6.2, which older Xcodes can't read |
| `mobile/www/` | The shell's own files, made by `npm run app:sync` (git-ignored): `offline.html`, pointed back at the site, and a copy at the start path (`learn/index.html`), which Capacitor checks for before opening the site there |
| [scripts/app-sync.ts](scripts/app-sync.ts) | Writes `mobile/www`, then `cap sync ios` copies the config into the Xcode project |

```bash
npm run app:sync
```

```bash
npx cap open ios
```

The first prepares the shell, the second opens Xcode: pick a simulator and
press Run (or `npx cap run ios` from the terminal). Its icon and splash come
from `npm run app:assets`.

To test lessons without signing in, point the shell at a guest-mode production
copy of the site (README.md; the simulator reaches the Mac's localhost):
`SLOVKO_APP_URL=http://localhost:3005/lesson/u1-l1 npm run app:sync`, then
build and run (its origin becomes `server.url`, its path the start page). Sync
again without it before building anything for others.

The shell keeps a full page load (a redirect, a reload, `location.assign`) in
the app only if its address starts with `server.url`; anything else goes to
Safari. Link taps aren't page loads, so they stay in the app either way. Up to
shell 4 `server.url` was `…/learn`, so a full load of sign-in, a lesson or the
profile left the app. Since shell 5 it's the site's origin. The server never
redirects older shells off `/learn` for that reason (`wholeSiteInShell` in
[platform.ts](src/lib/platform.ts)).

### TestFlight

```bash
npm run app:upload
```

It syncs the shell to the live site, archives a release build signed with the
team, and uploads it to App Store Connect (app "Slovko", `com.slovko.app`).
Apple processes it in 5 to 30 minutes; then App Store Connect → Apps → Slovko
→ TestFlight hands it to testers. Testers in the App Store Connect team
(internal) need no review; anyone else (external) waits for a short Beta App
Review. Xcode numbers each upload's build itself; for a new version, raise
`MARKETING_VERSION` in the Xcode project.

- Archiving needs at least one registered device, for its development
  profile. This Mac is registered (an Apple-silicon Mac counts, through a build
  for "My Mac (Designed for iPad)" with `-allowProvisioningDeviceRegistration`,
  2026-11-03); register the owner's iPhone once it's been connected to Xcode.
- `ITSAppUsesNonExemptEncryption` is false in Info.plist: the app uses only
  standard encryption (HTTPS), so App Store Connect doesn't ask about export
  compliance for each build.
- A web deploy reaches TestFlight builds too: only native changes (a plugin, a
  permission, the icon, `capacitor.config.ts`) need a new upload, and a new
  `SlovkoApp/N` if they add a plugin or permission.

## Keeping the two in step

1. **One switch.** Only [src/lib/platform.ts](src/lib/platform.ts) knows
   whether the page runs in a browser or in the app (`isApp`,
   `currentPlatform`, `hasPlugin`). Nothing else reads `window.Capacitor` or
   the user agent; `npm run -s app:check` fails if something does.
2. **One list.** Every way the app behaves differently from the site has a
   row in [Differences](#differences) below, added in the same commit as the
   code.
3. **Old shells keep working.** A web deploy reaches shells built months ago.
   Before any native call, the web code checks `hasPlugin("…")` and falls
   back to the web's way without it. The shell adds its version to the user
   agent (`SlovkoApp/7` now; raise the number with every shell release that
   adds a plugin or a permission, or changes how pages are laid out or loaded). A
   shell older than `MIN_SHELL` in `platform.ts` shows "please update" in the
   learner's language instead of the app
   ([shell-gate.tsx](src/components/shell-gate.tsx)). Raise `MIN_SHELL` only
   when the site can no longer run in older shells, and only once the newer
   shell has been in the stores for a while. Until the first store release
   only TestFlight testers have the app, and it was raised straight away: to
   4 for the safe areas (November 2026), which shells 2 and 3 would have
   doubled.
4. **Every change asks "does it work in the app?"** See
   [Checking a change](#checking-a-change) below; AGENTS.md points every
   session here.

## Differences

"Live" works in browsers today; "in the shell" works in the app in the
simulator (October 2026), not yet checked on a phone; "planned" isn't built.

| | Site (browser) | App | Status |
| --- | --- | --- | --- |
| **Installing** | Add to Home Screen: the manifest ([manifest.ts](src/app/manifest.ts)), icons and Safari launch screens (`npm run app:assets`) | From the App Store; the same icon and launch screen, drawn by the same script | Site live; in the shell |
| **Getting the app** | On a phone or tablet whose system has the app (iOS now; Android once it has a store page), once per device, on the first page that isn't the landing page: "Slovko is better in the app", with "Coming soon to the App Store" until the app is listed and a button to it after ([app-nudge.tsx](src/components/app-nudge.tsx), `mobileOs` in [platform.ts](src/lib/platform.ts)). Under the landing page's sign-in buttons, "Also on [ App Store]"; "Slovko on your phone" at the end of the course path's side column (closed once, gone on that device) and in Profile (always), with a QR code away from phones and a button per store ([get-the-app.tsx](src/components/get-the-app.tsx)). All three show already, as they will once the app is listed, with an App Store badge that leads nowhere (a "not allowed" cursor, "Coming soon" on hover). The QR leads to `/get-app`, which sends each phone to its store and anything else, or any phone until then, to the site ([route.ts](src/app/get-app/route.ts)). Once it's listed, also Safari's own banner on iPhones and iPads (`itunes` in the root layout's metadata). The link in `STORE_URLS` in platform.ts turns the badges into links and the banner on, and "please update" uses it too | None | Live, the store badges without a link until the app is listed (checked with a stand-in link) |
| **Offline** | Pages, pictures and audio a learner has opened are kept ([sw.js](public/sw.js), see [Offline](#offline)) | The same service worker, which WKWebView runs only for App-Bound Domains (`WKAppBoundDomains` in Info.plist); when the site can't load at all, the shell shows its own copy of `offline.html` | Site live; in the shell (a lesson reopens with the server down; a fresh install offline gets the shell's page) |
| **Payments** | Stripe Checkout, after a tick box on the site (access starts at once, so the EU's 14-day withdrawal right ends; `ConsentDialog` in [checkout.tsx](src/components/checkout.tsx)) and followed by Slovko's purchase email: Premium (a subscription) on /pricing, and single courses paid once (A1 €19.99, A2 €39.99, B1 €59.99, or A1 and A2 together for €49.99) on /pricing, where every option shows: a locked lesson's paywall, locked grammar, the path's side card (wide screens on the web) and a locked model test lead there (`UnlockButtons` in [checkout.tsx](src/components/checkout.tsx); until 2026-12-01 the paywalls and the side card bought their course straight away); the customer portal on /account | In-App Purchase through RevenueCat (shell 7 and up, [app-store.ts](src/lib/app-store.ts)): Premium as an auto-renewing subscription (monthly, yearly), each course and the A1 + A2 bundle as a non-consumable product (ids in `appStoreProducts`, [plans.ts](src/lib/plans.ts); see [Single courses in the App Store](#single-courses-in-the-app-store)). The same paywalls, pricing page and Profile, with the App Store's own prices in the learner's currency, Apple's purchase sheet, "Restore purchases" (pricing page, Profile), the subscription terms with Terms of Use (Apple's standard licence) and privacy links next to the plans, and "Manage subscription" (the App Store's page) in Profile. After a purchase or restore the server asks RevenueCat what the account owns and writes it where Stripe's purchases go (`/api/purchases/sync`, [app-store-sync.ts](src/lib/app-store-sync.ts)): `subscriptions` rows with `apple:` ids for Premium, which `profiles.is_premium` counts with Stripe's, and `course_entitlements` rows with source `apple`; RevenueCat's webhook (`/api/revenuecat/webhook`) does the same on renewals, expiry, refunds and transfers. Sandbox purchases (TestFlight, App Review) count, as Stripe's test mode does. The tester phase's Premium and dev mode don't apply in the app, so App Review meets the store. Premium and courses bought on the web work in the app (guideline 3.1.3(b)); the app never shows Stripe (`useStripeShown` in [app-screens.ts](src/lib/app-screens.ts)). An older shell, or the app without RevenueCat's key, or App Store Connect without the products, sells nothing and says "Buying in the app is coming soon" (`useStore` in [checkout.tsx](src/components/checkout.tsx)) | Web live (single courses since October 2026). In the app: written 2026-11-30 (shell 7); the plugin checked in the simulator against a stand-in key (it sets up, reaches RevenueCat and StoreKit; no products yet), the server's sync against stand-ins for RevenueCat and the database. No real purchase yet: waits for the owner's RevenueCat and App Store Connect setup ([APP-STORE.md](APP-STORE.md)). The website sells in Stripe's live mode under Managed Payments since 2026-12-01 (`WEB_SALES`; DEBT.md, "Web sales"). With `WEB_SALES` off, its paywalls and pricing page show the plans and point to the iPhone app ("Buy in the Slovko app", with the App Store badge), and `/api/stripe/checkout` refuses |
| **Sign-in** | Email and password; Apple through Supabase's redirect; Google through the site's own redirect (`/auth/google`, so Google's screen names Slovko) | Google refuses its sign-in page inside web views, so the app asks the phone: Sign in with Apple (required beside Google, guideline 4.8), and Google once its iOS client exists ([native-sign-in.ts](src/lib/native-sign-in.ts), the shell's SocialLogin plugin). The ID token goes to `supabase.auth.signInWithIdToken` with a hashed nonce. The web's Google button is hidden in the app; a shell without the plugin offers email only. Email and password work as on the site | In the shell: in the simulator, Apple's sheet opens (asking for an Apple ID, which the simulator lacks) and Google's sign-in page opens for "slovko"; nobody has signed in through it yet |
| **Email links** (confirm, reset) | Open the site: `/auth/confirm` asks for one tap, then checks the email's one-time token and signs the learner in, in whichever browser opens it (the tap keeps mail filters, which open links to check them, from spending the token) | Open in Safari, not the app, until Universal Links are set up (an `apple-app-site-association` file on the domain). An account made in the app is still confirmed there, since the token needs nothing from the app, and a forgotten password is replaced there (sign-in's "Forgot password?", then `/account/password`); back in the app, the learner signs in with the password | Planned |
| **Reminders** | None | A daily reminder at the learner's time, switched on in Profile (iOS asks for permission then): a notification scheduled on the phone (LocalNotifications plugin; no server, no push keys) for each of the coming 7 days not yet practised, the first mentioning the streak; topped up whenever the app opens or the learner practises, in their language ([reminders.ts](src/lib/reminders.ts), [reminders.tsx](src/components/reminders.tsx)). The setting stays on the device | In the shell (`SlovkoApp/3`; a reminder arrived on time in the simulator) |
| **Haptics** | None | iOS's success or error tap on every graded answer, in lessons, review, practice and mock exams (`Step`, [haptics.ts](src/lib/haptics.ts)); iOS's picker tick for each bar a finger passes when sliding along a lesson's exercise bars, which flips through the exercises there and in a browser alike ([bar-swipe.ts](src/components/lesson/bar-swipe.ts)) | In the shell (`SlovkoApp/3`, the same plugin; the call goes out in the simulator, which can't vibrate) |
| **Microphone** (speaking) | `getUserMedia`, 16 kHz WAV to `/api/stt` | The same in the web view, after the app's prompt (`NSMicrophoneUsageDescription`, English only so far); no second, per-site prompt | In the shell (the microphone opens; a whole speaking exercise not tried) |
| **Audio** | Browser autoplay rules; the volume slider where the page may set the volume | Clips play without a tap. The simulator shows the volume slider; check on a phone, where iOS leaves the volume to the buttons | In the shell |
| **Links to other sites** | Open in the browser | Open in Safari (Capacitor's default for other hosts) | Planned |
| **Updating** | Always the latest | The web part always the latest; below `MIN_SHELL`, "please update" | Live (never shown yet) |
| **Navigation** | The site header (logo, numbers, Premium, account) and footer (contact, language) | No site header or footer. A slim bar on top with the streak, XP and daily goal; four tabs at the bottom: Learn (back to the course last open), Review, Practice (extra practice and the dictionary, which a phone's browser shows above the path, `/learn/practice`) and Profile (language, contact, the privacy policy and the terms are there; signing out opens sign-in). Sign-in is a screen of its own, with its logo, language choice and privacy link, and no tabs. The tab bar clears the home indicator (see Safe areas) ([app-screens.ts](src/lib/app-screens.ts), [app-tab-bar.tsx](src/components/app-tab-bar.tsx)) | Live (in the simulator) |
| **Start page** | Whatever was opened; the installed site starts on /learn. Signed out, the landing page, the course path and A1's unit 1 are open: any of its lessons, in any order (`openToGuests` in [courses.ts](src/lib/course/courses.ts)), its speaking exercises excepted (speech needs an account). A lesson's end asks the guest to sign up to keep the progress, and points one who skipped ahead back to the unit's first lesson left; sign-up or sign-in takes the device's progress into the account, and a sign-up also carries it in the new account's metadata for a confirmation link opened in another browser ([app-provider.tsx](src/components/app-provider.tsx)). Other lessons, review and practice ask to sign in (since 2026-12-02; before, every lesson did) | /learn, signed in. Signed out, every page but sign-in, its return (`/auth`), privacy, the terms, refunds and contact opens on sign-in, and comes back after it ([proxy.ts](src/proxy.ts), by the request's user agent through `platform.ts`: `wholeSiteInShell`, and `guestsPlay` for A1's unit 1, which stays closed here too): without an account the app has nothing to show. Shell 5 and up; older shells keep the course path and A1's unit 1 open, as browsers do (see The shell) | Live |
| **Rotation** | Any | iPhone: portrait only | In the shell |
| **Dev mode** (every exercise open, answers changed, drafts shown) | Every signed-in account during the tester phase (`everyoneTests` in [env.ts](src/lib/env.ts)), and developer accounts (`app_metadata.dev`) | Developer accounts only: App Review signs in to the app and should meet it as it ships ([app-provider.tsx](src/components/app-provider.tsx)) | Live (November 2026). The tester phase ended 2026-12-01 (`everyoneTests = false`), so for now web and app both give it to developer accounts only |
| **Course tabs** | Every course, and what's coming (the driving exam, "soon") | Only what's there: a tab marked "soon" is left out unless this viewer already plays it (early access), since App Review counts a "coming soon" page as unfinished (guideline 2.1) ([course-tabs.tsx](src/components/course-tabs.tsx)) | Live (November 2026) |
| **Safe areas** (notch, home indicator) | The browser's bars keep the page clear | iOS adds no insets (`contentInset: "never"`, `SlovkoApp/4`): the page runs under the status bar and the home indicator and keeps clear of them itself. [platform.ts](src/lib/platform.ts)' boot script marks the page `data-app` and adds `viewport-fit=cover` to its viewport tags, which [app-viewport.tsx](src/components/app-viewport.tsx) puts back whenever Next re-renders them. [globals.css](src/app/globals.css) then pads the body by `--safe-top` and `--safe-bottom`, keeps an opaque strip under the status bar, and sets `--app-dvh`, the screen's usable height: `min-h-dvh` uses it, and so does anything sized as a share of the screen (`var(--app-dvh, 100dvh)`). Bars pinned to an edge (the stats bar, the tabs, a lesson's overlays, the mock test's bars) add `--safe-top` or `--safe-bottom` themselves; in a browser both are unset | In the shell (path, lessons, Profile, tabs in the simulator) |
| **Zooming** | Pinching zooms anywhere. On an iPhone or iPad, a focused text field doesn't zoom the page in, as iOS does for text under 16px (the site's is 14.4px on a phone): `viewportExtras` in [platform.ts](src/lib/platform.ts) adds `maximum-scale=1` to the viewport tags there ([app-viewport.tsx](src/components/app-viewport.tsx) keeps it on), which Safari heeds for that zoom only, not for pinching | No pinch-zoom (Capacitor's default), and a focused field doesn't zoom either (`maximum-scale=1`, as in Safari on iOS): before, the page stayed zoomed in, since nobody could pinch back out | Live; in the simulator, a focused field zooms neither Safari nor the shell, and Safari still pinches |
| **Swiping back** | The browser's own back gesture (Safari's swipe from the edge) goes back in the history | A quick swipe to the right, anywhere, goes back or closes ([swipe-back.tsx](src/components/swipe-back.tsx), app only: a web view has no back gesture and the app no back button). In order: the overlay on top closes (a word's card, a rule, the report dialog: as Escape closes them; a `<dialog>` closes); else, in a lesson past its first exercise, the exercise before the one open opens, as a tap on its bar does (`data-back-step`); else the screen's own × is pressed (`data-back`: a lesson's, from its first exercise, which asks "Quit?" once it's under way, review, practice, grammar, a mock exam's first screen); a mock exam under way stays (`data-back="off"`); else back in the history, but never from a tab's own screen, a course's path, sign-in or the landing page. A word's meaning open in a reading text just closes (`data-swipe-dismiss`). Beside it, in browsers too, on a narrow screen: a lesson's teaching cards and its exercises answered or looked back at turn to the one before or after with a tap anywhere on the screen's left or right half, shown by small arrows at the edges; taps on its own buttons, sentences and words still do what they do. The exercise still to answer turns back only, from its left half, and not within 12 px of an answer, a box or a button, nor while typing ([turn-halves.tsx](src/components/lesson/turn-halves.tsx)). Not from a text box, a slider, the exercise bars or a strip that scrolls sideways. As quick and straight as a lesson's swipe to go on (600 ms, 60 px) | In the shell (any shell: web code only; in the simulator a lesson, its "Quit?", the exercise bars, a mock exam's first screen and a card in it, and a dictionary card) |
| **Taps while gliding** | A tap that lands while the page still glides after a flick only stops it: iOS Safari keeps the whole touch from the page, no touch events and no click (seen with an event log in the simulator) | The shell catches such a tap itself ([AppViewController.swift](ios/App/App/AppViewController.swift): a tap recognizer on the web view's scroll view that takes only touches beginning while it decelerates) and sends the page `slovko:scroll-tap` with where it landed. [scroll-taps.tsx](src/components/scroll-taps.tsx), in the app only (`isApp`), presses the control there if it's marked `data-scroll-tap`, and drops the page's own click if it hears the tap too, near the glide's end. Marked: the course path's rail back to a unit's banner. Everything else only stops, as iOS meant (a tap to stop scrolling shouldn't open a lesson). Older shells send nothing, so the rail behaves as on the site | In the shell (`SlovkoApp/6`; in the simulator a tap on the rail mid-glide goes back to the banner, a tap on a lesson mid-glide only stops) |
| **Deleting the account** | Account → Delete account, asked once more: a Stripe subscription is cancelled, then the account and everything tied to it ([route.ts](src/app/api/account/delete/route.ts)); this device's progress and review cards are cleared | The same, in Profile, as Apple requires (guideline 5.1.1(v)). An account that signs in with Apple confirms on Apple's sheet too, and its Sign in with Apple is revoked with the code the sheet gives ([apple-revoke.ts](src/lib/apple-revoke.ts), README "Sign in with Apple"); closing the sheet deletes nothing. On the site an Apple account is deleted without revoking (no sheet to ask; DEBT.md) | Live; the owner deleted a spare account with it on 2026-11-06 (on the site). Revoking: written 2026-11-25, tried only against a stand-in for Apple; needs `APPLE_KEY_ID` and `APPLE_PRIVATE_KEY` on Vercel |

## Single courses in the App Store

Since October 2026 a learner can buy one course instead of Premium (the owner's
decisions of 2026-10-29): paid once and kept for good; it opens everything
Premium opens in that course; Premium still opens every course; no credit
towards Premium; a full refund or a lost chargeback takes the course back. On
the web it's Stripe; in the app it will be Apple's, and both land in the same
table, `course_entitlements` (migrations 0009, 0010): one row per course a purchase buys, `course`,
`source` (`stripe`, `apple` or `grant`), `external_id`, `livemode`,
`granted_at`, `revoked_at`. The app reads only "is there a row for this
course that isn't revoked", so an Apple purchase needs no change on the site.

What the Apple side needs:

1. **Products** in App Store Connect, type **Non-Consumable**:
   `com.slovko.app.course.a1`, `com.slovko.app.course.a2`,
   `com.slovko.app.course.b1`, at €19.99, €39.99 and €59.99 (Apple's price
   points; other storefronts from Apple's equalisation). The web sells a
   course to whoever can open it (`forSale` in `src/lib/plans.ts`); the App
   Store can only sell to everyone, so a course goes there once it's launched
   (`launched` in `src/lib/course/courses.ts`). The A1 + A2 bundle is one
   more, `com.slovko.app.bundle.a1a2` at €49.99, shown only while neither
   course is owned (as on the web).
2. **RevenueCat:** the app's products imported, and (optional, for its dashboard)
   one entitlement per course (`course_a1`, `course_a2`, `course_b1`) and one for
   Premium, the bundle attached to both A1's and A2's. The server goes by the product
   ids, not the entitlements. The app user id is the Supabase user id (the app logs in
   to RevenueCat on every sign-in), so a purchase is tied to the account.
3. **The server** (done 2026-11-30): `/api/purchases/sync`, which the app calls after a
   purchase or restore, and `/api/revenuecat/webhook` (its Authorization header checked)
   both ask RevenueCat's REST API for the account's purchases and make the database
   agree ([app-store-sync.ts](src/lib/app-store-sync.ts)): a course purchase is a row
   per course with `source = 'apple'`, `external_id` = Apple's transaction id,
   `livemode` = not the sandbox; one RevenueCat no longer lists is revoked (`refund`
   when the webhook says so, else `other`, and an `other` comes back if the purchase
   does). Premium is a `subscriptions` row per product (`apple:<user>:<product>`,
   active through the grace period). Delivered twice, it changes nothing.
4. **Restore Purchases** in the app (done: the pricing page and Profile).
5. **The Stripe buttons are hidden in the app** (since 2026-11-03,
   `useStripeShown` in [app-screens.ts](src/lib/app-screens.ts)); its paywalls,
   pricing page and Profile sell through the App Store instead (`useStore` and
   `useCheckout` in [checkout.tsx](src/components/checkout.tsx)).

## Offline

Live since October 2026, for every browser and later the app.
[public/sw.js](public/sw.js) is a service worker, registered by
[service-worker.tsx](src/components/service-worker.tsx) in production builds.

- **Online, nothing changes.** Every request goes to the network through the
  browser's HTTP cache as before; the worker keeps a copy of the answer. Files
  whose names never change (code, fonts, pictures, phrase clips) come from the
  copy first, as the HTTP cache would serve them.
- **Offline,** a page, picture or clip opened before comes from its copy. A
  page never opened shows [offline.html](public/offline.html) ("You're
  offline"), in the learner's language.
- **Kept:** pages, `/_next/static`, `/illustrations`, `/api/tts`, and the data
  for the dictionary, word review and the model tests' cards (`/api/test-card`). **Never kept:** sign-in, payments,
  speech, contact, anything sent, and other sites. Limits: 200 pages, 600 code
  files, 4,000 pictures and clips; the least recently fetched go first.
- **What a learner can do offline:** any lesson they've opened before, with
  its pictures and audio, and the path. Speaking exercises need the server
  ("Couldn't reach the server"; they can be skipped). Finished lessons and
  reviews are saved on the device and reach the account at the next start
  online; analytics wait in their outbox.
- **Not yet:** saving lessons ahead ("download the next unit"), and an offline
  banner. Next.js's `experimental.useOffline` (Next 16.x) would hold a failed
  link until the connection returns; we don't use it, because a hard reload
  onto a kept page works better for lessons.
- **Kill switch:** `OFFLINE_COPIES = false` in `service-worker.tsx`, then
  deploy: every device drops the worker and its copies on its next visit.
  Raising `VERSION` in `sw.js` drops the copies but keeps the worker.
- **Testing** needs a production build (`next build && next start`); dev mode
  removes the worker. Stop the server to see offline. The Claude Browser pane
  refuses service workers; use Chrome or Safari.

## Checking a change

For every change to the site, before pushing:

- **Is it a difference between the site and the app?** Then it asks
  `platform.ts` (never `window.Capacitor` or the user agent), and gets a row in
  [Differences](#differences).
- **Does it call something native?** Check `hasPlugin` first and keep a web
  fallback: today's site runs in last year's shell.
- **Does it touch payments, prices or Premium?** Nothing that sells Premium
  may show in the app on iOS (see Payments).
- **Does it add a page or API route?** Pages are kept for offline use
  automatically. A GET route the learner needs offline goes in `cacheFor` in
  `sw.js`; a private one (anything per account) must stay out.
- **Does it open another site** (sign-in, payment, a CDN)? Check it in the
  shell's allowed hosts once the shell exists.
- Run `npm run -s app:check`, and test the change at phone width.

For a change to the interface, also open it in the simulator (see
[The shell](#the-shell)). iPhone Safari and the app both lay pages out with
WebKit, which doesn't always agree with Chrome: a grid centred with
`content-center` inside a flex column, for one, is placed as if it were the
whole screen tall (a lesson's step is centred by a flex column for that
reason).

## Decisions

Taken by the owner on 2026-10-27:

1. **A Capacitor shell,** not a native rewrite.
2. **iOS first, Android later.** The Android shell is cheap to add (Android
   Studio, a $25 one-time Play account); Google Play has payment rules of its
   own, much like Apple's.
3. **"Slovko", `com.slovko.app`.** The bundle id can change freely until the
   app is registered with Apple (Xcode's first signed build or App Store
   Connect), then never. The App Store name must be unique across the store
   (30 characters); if plain "Slovko" is taken, "Slovko: Learn Slovak" in the
   store and "Slovko" under the icon. (DEBT.md, *Domain and name*: the name
   itself may clash.)
4. **In-App Purchase through RevenueCat.** Apple's purchase sheet; RevenueCat
   checks receipts and renewals and calls our server, which sets
   `profiles.is_premium` as the Stripe webhook does. Stripe stays on the web,
   and Premium bought there works in the app (guideline 3.1.3(b)). Why not a
   link out: as of 2026 it's free only on the US storefront (a 2025 court
   order); in the EU it needs Apple's entitlement and still pays a fee, and
   most countries don't allow it, while most Slovko learners live in Slovakia.
   Apple keeps 15% under its Small Business Program. TestFlight testers buy
   in Apple's sandbox for free (the tester phase's Premium, which ended
   2026-12-01, never applied in the app).
5. **The domain, slovko.eu.** The shell opens a fixed address, built into
   every copy: https://slovko.eu since the TestFlight build of 2026-11-05,
   and only it among the App-Bound Domains (`WKAppBoundDomains` in Info.plist,
   with `localhost` for local tests). Earlier TestFlight builds opened
   slovko-eight.vercel.app; none is installed any more (the owner,
   2026-11-06), so every page load there, in the app or a browser, goes on to
   slovko.eu ([proxy.ts](src/proxy.ts), DEBT.md, *Domain and name*). The
   shell's version stayed 5: the web code needn't tell the two apart, and the
   address a request came to does. Any later move needs a new shell while old
   ones keep opening the old address, which would have to stay up and
   redirect.
6. **The Apple Developer Program:** joined as an individual (the store shows
   the owner's name as the seller).

## Setting up sign-in

The site offers Sign in with Apple beside Google, and the app asks the phone
(the SocialLogin plugin, `@capgo/capacitor-social-login`, its Sign in with
Apple entitlement, and `SlovkoApp/2`). What the owner sets up (the Supabase project is
`lmscciqhxwtfdyvymios`, in Frankfurt since 2026-11-30; before that it was
`vjcabyqwiylgclxyjxkj`, in Oregon, MIGRATION.md). Steps 1 to 7 were done on 2026-11-03: the web's
"Continue with Apple" reaches Apple's sign-in page, and the Google iOS client
`974006441459-986e1qk6hmd3pfkm168c9iohl2ecm45b` is in Supabase, the code and
the shell's URL schemes. Step 8 is open (DEBT.md, high priority). The Xcode
project signs with the owner's team, `R4SQ9339PH`.

1. **Apple, the App ID** (developer.apple.com → Certificates, Identifiers &
   Profiles → Identifiers → + → App IDs): explicit, `com.slovko.app`, with
   **Sign In with Apple** ticked (as a primary App ID; no server-to-server
   endpoint, Supabase has none). This registers the bundle id for good.
2. **Apple, the Services ID** (Identifiers → + → Services IDs): identifier
   `com.slovko.app.web`, description "Slovko web". Tick Sign In with Apple →
   Configure: primary App ID `com.slovko.app`; domain
   `lmscciqhxwtfdyvymios.supabase.co`; return URL
   `https://lmscciqhxwtfdyvymios.supabase.co/auth/v1/callback`. Apple sends the
   learner back to Supabase, which sends them on to the site. The old project's
   domain and return URL stay listed until it's deleted (MIGRATION.md, 3.3).
3. **Apple, the key** (Keys → +): tick Sign In with Apple, configure it with
   `com.slovko.app`, register, and download `AuthKey_….p8`. Apple lets you
   download it once: keep it safe (a password manager, not the repo). Note its
   Key ID, and your Team ID (top right of the developer site).
4. **The client secret:** on Supabase's Apple guide
   (supabase.com/docs/guides/auth/social-login/auth-apple), its generator (in
   Chrome or Firefox, not Safari) turns the `.p8`, Key ID, Team ID and the
   Services ID into a secret, in the browser. **It lasts six months** (the
   first was made on 2026-11-03; [MAINTENANCE.md](MAINTENANCE.md) holds the renewal date): make a new
   one from the same `.p8` before then, or web sign-in with Apple stops
   working. The app's sign-in doesn't use it.
5. **Supabase** (Authentication → Sign In / Providers → Apple): enable it.
   Client IDs: `com.slovko.app.web,com.slovko.app`, the Services ID first (the
   web uses the first; the app accepts any). Paste the secret. The site's
   `/auth/callback` is already in Redirect URLs, for Google.
6. **Google Cloud** (the project that holds the web OAuth client Supabase
   uses → APIs & Services → Credentials → Create credentials → OAuth client
   ID): type **iOS**, bundle ID `com.slovko.app`. Its client ID (ending in
   `.apps.googleusercontent.com`) isn't secret: it goes into
   `GOOGLE_IOS_CLIENT_ID` in [native-sign-in.ts](src/lib/native-sign-in.ts)
   and, reversed, into the shell's URL schemes (`npm run -s app:check` says
   which).
7. **Supabase** (Providers → Google): add that iOS client ID to Client IDs,
   after the web one, comma-separated. Leave "Skip nonce checks" off.
8. **Google's consent screen** (Google Auth Platform → Audience): published
   ("In production") on 2026-11-03, so anyone can sign in with Google. While
   it was in "Testing", only its listed test users could. With only the basic
   scopes (email, profile) Google asked for no review, but Publish stayed
   greyed out until Branding had a home page on an authorized domain
   (`slovko-eight.vercel.app`), both contact emails and a privacy policy link
   (`/privacy`). No logo: a logo, or showing the app's name on Google's
   screen, needs brand verification (a domain verified in Google Search
   Console), better done with the real domain.

Apple gives a learner's name only at their first sign-in, and through the web
not at all; Slovko doesn't need it. With "Hide My Email", Apple gives a relay
address: mail from Slovko reaches it only once Slovko's sending domain is
registered under Sign in with Apple for Email Communication (later, with the
domain).

To try it: build, and sign in with Apple and Google in the simulator (signed
into an Apple ID in its Settings app, for Apple) or on a phone. Signing in is
the owner's to do. To open the app on the login page,
`SLOVKO_APP_URL=https://slovko.eu/login npm run app:sync` before
building, and sync again without it afterwards.

## Needs the owner

- **Sign in once with Apple and once with Google** in the app, to see a real
  account come through ([Setting up sign-in](#setting-up-sign-in)).
- **Putting the app in the App Store:** the listing, privacy answers, review
  notes and what code still owes are in DEBT.md, *Put the app in the App
  Store*. The privacy policy (`/privacy`) and support page (`/contact`) exist.

## Next steps

1. The owner's own sign-in with Apple and Google, in the simulator or on a
   phone.
2. On a real iPhone (Xcode signs it with the developer account): a whole
   lesson with speaking, the keyboard on typed answers, the volume.
3. Native value: reminders, haptics, saving lessons ahead for offline.
4. RevenueCat and In-App Purchase (Premium and the course products),
   account deletion (for a Sign in with Apple
   account, also revoking its Apple token, as Apple requires), legal pages.
5. TestFlight for testers outside the team (Beta App Review), then review.
   Everything in the app needs an account, so both reviews need a demo
   account's email and password in the review notes.
