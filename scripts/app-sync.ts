// Prepares the phone app's shell (MOBILE.md) and copies its settings into the iOS
// project. Run before building the app in Xcode:
//
//   npm run app:sync
//
// The shell carries one page of its own: public/offline.html, shown when the site
// can't load at all (no connection on first launch). Its copy lives in mobile/www (git-
// ignored), with the site's address filled in so its buttons lead back to the site.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import config from "../capacitor.config";

const site = config.server?.url;
if (!site || !config.webDir) throw new Error("capacitor.config.ts needs server.url and webDir");

const page = readFileSync("public/offline.html", "utf8").replace('<html lang="en">', `<html lang="en" data-home="${site}">`);
if (!page.includes("data-home=")) throw new Error("public/offline.html: <html lang=\"en\"> not found");

mkdirSync(config.webDir, { recursive: true });
// Capacitor wants an index.html; the shell never shows it, as it opens the site.
for (const name of ["index.html", "offline.html"]) writeFileSync(`${config.webDir}/${name}`, page);
console.log(`${config.webDir}: offline page for ${site}`);
