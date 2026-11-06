import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Literata, Noto_Sans_Georgian, Noto_Serif_Georgian, Onest } from "next/font/google";
import { AppProvider } from "@/components/app-provider";
import { ReminderScheduler } from "@/components/reminders";
import { ServiceWorker } from "@/components/service-worker";
import { ShellGate } from "@/components/shell-gate";
import { AppNudge } from "@/components/app-nudge";
import { AppViewport } from "@/components/app-viewport";
import { ScrollTaps } from "@/components/scroll-taps";
import { SwipeBack } from "@/components/swipe-back";
import { launchScreenMedia, launchScreens, launchScreenUrl } from "@/lib/launch-screens";
import { APP_BOOT_SCRIPT, appStoreId } from "@/lib/platform";
import "./globals.css";
import { canonicalOrigin } from "@/lib/env";

// latin-ext covers Slovak letters like ľ, ĺ, ŕ, ď, ť, ň, ô (and Uzbek); cyrillic
// covers Ukrainian and Russian. Literata sets Slovak text and headings, Onest the
// interface.
const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
});
const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
});
// Typed Slovak answers: every letter the same width, so a hint's letter cells line up
// with whatever is typed. Only lessons use it, so it isn't preloaded on every page.
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
  preload: false,
});
// Neither has Georgian letters: Noto fills in for them (their font files cover
// only the Georgian range, so other pages never download them).
const notoSansGeorgian = Noto_Sans_Georgian({
  variable: "--font-sans-georgian",
  subsets: ["georgian"],
  preload: false,
});
const notoSerifGeorgian = Noto_Serif_Georgian({
  variable: "--font-serif-georgian",
  subsets: ["georgian"],
  preload: false,
});

const description =
  "A Slovak course from A1 to B1 for people living in Slovakia, explained in English, Ukrainian, Russian, Uzbek or Georgian, with native audio and speaking practice.";

export const metadata: Metadata = {
  // Canonical links (each public page sets its own) and Open Graph resolve against this.
  metadataBase: new URL(canonicalOrigin),
  title: { default: "Slovko · Learn Slovak", template: "%s · Slovko" },
  description,
  openGraph: { siteName: "Slovko", type: "website", title: "Slovko · Learn Slovak", description },
  // Added to the home screen from Safari: its name there, and a launch screen per device.
  appleWebApp: {
    capable: true,
    title: "Slovko",
    startupImage: launchScreens.map((s) => ({ url: launchScreenUrl(s), media: launchScreenMedia(s) })),
  },
  // Once the app is in the App Store, Safari on an iPhone or iPad shows its own banner for it
  // (MOBILE.md, "Getting the app").
  itunes: appStoreId() ? { appId: appStoreId()! } : null,
};

export const viewport: Viewport = {
  themeColor: "#fbf8f1",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${literata.variable} ${onest.variable} ${notoSansGeorgian.variable} ${notoSerifGeorgian.variable} ${plexMono.variable} h-full antialiased`}
      // The app's boot script marks <html> data-app before React starts.
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: APP_BOOT_SCRIPT }} />
        <AppProvider>
          {children}
          <ShellGate />
          <AppNudge />
          <ReminderScheduler />
        </AppProvider>
        <ServiceWorker />
        <AppViewport />
        <ScrollTaps />
        <SwipeBack />
      </body>
    </html>
  );
}
