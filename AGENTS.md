<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Slovko is also a phone app

The site runs in browsers and, once the shell ships, inside a native app
(Capacitor) that loads the same pages: every change reaches both, including
shells that are months old.
Before pushing, go through [MOBILE.md](MOBILE.md), "Checking a change": web
and app differ only through `src/lib/platform.ts`, each difference gets a row
in MOBILE.md's list, native calls check `hasPlugin` and fall back, and
`npm run -s app:check` passes.
