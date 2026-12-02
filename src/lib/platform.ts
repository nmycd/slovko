// Where Slovko runs: in a browser, or inside the app, a native shell (Capacitor) that
// loads this same site (MOBILE.md). This module is the one place that tells them apart:
// anything that behaves differently in the app asks here, never window.Capacitor or the
// user agent itself, and every such difference has an entry in MOBILE.md.
//
// A web deploy reaches every installed app at once, old ones too, while the shell's
// native side changes only with a store release. So web code checks `hasPlugin` before
// each native call and falls back without it, and shells older than MIN_SHELL are asked
// to update (components/shell-gate.tsx). No hooks here, so server code may import it.

/** The shell adds its version to the web view's user agent: "SlovkoApp/1". */
const SHELL_AGENT = /\bSlovkoApp\/(\d+)\b/;

/**
 * The oldest shell the web code still works in. Raise it only when the site can no
 * longer run in older shells (it needs a plugin they lack, say); those then show
 * "please update" instead of the app. 4 since November 2026: from shell 4 the page keeps
 * clear of the status bar and the home indicator itself (contentInset "never"), and
 * older shells, on TestFlight only, would inset it twice.
 */
export const MIN_SHELL = 4;

/**
 * Runs before the page's first paint (the root layout's first script): in the app, marks
 * the page `data-app` for the safe areas in globals.css and lays it out under the status
 * bar and the home indicator (viewport-fit=cover), so nothing jumps once React starts.
 */
export const APP_BOOT_SCRIPT = `(function () {
  if (!new RegExp(${JSON.stringify(SHELL_AGENT.source)}).test(navigator.userAgent)) return;
  document.documentElement.setAttribute("data-app", "");
  document.querySelectorAll('meta[name="viewport"]').forEach(function (meta) {
    if (meta.content.indexOf("viewport-fit") < 0) meta.content += ", viewport-fit=cover";
  });
})();`;

/** Store pages that the "please update" screen links to, once the apps are listed. */
const STORE_URLS: Record<AppPlatform, string | null> = { ios: null, android: null };

export type AppPlatform = "ios" | "android";
export type Platform = "web" | AppPlatform;

type CapacitorGlobal = { isPluginAvailable?: (name: string) => boolean; Plugins?: Record<string, unknown> };

/** The shell's version from a user agent, or null for a browser. Also usable on the server, with the request's. */
export function shellVersion(userAgent: string): number | null {
  const match = SHELL_AGENT.exec(userAgent);
  return match ? Number(match[1]) : null;
}

const userAgent = () => (typeof navigator === "undefined" ? "" : navigator.userAgent);

/**
 * Whether a request comes from a shell that keeps the whole site in the app (5 and up: its
 * address is the site, not /learn). Older shells hand any full page load outside /learn to
 * Safari, so the server mustn't redirect them anywhere else (src/proxy.ts).
 */
export function wholeSiteInShell(userAgent: string): boolean {
  return (shellVersion(userAgent) ?? 0) >= 5;
}

/**
 * Whether a signed-out visitor plays the lessons open to guests (`openToGuests` in
 * lib/course/courses, A1's unit 1) here: in browsers, and in shells before 5, which keep
 * the course path open as browsers do. Shells from 5 open sign-in for every page
 * (src/proxy.ts; MOBILE.md, "Start page"). Without an argument, for this page.
 */
export function guestsPlay(ua = userAgent()): boolean {
  return !wholeSiteInShell(ua);
}

/** Where this page runs: "web" in a browser and on the server. */
export function currentPlatform(ua = userAgent()): Platform {
  if (shellVersion(ua) === null) return "web";
  return /\bAndroid\b/.test(ua) ? "android" : "ios";
}

/** Whether this page runs inside the app. */
export const isApp = () => currentPlatform() !== "web";

const capacitor = () =>
  typeof window === "undefined" ? undefined : (window as { Capacitor?: CapacitorGlobal }).Capacitor;

/** Whether the shell has a native plugin (Capacitor's name, "Haptics"): check before every native call. */
export function hasPlugin(name: string): boolean {
  return capacitor()?.isPluginAvailable?.(name) ?? false;
}

/**
 * A native plugin's methods, as the shell exposes them, or null in a browser and in a
 * shell without it. `T` describes the methods used (the plugin's own types stay out of
 * the web bundle).
 */
export function nativePlugin<T>(name: string): T | null {
  return hasPlugin(name) ? ((capacitor()?.Plugins?.[name] as T | undefined) ?? null) : null;
}

/** Whether this app is older than the web code supports. False in a browser. */
export function shellTooOld(ua = userAgent()): boolean {
  const version = shellVersion(ua);
  return version !== null && version < MIN_SHELL;
}

/**
 * The phone or tablet system a browser runs on, for pointing at the app (app-nudge.tsx):
 * iOS (iPadOS introduces itself as a Mac, so a touch screen tells them apart), Android, or
 * null on a computer and inside the app.
 */
export function mobileOs(ua = userAgent()): AppPlatform | null {
  if (shellVersion(ua) !== null) return null;
  if (/\b(iPhone|iPad|iPod)\b/.test(ua)) return "ios";
  if (/\bMacintosh\b/.test(ua) && typeof navigator !== "undefined" && navigator.maxTouchPoints > 1) return "ios";
  if (/\bAndroid\b/.test(ua)) return "android";
  return null;
}

/**
 * What this page adds to its viewport tags, which say "width=device-width, initial-scale=1"
 * (app-viewport.tsx keeps them on). In the app, "viewport-fit=cover", the safe areas: the
 * boot script above sets it before the first paint. On an iPhone or iPad, in Safari and in
 * the app, "maximum-scale=1": iOS zooms the page in on a text field whose text is under
 * 16px, as the site's is on a phone (14.4px), and in the app nobody could pinch it back
 * out. Safari still lets people pinch to zoom; the app never did (Capacitor's default).
 */
export function viewportExtras(ua = userAgent()): string[] {
  const extras: string[] = [];
  if (currentPlatform(ua) !== "web") extras.push("viewport-fit=cover");
  const ios = currentPlatform(ua) === "ios" || mobileOs(ua) === "ios";
  if (ios) extras.push("maximum-scale=1");
  return extras;
}

/** The stores the app is listed in, for "get the app" (get-the-app.tsx): none until it's listed. */
export function listedStores(): { platform: AppPlatform; url: string }[] {
  return (Object.keys(STORE_URLS) as AppPlatform[]).flatMap((platform) => {
    const url = STORE_URLS[platform];
    return url ? [{ platform, url }] : [];
  });
}

/** The app's App Store id, from its link (…/id1234567890), for Safari's own banner. */
export function appStoreId(): string | null {
  return STORE_URLS.ios?.match(/\/id(\d+)/)?.[1] ?? null;
}

/** The app's page in its store, for "please update" and "get the app"; null until it's listed. */
export function storeUrl(platform: Platform): string | null {
  return platform === "web" ? null : STORE_URLS[platform];
}
