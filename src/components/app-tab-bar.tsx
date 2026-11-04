"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import { HomeIcon, PencilIcon, RepeatIcon, UserIcon } from "@/components/icons";
import { useInApp } from "@/lib/app-screens";
import { courses } from "@/lib/course/courses";
import type { MessageKey } from "@/lib/i18n";
import { createStore } from "@/lib/store";

// The course path the learner was last on, so Learn brings them back to it (A2, say),
// lessons in between included.
const lastPath = createStore("/learn");

type Tab = { href: string; label: MessageKey; icon: React.ReactNode; active: (path: string) => boolean };

/**
 * The app's bottom tabs, in place of the site's header links and footer (MOBILE.md,
 * "Differences"): the path, word review, extra practice with the dictionary, the
 * profile. Renders nothing in a browser.
 */
export function AppTabBar() {
  const pathname = usePathname();
  const inApp = useInApp();
  const { t } = useApp();
  const learnPath = useSyncExternalStore(lastPath.subscribe, lastPath.get, lastPath.get);
  useEffect(() => {
    if (courses.some((c) => c.path === pathname)) lastPath.set(pathname);
  }, [pathname]);
  // A bar pinned to the screen's bottom sits under the home indicator unless the page may
  // read the safe area, which it can only with viewport-fit=cover (the app only: browsers
  // keep their viewport). Next.js renders the viewport tag afresh on some navigations, so
  // it's added again whenever the head changes, and taken off again with the tabs: pages
  // without them (lessons) lay out as before.
  useEffect(() => {
    if (!inApp) return;
    const cover = () => {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
      if (meta && !meta.content.includes("viewport-fit")) meta.content += ", viewport-fit=cover";
    };
    cover();
    // A page shorter than the screen gets a viewport that already stops above the home
    // indicator, so the padding would count twice: every page is a little taller instead.
    document.body.style.minHeight = "calc(100vh + 1px)";
    const observer = new MutationObserver(cover);
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["content"] });
    return () => {
      observer.disconnect();
      document.body.style.minHeight = "";
      const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
      if (meta) meta.content = meta.content.replace(", viewport-fit=cover", "");
    };
  }, [inApp]);
  if (!inApp) return null;

  const tabs: Tab[] = [
    {
      href: learnPath,
      label: "tabs.learn",
      icon: <HomeIcon />,
      active: (p) => p.startsWith("/learn") && p !== "/learn/review" && p !== "/learn/practice",
    },
    { href: "/learn/review", label: "tabs.review", icon: <RepeatIcon />, active: (p) => p === "/learn/review" },
    { href: "/learn/practice", label: "tabs.practice", icon: <PencilIcon />, active: (p) => p === "/learn/practice" },
    {
      href: "/account",
      label: "tabs.profile",
      icon: <UserIcon />,
      active: (p) => ["/account", "/contact", "/pricing", "/login"].includes(p),
    },
  ];

  return (
    <>
      {/* Keeps the page's end clear of the fixed bar. */}
      <div aria-hidden className="h-[calc(4.5rem+env(safe-area-inset-bottom))] shrink-0" />
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-border bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className="mx-auto grid max-w-xl grid-cols-4">
          {tabs.map((tab) => {
            const active = tab.active(pathname);
            return (
              <li key={tab.label}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-xs font-semibold transition-colors ${
                    active ? "text-brand" : "text-muted"
                  }`}
                >
                  {tab.icon}
                  {t(tab.label)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
