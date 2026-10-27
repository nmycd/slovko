# The app

Slovko on phones comes two ways: the site itself, installable from the browser
(Add to Home Screen), and a store app, a thin native shell that opens the same
site. This page is the plan, the rules that keep the two in step, and the list
of every way they differ. Started October 2026; the shell isn't built yet.

## How it's built

**The site is the app.** The shell is [Capacitor](https://capacitorjs.com): a
native iOS project (and later Android) whose web view opens
https://slovko-eight.vercel.app. Every web deploy reaches every installed app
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
   agent (`SlovkoApp/1`; raise the number with every shell release that adds a
   plugin or a permission). A shell older than `MIN_SHELL` in `platform.ts`
   shows "please update" in the learner's language instead of the app
   ([shell-gate.tsx](src/components/shell-gate.tsx)). Raise `MIN_SHELL` only
   when the site can no longer run in older shells, and only once the newer
   shell has been in the stores for a while.
4. **Every change asks "does it work in the app?"** See
   [Checking a change](#checking-a-change) below; AGENTS.md points every
   session here.

## Differences

What's live works in browsers today; the app column is what the shell does
once built.

| | Site (browser) | App | Status |
| --- | --- | --- | --- |
| **Installing** | Add to Home Screen: the manifest ([manifest.ts](src/app/manifest.ts)), icons and Safari launch screens (`npm run app:assets`) | From the App Store; the same icon and launch screen, drawn by the same script | Site live; app planned |
| **Offline** | Pages, pictures and audio a learner has opened are kept ([sw.js](public/sw.js), see [Offline](#offline)) | The same service worker, which WKWebView runs only for App-Bound Domains (`WKAppBoundDomains` in Info.plist); when the site can't load at all, the shell shows its own copy of `offline.html` | Site live; app planned |
| **Payments** | Stripe checkout on /pricing; the customer portal on /account | In-App Purchase (StoreKit, perhaps through RevenueCat), with a server check that sets `profiles.is_premium` as the Stripe webhook does; no Stripe buttons or prices in the app. Premium bought on the web works in the app (guideline 3.1.3(b)) | Planned; the owner decides IAP or link-out |
| **Sign-in** | Email and password; Google through Supabase's redirect | Google refuses its sign-in page inside web views, so native Google Sign-In, and then Sign in with Apple too (guideline 4.8), both through `supabase.auth.signInWithIdToken`. Email and password work as on the site | Planned |
| **Email links** (confirm, reset) | Open the site | Open in Safari, not the app, until Universal Links are set up (an `apple-app-site-association` file on the domain) | Planned |
| **Reminders** | None | A daily streak reminder: local notifications first (no server, no push keys), push later | Planned |
| **Haptics** | None | A tap on right and wrong answers | Planned |
| **Microphone** (speaking) | `getUserMedia`, 16 kHz WAV to `/api/stt` | The same in the web view, plus `NSMicrophoneUsageDescription` and possibly a second, per-site permission prompt: test it | Planned |
| **Audio** | Browser autoplay rules; the volume slider where the page may set the volume | The shell lets clips play without a tap; iOS still leaves the volume to the buttons | Planned |
| **Links to other sites** | Open in the browser | Open in Safari (Capacitor's default for other hosts) | Planned |
| **Updating** | Always the latest | The web part always the latest; below `MIN_SHELL`, "please update" | Live (never shown yet) |
| **Deleting the account** | By hand, on request (DEBT.md) | Apple requires deleting the account from inside the app (guideline 5.1.1(v)) | Needed before submitting |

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
  for the dictionary and word review. **Never kept:** sign-in, payments,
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

Once the shell runs in the simulator, add: open the change there.

## Open decisions (the owner's)

1. **Approach:** the Capacitor shell above (recommended), or a native rewrite.
2. **Platforms:** iOS first; Android after or at once. Capacitor makes the
   Android shell cheap (Android Studio, a $25 one-time Play account); Google
   Play has payment rules of its own, much like Apple's.
3. **Name and bundle id.** The App Store name must be unique across the store
   (30 characters) and "Slovko" may be taken (DEBT.md, *Domain and name*);
   "Slovko: Learn Slovak" in the store and "Slovko" under the icon would work.
   The bundle id (`com.slovko.app`, say) can never change once the app exists
   in App Store Connect; it's usually your domain reversed.
4. **Payments in the iOS app:** In-App Purchase, or a link out to the web
   checkout. As of 2026, a link out is free only on the US storefront (a 2025
   court order); in the EU and a few other countries it needs Apple's
   entitlement and still pays Apple a fee, and in most countries it isn't
   allowed. Most Slovko learners live in Slovakia, so IAP is the practical
   way; check the current rules before deciding. RevenueCat handles receipts,
   renewals and the webhook (free while revenue is small). Apple keeps 15%
   under its Small Business Program. The tester phase gives every account
   Premium, so TestFlight testers need no purchases yet.
5. **The domain, before the first release.** The shell opens a fixed address.
   Moving the site later means a new shell, while old ones keep opening the
   old address, which would then have to stay up and redirect.
6. **The Apple Developer Program** ($99 a year): not needed for the
   simulator; needed for TestFlight, Sign in with Apple, push and the App
   Store. As an individual, the store shows your name as the seller; as an
   organization it needs a company and a D-U-N-S number.

## Needs the owner

- **Install Xcode** from the Mac App Store (and open it once to accept the
  licence). Only the Command Line Tools are installed, and the iOS simulator
  comes with Xcode. CocoaPods isn't needed: Capacitor 8 uses Swift Package
  Manager.
- **The decisions above.**
- **Before submitting:** a privacy policy and support URL (DEBT.md, *Legal
  pages*), App Store privacy answers (email, progress, tester analytics,
  speech sent for transcription), account deletion in the app, screenshots.

## Next steps

1. The shell in the iOS simulator: `capacitor.config.ts`, `ios/`, the
   shell's user agent and App-Bound Domains, its icon and splash
   (`npm run app:assets` draws them once `ios/` exists).
2. Native sign-in (Google, Apple), then hiding Stripe in the app.
3. Native value: reminders, haptics, saving lessons ahead for offline.
4. Payments as decided, account deletion, legal pages.
5. TestFlight for testers, then review.
