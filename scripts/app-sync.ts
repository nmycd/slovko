// Prepares the phone app's shell (MOBILE.md) and copies its settings into the iOS
// project. Run before building the app in Xcode:
//
//   npm run app:sync
//
// The shell carries one page of its own: public/offline.html, shown when the site
// can't load at all (no connection on first launch). Its copy lives in mobile/www (git-
// ignored), with the start page's address filled in so its buttons lead back to it.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import config from "../capacitor.config";

const origin = config.server?.url;
if (!origin || !config.webDir) throw new Error("capacitor.config.ts needs server.url and webDir");
const startPath = config.server?.appStartPath ?? "";
const site = new URL(startPath, `${origin}/`).href;

const page = readFileSync("public/offline.html", "utf8").replace('<html lang="en">', `<html lang="en" data-home="${site}">`);
if (!page.includes("data-home=")) throw new Error("public/offline.html: <html lang=\"en\"> not found");

mkdirSync(config.webDir, { recursive: true });
// Capacitor wants an index.html; the shell never shows it, as it opens the site.
for (const name of ["index.html", "offline.html"]) writeFileSync(`${config.webDir}/${name}`, page);
// Nor this: before opening the site at its start page, Capacitor checks that the shell's
// own files have something at that path.
if (startPath) {
  mkdirSync(`${config.webDir}/${startPath}`, { recursive: true });
  writeFileSync(`${config.webDir}/${startPath}/index.html`, page);
}
console.log(`${config.webDir}: offline page for ${site}`);
