import type { CapacitorConfig } from "@capacitor/cli";

// The phone app's shell (MOBILE.md): a native web view that opens the live site.
// `npm run app:sync` copies this into the iOS project; rebuild the app after changing it.
//
// To try a local build of the site in the simulator, sync with its address:
//   SLOVKO_APP_URL=http://localhost:3005/learn npm run app:sync
const start = new URL(process.env.SLOVKO_APP_URL ?? "https://slovko-eight.vercel.app/learn");

const config: CapacitorConfig = {
  appId: "com.slovko.app",
  appName: "Slovko",
  // The shell's own files: only the page it shows when the site can't load at all
  // (public/offline.html, copied by `npm run app:sync`).
  webDir: "mobile/www",
  // The shell's version, which src/lib/platform.ts reads. Raise it with every shell
  // release that adds a plugin or a permission, or changes how pages are laid out or
  // loaded (MOBILE.md, "Keeping the two in step").
  appendUserAgent: "SlovkoApp/5",
  backgroundColor: "#fbf8f1",
  server: {
    // The site itself, not its start page: the shell keeps a full page load in the app
    // only if its address starts with this one, and hands anything else to Safari
    // (MOBILE.md, "Shell"). It opens on the start page.
    url: start.origin,
    appStartPath: start.pathname.replace(/^\/+/, "") || undefined,
    cleartext: start.protocol === "http:",
    errorPath: "offline.html",
  },
  plugins: {
    // Native sign-in (src/lib/native-sign-in.ts). The providers we don't use are left
    // out of the build, the Facebook SDK above all.
    SocialLogin: {
      providers: { google: true, apple: true, facebook: false, twitter: false },
    },
  },
  ios: {
    // WKWebView runs service workers (offline lessons) only on App-Bound Domains:
    // the site's host is listed under WKAppBoundDomains in ios/App/App/Info.plist.
    limitsNavigationsToAppBoundDomains: true,
    // The page runs under the status bar and the home indicator and keeps clear of them
    // itself (globals.css, "data-app"), so iOS adds no insets of its own (MOBILE.md, "Safe areas").
    contentInset: "never",
  },
};

export default config;
