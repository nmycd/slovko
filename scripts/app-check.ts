// Quick checks that the site still suits the app (MOBILE.md, "Checking a change").
//
//   npm run -s app:check
//
// 1. Only src/lib/platform.ts tells the web and the app apart: no other file under src/
//    reads window.Capacitor or the shell's user agent.
// 2. The installable-app files exist: the manifest's icons and every launch screen.
// 3. The shell this repo builds is new enough for the site (its SlovkoApp/N is at
//    least MIN_SHELL), or every learner on it would be told to update; and the site it
//    opens is one of its App-Bound Domains, or offline lessons stop working in the app.
// 4. Google's iOS client, once set, is the shell's URL scheme too (reversed), or
//    Google's sign-in refuses to start.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import config from "../capacitor.config";
import { launchScreens, launchScreenUrl } from "../src/lib/launch-screens";
import { GOOGLE_IOS_CLIENT_ID } from "../src/lib/native-sign-in";
import { MIN_SHELL } from "../src/lib/platform";

const problems: string[] = [];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(ts|tsx|js|mjs)$/.test(name) ? [path] : [];
  });
}

// 1. One switch.
for (const file of files("src")) {
  if (file === join("src", "lib", "platform.ts")) continue;
  const text = readFileSync(file, "utf8");
  for (const needle of ["Capacitor", "SlovkoApp", "webkit.messageHandlers"]) {
    if (text.includes(needle)) problems.push(`${relative(".", file)} mentions ${needle}: ask src/lib/platform.ts instead`);
  }
}

// 2. Icons and launch screens.
const manifest = readFileSync("src/app/manifest.ts", "utf8");
for (const [, src] of manifest.matchAll(/src: "([^"]+)"/g)) {
  if (!existsSync(join("public", src))) problems.push(`the manifest's ${src} is missing: npm run app:assets`);
}
for (const screen of launchScreens) {
  if (!existsSync(join("public", launchScreenUrl(screen)))) {
    problems.push(`launch screen ${launchScreenUrl(screen)} is missing: npm run app:assets`);
  }
}

// 3. The shell.
const shell = /SlovkoApp\/(\d+)/.exec(config.appendUserAgent ?? "");
if (!shell) problems.push("capacitor.config.ts doesn't add SlovkoApp/N to the user agent");
else if (Number(shell[1]) < MIN_SHELL) {
  problems.push(`the shell is SlovkoApp/${shell[1]}, below MIN_SHELL ${MIN_SHELL}: raise it in capacitor.config.ts`);
}
const host = new URL(config.server?.url ?? "http://missing").hostname;
const plist = readFileSync("ios/App/App/Info.plist", "utf8");
const bound = /<key>WKAppBoundDomains<\/key>\s*<array>([\s\S]*?)<\/array>/.exec(plist)?.[1] ?? "";
if (!bound.includes(`<string>${host}</string>`)) {
  problems.push(`ios/App/App/Info.plist: add ${host}, the site the shell opens, to WKAppBoundDomains`);
}

// 4. Google's iOS client.
if (GOOGLE_IOS_CLIENT_ID) {
  const scheme = GOOGLE_IOS_CLIENT_ID.split(".").reverse().join(".");
  if (!plist.includes(`<string>${scheme}</string>`)) {
    problems.push(`ios/App/App/Info.plist: add ${scheme} (GOOGLE_IOS_CLIENT_ID reversed) to CFBundleURLSchemes`);
  }
}

if (problems.length) {
  for (const problem of problems) console.log(`✗ ${problem}`);
  process.exit(1);
}
console.log("✓ app checks pass");
