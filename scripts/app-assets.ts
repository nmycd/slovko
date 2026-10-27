// Draws Slovko's app icons and launch screens from the logo (components/logo.tsx): a
// lichen circle with a serif S, and "slovko" beside it. The letters are Literata's
// (weight 500, as on the site), kept below as outlines so drawing needs no font.
//
//   npm run app:assets
//
// Writes the browser icons (src/app: icon.svg, favicon.ico, apple-icon.png), the web app
// manifest's icons (public/icons), the launch screens Safari shows for Slovko added to
// the home screen (public/splash, sizes in src/lib/launch-screens.ts) and, once the iOS
// project exists, its app icon and splash (ios/App/App/Assets.xcassets). Needs
// ImageMagick (`magick`). Rerun after changing the logo or the sizes.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { launchScreens, launchScreenSize } from "../src/lib/launch-screens";

// The site's colours (globals.css).
const BG = "#fbf8f1";
const LICHEN = "#b5bd68";
const BRAND = "#3e5a3e";

// Literata Medium, 1000 units to the em; y grows downwards from the baseline.
const glyphs: Record<string, { advance: number; left: number; right: number; d: string }> = {
  S: { advance: 603, left: 52, right: 550, d: "M319 14L319 14Q266 14 217.5-4Q169-22 137-51L137-51L122 6L71 6L52-211L114-218Q128-179 147.5-149Q167-119 192-99Q217-79 246.5-68.5Q276-58 310-58L310-58Q350-58 377.5-70.5Q405-83 419-107Q433-131 433-164L433-164Q433-199 418-223.5Q403-248 369-267Q335-286 279-304L279-304Q226-320 187.5-339.5Q149-359 123.5-383.5Q98-408 86-440.5Q74-473 74-515L74-515Q74-548 83.5-577.5Q93-607 111-632Q129-657 156-675.5Q183-694 218.5-704.5Q254-715 296-715L296-715Q340-715 379-701Q418-687 447-663L447-663L460-715L511-715L533-508L471-498Q455-552 430-585Q405-618 373-634Q341-650 301-650L301-650Q251-650 219.5-622.5Q188-595 188-548L188-548Q188-516 203-493.5Q218-471 251.5-453Q285-435 339-417L339-417Q393-399 433.5-379Q474-359 499.5-334Q525-309 537.5-277.5Q550-246 550-203L550-203Q550-154 532-114Q514-74 482.5-45Q451-16 409-1Q367 14 319 14Z" },
  s: { advance: 467, left: 47, right: 437, d: "M111 14L62 14L47-160L110-164Q124-127 144-101.5Q164-76 191-63.5Q218-51 250-51L250-51Q292-51 315.5-72Q339-93 339-129L339-129Q339-150 328.5-164Q318-178 292.5-189.5Q267-201 223-212L223-212Q183-223 151.5-236.5Q120-250 99-268Q78-286 67.5-310.5Q57-335 57-368L57-368Q57-416 79-450.5Q101-485 141.5-504Q182-523 236-523L236-523Q270-523 301-513Q332-503 351-489L351-489L359-523L409-523L422-358L358-363Q346-410 314-437Q282-464 240-464L240-464Q199-464 177-446.5Q155-429 155-397L155-397Q155-376 165-362Q175-348 200.5-337Q226-326 268-314L268-314Q312-302 344-288Q376-274 396.5-256Q417-238 427-213.5Q437-189 437-156L437-156Q437-105 413.5-66.5Q390-28 348-7Q306 14 251 14L251 14Q210 14 177 4.5Q144-5 122-21L122-21L111 14Z" },
  l: { advance: 343, left: 39, right: 319, d: "M319 0L39 0L39-55L91-64Q111-66 116.5-76Q122-86 122-114L122-114L122-635Q122-670 114.5-680.5Q107-691 80-695L80-695L39-702L45-760L224-766L236-755L236-111Q236-90 241-78.5Q246-67 267-63L267-63L319-54L319 0Z" },
  o: { advance: 598, left: 43, right: 555, d: "M294 14L294 14Q217 14 160-17Q103-48 73-106Q43-164 43-244L43-244Q43-332 75.5-394.5Q108-457 168-490Q228-523 310-523L310-523Q385-523 439.5-492.5Q494-462 524.5-405Q555-348 555-267L555-267Q555-181 523-117.5Q491-54 433-20Q375 14 294 14ZM308-55L308-55Q350-55 377-76.5Q404-98 418-140.5Q432-183 432-244L432-244Q432-296 422.5-335.5Q413-375 395-402Q377-429 351.5-442.5Q326-456 294-456L294-456Q253-456 224.5-436Q196-416 180.5-376Q165-336 165-274L165-274Q165-204 182-155.5Q199-107 231-81Q263-55 308-55Z" },
  v: { advance: 600, left: 11, right: 590, d: "M356 0L243 0L90-392Q84-410 79-420Q74-430 67-435.5Q60-441 46-444L46-444L11-452L21-509L274-509L274-455L229-448Q210-446 206.5-435Q203-424 212-399L212-399L321-98L326-98L433-392Q442-416 437.5-428.5Q433-441 410-446L410-446L368-455L379-509L590-509L590-454L554-446Q537-442 528.5-433.5Q520-425 508-393L508-393L356 0Z" },
  k: { advance: 628, left: 39, right: 634, d: "M534 10L534 10Q507 10 486.5 3.5Q466-3 446-19.5Q426-36 402-67L402-67L244-263L244-274L397-412Q410-424 410-435.5Q410-447 396-449L396-449L352-456L362-509L594-509L594-456L562-448Q547-445 530.5-436.5Q514-428 494-411L494-411L357-293L511-112Q529-90 545.5-78Q562-66 585-66L585-66Q591-66 599.5-68Q608-70 623-74L623-74L634-32Q615-13 588-1.5Q561 10 534 10ZM297 0L39 0L39-54L91-63Q110-66 116-75.5Q122-85 122-113L122-113L122-636Q122-670 114.5-681Q107-692 80-696L80-696L39-703L44-760L224-766L236-755L236-110Q236-86 241-76.5Q246-67 263-63L263-63L297-55L297 0Z" },
};
// The S's outline from its cap height down to the bottom of its curve.
const S_TOP = -715;
const S_BOTTOM = 14;

/** The S, centred on (cx, cy) and `height` tall. */
function letterS(cx: number, cy: number, height: number): string {
  const { left, right, d } = glyphs.S;
  const scale = height / (S_BOTTOM - S_TOP);
  const x = cx - ((left + right) / 2) * scale;
  const y = cy - ((S_TOP + S_BOTTOM) / 2) * scale;
  return `<path fill="${BRAND}" transform="translate(${x} ${y}) scale(${scale})" d="${d}"/>`;
}

const svg = (width: number, height: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;

/** App icon: the logo's circle filling the square (the system rounds the corners); the S also fits Android's maskable safe zone. */
const appIcon = (size: number) => svg(size, size, `<rect width="${size}" height="${size}" fill="${LICHEN}"/>${letterS(size / 2, size / 2, size * 0.52)}`);

/** Browser tab icon: the circle itself, its S a little larger than the header's so it reads at 16 pixels. */
const tabIcon = svg(64, 64, `<circle cx="32" cy="32" r="32" fill="${LICHEN}"/>${letterS(32, 32, 36)}`);

/**
 * Launch screen: the header's logo, centred on the page. `circle` is the circle's
 * diameter; the rest keeps the header's proportions (2.25rem circle, 0.5rem gap,
 * 1.5rem "slovko", tracked -0.025em).
 */
function launchScreen(width: number, height: number, circle: number): string {
  const word = "slovko";
  const fontSize = (circle * 1.5) / 2.25;
  const scale = fontSize / 1000;
  const tracking = -25;
  const gap = (circle * 0.5) / 2.25;
  let pen = 0;
  const pens = [...word].map((ch) => {
    const at = pen;
    pen += glyphs[ch].advance + tracking;
    return at;
  });
  const wordWidth = (pens[word.length - 1] + glyphs[word[word.length - 1]].right) * scale;
  const x0 = (width - (circle + gap + wordWidth)) / 2;
  const cy = height / 2;
  // The word sits where the header's line box puts it: baseline 0.29 circles below the middle.
  const baseline = cy + circle * 0.29;
  const letters = [...word]
    .map((ch, i) => `<path transform="translate(${x0 + circle + gap + pens[i] * scale} ${baseline}) scale(${scale})" d="${glyphs[ch].d}"/>`)
    .join("");
  return svg(
    width,
    height,
    `<rect width="${width}" height="${height}" fill="${BG}"/>` +
      `<circle cx="${x0 + circle / 2}" cy="${cy}" r="${circle / 2}" fill="${LICHEN}"/>${letterS(x0 + circle / 2, cy, circle * 0.364)}` +
      `<g fill="${BRAND}">${letters}</g>`,
  );
}

const work = mkdtempSync(join(tmpdir(), "slovko-assets-"));
let drawn = 0;

/**
 * Renders an SVG to an 8-bit PNG: `opaque` is plain RGB with no alpha channel (as App
 * Store icons must be), `flat` keeps 64 colours, plenty for a launch screen and a sixth the size.
 */
function png(source: string, target: string, kind: "alpha" | "opaque" | "flat" = "opaque") {
  const file = join(work, `${drawn++}.svg`);
  writeFileSync(file, source);
  mkdirSync(dirname(target), { recursive: true });
  const options = { alpha: [], opaque: ["-alpha", "off"], flat: ["-alpha", "off", "-colors", "64"] }[kind];
  const format = { alpha: "PNG32", opaque: "PNG24", flat: "PNG8" }[kind];
  execFileSync("magick", [file, ...options, "-depth", "8", "-strip", `${format}:${target}`]);
  console.log(target);
}

try {
  // Browser tab and home screen icons.
  writeFileSync("src/app/icon.svg", tabIcon + "\n");
  console.log("src/app/icon.svg");
  png(tabIcon.replace(/width="64" height="64"/, 'width="256" height="256"'), join(work, "tab.png"), "alpha");
  execFileSync("magick", [join(work, "tab.png"), "-define", "icon:auto-resize=48,32,16", "src/app/favicon.ico"]);
  console.log("src/app/favicon.ico");
  png(appIcon(180), "src/app/apple-icon.png");
  for (const size of [192, 512]) png(appIcon(size), `public/icons/icon-${size}.png`);

  // Safari's launch screens: a 56pt circle on phones, 80pt on iPads.
  for (const s of launchScreens) {
    const circle = (s.width >= 744 ? 80 : 56) * s.ratio;
    png(launchScreen(s.width * s.ratio, s.height * s.ratio, circle), `public/splash/${launchScreenSize(s)}.png`, "flat");
  }

  // The iOS shell (MOBILE.md): its icon, and the splash its launch storyboard fills the
  // screen with, cut from the middle of a 2732-pixel square (164 pixels is about 56pt on
  // a phone).
  const assets = "ios/App/App/Assets.xcassets";
  if (existsSync(assets)) {
    png(appIcon(1024), `${assets}/AppIcon.appiconset/AppIcon-512@2x.png`);
    for (const name of ["splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"]) {
      png(launchScreen(2732, 2732, 164), `${assets}/Splash.imageset/${name}`, "flat");
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
