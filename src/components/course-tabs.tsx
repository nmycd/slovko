"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { COURSE_SWIPE, type CourseSwipeDetail } from "@/components/course-swipe";
import { useApp } from "@/components/app-provider";
import { useInApp } from "@/lib/app-screens";
import { courses } from "@/lib/course/courses";
import type { MessageKey } from "@/lib/i18n";

/** `level`: a CEFR code shown before the label (the label is then its standard name). */
type Tab = { href: string; label: MessageKey; level?: string; soon?: boolean };

const others: Tab[] = [
  { href: "/learn/driving", label: "courses.driving", soon: true },
  { href: "/learn/resources", label: "courses.resources" },
];

/**
 * Course switcher at the top of /learn. Scrolls sideways on narrow screens, where it also
 * stays at the top under the header: a sideways swipe on a path switches course
 * (course-swipe.tsx), and the underline sliding along with the finger says to which.
 */
export function CourseTabs() {
  const pathname = usePathname();
  const { t } = useApp();
  const inApp = useInApp();
  const list = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const tabs: Tab[] = [
    // The courses (lib/course/courses): "soon" until launched, though early access
    // (`Course.earlyAccess`) already plays them.
    ...courses.map((c) => ({ href: c.path, level: c.level, label: `courses.${c.id}` as const, soon: !c.launched })),
    ...others,
  ];

  // On a phone the current tab can sit past the right edge: bring it into view.
  useEffect(() => {
    const current = list.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (current && list.current) {
      list.current.scrollLeft = current.offsetLeft - list.current.clientWidth / 2 + current.offsetWidth / 2;
    }
  }, [pathname]);

  // Its height while it sticks (on narrow screens), for what scrolls to just below it: a
  // unit's banner, the mock exams (course-path's scroll margins).
  const measure = useCallback((nav: HTMLElement | null) => {
    if (!nav) return;
    const root = document.documentElement;
    const set = () =>
      root.style.setProperty("--course-tabs", getComputedStyle(nav).position === "sticky" ? `${nav.offsetHeight}px` : "0px");
    set();
    const observer = new ResizeObserver(set);
    observer.observe(nav);
    const wide = window.matchMedia("(min-width: 64rem)");
    wide.addEventListener("change", set);
    return () => {
      observer.disconnect();
      wide.removeEventListener("change", set);
      root.style.setProperty("--course-tabs", "0px");
    };
  }, []);

  // While a swipe drags the next course in, the underline slides from this tab to its tab
  // by as much as the finger has gone.
  useEffect(() => {
    const onSwipe = (e: Event) => {
      const { to, progress } = (e as CustomEvent<CourseSwipeDetail>).detail;
      const ul = list.current;
      const line = bar.current;
      const nav = ul?.parentElement;
      if (!ul || !line || !nav) return;
      const from = ul.querySelector<HTMLElement>('a[aria-current="page"]');
      const target = to ? ul.querySelector<HTMLElement>(`a[href="${to}"]`) : null;
      if (!from || !target || progress <= 0) {
        delete nav.dataset.swiping;
        line.style.display = "none";
        return;
      }
      const p = Math.min(1, progress);
      nav.dataset.swiping = "";
      line.style.display = "block";
      line.style.left = `${from.offsetLeft + (target.offsetLeft - from.offsetLeft) * p}px`;
      line.style.width = `${from.offsetWidth + (target.offsetWidth - from.offsetWidth) * p}px`;
    };
    window.addEventListener(COURSE_SWIPE, onSwipe);
    return () => window.removeEventListener(COURSE_SWIPE, onSwipe);
  }, []);

  // The app's Review and Practice tabs are screens of their own, not a course's.
  if (inApp && (pathname === "/learn/review" || pathname === "/learn/practice")) return null;

  return (
    <nav
      ref={measure}
      aria-label={t("courses.label")}
      className="group z-[15] border-b border-border bg-bg max-lg:sticky max-lg:top-[calc(var(--safe-top,0px)+var(--site-header,0px))]"
    >
      <ul ref={list} className="relative mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <li key={tab.href} className="shrink-0">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-baseline gap-1.5 border-b-2 px-3 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? "border-brand text-brand group-data-[swiping]:border-transparent"
                    : "border-transparent text-muted hover:text-text"
                }`}
              >
                {tab.level && <span>{tab.level}</span>}
                <span className={tab.level ? "font-normal" : undefined}>{t(tab.label)}</span>
                {tab.soon && <span className="text-xs font-normal text-muted">{t("courses.soon")}</span>}
              </Link>
            </li>
          );
        })}
        <span ref={bar} aria-hidden className="pointer-events-none absolute bottom-0 hidden h-0.5 bg-brand" />
      </ul>
    </nav>
  );
}
