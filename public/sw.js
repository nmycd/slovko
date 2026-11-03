// Slovko's service worker: keeps what the learner opens so it also works offline, in
// the browser and in the app (MOBILE.md, "Offline"). Registered by
// src/components/service-worker.tsx, which also holds the kill switch.
//
// Online, nothing changes: a request goes to the network through the browser's HTTP
// cache as before, and a copy of the answer is kept. Files whose names never change
// (Cache-Control "immutable": the app's code and fonts, lesson pictures, phrase clips)
// are read from the kept copy first, which is what the HTTP cache would do. When the
// network fails, the kept copy answers; a page never opened shows /offline.html.
//
// Kept: pages, /_next/static, /illustrations, /api/tts and the course data the
// dictionary and word review fetch. Never: sign-in (/auth), payments, speech, anything
// sent (only GET is handled), Next's router data (fetched, not navigated to), other sites.

const VERSION = 1; // raise to drop every kept copy on every device
const PAGES = `slovko-pages-v${VERSION}`;
const ASSETS = `slovko-assets-v${VERSION}`;
const MEDIA = `slovko-media-v${VERSION}`;
const OFFLINE_PAGE = "/offline.html";

// At most this many copies each; the least recently fetched go first.
const LIMITS = { [PAGES]: 200, [ASSETS]: 600, [MEDIA]: 4000 };

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.add(OFFLINE_PAGE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("slovko-") && !(n in LIMITS)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

// A page that loaded before the worker took over (the first visit, a hard reload) sends
// its address and the files it fetched (service-worker.tsx): kept too, so it works
// offline from the first visit.
self.addEventListener("message", (event) => {
  const { page, files } = event.data ?? {};
  if (typeof page !== "string" || !Array.isArray(files)) return;
  event.waitUntil(Promise.all([keepPage(page), ...files.map(keepFile)]));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const name = cacheFor(request, url.pathname);
  if (name) event.respondWith(answer(event, name));
});

/** Which copies a request belongs with, or null to leave it alone. */
function cacheFor(request, path) {
  if (request.mode === "navigate") return path.startsWith("/api/") || path.startsWith("/auth/") ? null : PAGES;
  if (path.startsWith("/_next/static/") || path.startsWith("/icons/")) return ASSETS;
  if (
    path.startsWith("/illustrations/") ||
    path === "/api/tts" ||
    path === "/api/dictionary" ||
    path === "/api/review-deck" ||
    path === "/api/test-card"
  ) {
    return MEDIA;
  }
  return null;
}

// A page is kept once whatever its query (?step=3, ?next=…); everything else by its full URL.
const keyFor = (name, url) => (name === PAGES ? pageKey(url) : url);
const pageKey = (url) => {
  const u = new URL(url);
  return u.origin + u.pathname;
};

async function answer(event, name) {
  const { request } = event;
  const key = keyFor(name, request.url);
  const kept = await caches.match(key, { cacheName: name, ignoreVary: true });
  if (kept && name !== PAGES && /\bimmutable\b/.test(kept.headers.get("cache-control") ?? "")) return kept;
  try {
    const response = await fetch(request);
    if (keepable(name, response)) {
      const copy = response.clone();
      event.waitUntil(keep(name, key, copy));
    }
    return response;
  } catch (error) {
    if (kept) return kept;
    if (name === PAGES) {
      const offline = await caches.match(OFFLINE_PAGE, { cacheName: PAGES });
      if (offline) return offline;
    }
    throw error;
  }
}

/**
 * Only whole, successful, same-site answers: not a redirect (a signed-out visitor's
 * lesson sends them to /login), not part of a file, and for pages only HTML.
 */
function keepable(name, response) {
  if (response.status !== 200 || response.type !== "basic" || response.redirected) return false;
  if (name === PAGES) return (response.headers.get("content-type") ?? "").startsWith("text/html");
  return !/\bno-store\b/.test(response.headers.get("cache-control") ?? "");
}

async function keepPage(url) {
  try {
    const { origin, pathname } = new URL(url);
    if (origin !== self.location.origin || pathname.startsWith("/api/") || pathname.startsWith("/auth/")) return;
    const response = await fetch(url);
    if (keepable(PAGES, response)) await keep(PAGES, pageKey(url), response);
  } catch {}
}

async function keepFile(url) {
  try {
    const { origin, pathname, href } = new URL(url);
    const name = origin === self.location.origin && cacheFor({ mode: "no-cors" }, pathname);
    if (!name || (await caches.match(href, { cacheName: name }))) return;
    const response = await fetch(href);
    if (keepable(name, response)) await keep(name, href, response);
  } catch {}
}

// Puts a copy and now and then trims the cache. Putting a key again moves it to the
// end of the cache's order, so the trim drops the copies fetched longest ago.
const puts = {};
async function keep(name, key, response) {
  const cache = await caches.open(name);
  await cache.put(key, response);
  puts[name] = (puts[name] ?? 0) + 1;
  if (puts[name] % 50 !== 1) return;
  const keys = await cache.keys();
  const extra = keys.length - LIMITS[name];
  for (let i = 0; i < extra; i++) if (keys[i].url !== new URL(OFFLINE_PAGE, self.location.origin).href) await cache.delete(keys[i]);
}
