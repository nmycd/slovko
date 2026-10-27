# The app

Slovko on phones comes two ways: the site itself, installable from the browser
(Add to Home Screen), and a store app, a thin native shell that opens the same
site. This page is the plan, the rules that keep the two in step, and the list
of every way they differ. Started October 2026: the iOS shell is in `ios/` and
runs in the simulator (Xcode 15.4, iOS 17.5); not yet on a phone or in
TestFlight.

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

## The shell

| File | What |
| --- | --- |
| [capacitor.config.ts](capacitor.config.ts) | The app id (`com.slovko.app`), the address it opens (`/learn` on the site), the shell's version in the user agent (`SlovkoApp/1`), the error page |
| `ios/` | The Xcode project (Capacitor 8, Swift Package Manager, iOS 15 and up). `ios/App/App/Info.plist` holds the microphone prompt, App-Bound Domains, light mode and portrait on iPhone |
| `mobile/www/` | The shell's own files, made by `npm run app:sync` (git-ignored): `offline.html`, pointed back at the site |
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
build and run. Sync again without it before building anything for others.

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

"Live" works in browsers today; "in the shell" works in the app in the
simulator (October 2026), not yet checked on a phone; "planned" isn't built.

| | Site (browser) | App | Status |
| --- | --- | --- | --- |
| **Installing** | Add to Home Screen: the manifest ([manifest.ts](src/app/manifest.ts)), icons and Safari launch screens (`npm run app:assets`) | From the App Store; the same icon and launch screen, drawn by the same script | Site live; in the shell |
| **Offline** | Pages, pictures and audio a learner has opened are kept ([sw.js](public/sw.js), see [Offline](#offline)) | The same service worker, which WKWebView runs only for App-Bound Domains (`WKAppBoundDomains` in Info.plist); when the site can't load at all, the shell shows its own copy of `offline.html` | Site live; in the shell (a lesson reopens with the server down; a fresh install offline gets the shell's page) |
| **Payments** | Stripe checkout on /pricing; the customer portal on /account | In-App Purchase (StoreKit, perhaps through RevenueCat), with a server check that sets `profiles.is_premium` as the Stripe webhook does; no Stripe buttons or prices in the app. Premium bought on the web works in the app (guideline 3.1.3(b)) | Planned (RevenueCat, see Decisions) |
| **Sign-in** | Email and password; Google through Supabase's redirect | Google refuses its sign-in page inside web views, so native Google Sign-In, and then Sign in with Apple too (guideline 4.8), both through `supabase.auth.signInWithIdToken`. Email and password work as on the site | Planned |
| **Email links** (confirm, reset) | Open the site | Open in Safari, not the app, until Universal Links are set up (an `apple-app-site-association` file on the domain) | Planned |
| **Reminders** | None | A daily streak reminder: local notifications first (no server, no push keys), push later | Planned |
| **Haptics** | None | A tap on right and wrong answers | Planned |
| **Microphone** (speaking) | `getUserMedia`, 16 kHz WAV to `/api/stt` | The same in the web view, after the app's prompt (`NSMicrophoneUsageDescription`, English only so far); no second, per-site prompt | In the shell (the microphone opens; a whole speaking exercise not tried) |
| **Audio** | Browser autoplay rules; the volume slider where the page may set the volume | Clips play without a tap. The simulator shows the volume slider; check on a phone, where iOS leaves the volume to the buttons | In the shell |
| **Links to other sites** | Open in the browser | Open in Safari (Capacitor's default for other hosts) | Planned |
| **Updating** | Always the latest | The web part always the latest; below `MIN_SHELL`, "please update" | Live (never shown yet) |
| **Start page** | Whatever was opened; the installed site starts on /learn | Always /learn | In the shell |
| **Rotation** | Any | iPhone: portrait only; iPad: any | In the shell |
| **Safe areas** (notch, home indicator) | The browser's bars keep the page clear | The web view insets the page (`contentInset: "automatic"`); the header and a lesson's bottom bar clear the notch and the home indicator | In the shell |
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

For a change to the interface, also open it in the simulator (see
[The shell](#the-shell)).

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
   Apple keeps 15% under its Small Business Program. The tester phase gives
   every account Premium, so TestFlight testers need no purchases yet.
5. **The Vercel address for now.** The shell opens a fixed address, built into
   every copy. Switch to the domain before the first App Store release
   (TestFlight builds can change freely); after that, a move needs a new shell
   while old ones keep opening the old address, which would have to stay up
   and redirect.
6. **The Apple Developer Program:** joined as an individual (the store shows
   the owner's name as the seller).

## Needs the owner

- **macOS 15.6 or later, then Xcode 26,** before the first TestFlight build.
  Since April 2026 Apple accepts uploads only from Xcode 26 (iOS 26 SDK), which
  needs macOS Sequoia 15.6 or later. This Mac has macOS 14.0, so the App Store
  gave it Xcode 15.4, which builds and runs the shell in the simulator.
- **Before submitting:** a privacy policy and support URL (DEBT.md, *Legal
  pages*), App Store privacy answers (email, progress, tester analytics,
  speech sent for transcription), account deletion in the app, screenshots.

## Next steps

1. On a real iPhone (Xcode signs it with the developer account): sign-in
   with email, a whole lesson with speaking, the keyboard on typed answers,
   the volume, reminders' permission.
2. Native sign-in (Google, Apple), then hiding Stripe in the app.
3. Native value: reminders, haptics, saving lessons ahead for offline.
4. RevenueCat and In-App Purchase, account deletion, legal pages.
5. TestFlight for testers (Xcode 26), then review.
