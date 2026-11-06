"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { PointerEvent } from "react";
import { useApp } from "@/components/app-provider";
import { CoursePage } from "@/components/course-page";
import { keptPathScroll } from "@/components/course-path";
import { LearnFrame } from "@/components/learn-frame";
import { courseOpen, courses, type CourseId } from "@/lib/course/courses";
import type { UnitOutline } from "@/lib/course/types";
import type { Locale } from "@/lib/i18n";
import type { ExamSummary } from "@/lib/model-test/types";

/** Sent on window while a swipe drags a course in, for the tabs' underline (course-tabs.tsx). */
export const COURSE_SWIPE = "slovko:course-swipe";
/** `to`: the tab being swiped to (null: none); `progress`: 0 to 1; `settle`: easing to where it ends. */
export type CourseSwipeDetail = { to: string | null; progress: number; settle?: boolean };

const announce = (detail: CourseSwipeDetail) => window.dispatchEvent(new CustomEvent(COURSE_SWIPE, { detail }));

type PathData = { outlines: Record<Locale, UnitOutline[]>; exams: ExamSummary[] };

// What a course's path is drawn from, fetched once a tab (api/course-path).
const fetched = new Map<CourseId, Promise<PathData | null>>();
function loadPath(id: CourseId): Promise<PathData | null> {
  let pending = fetched.get(id);
  if (!pending) {
    pending = fetch(`/api/course-path/${id}`)
      .then((res) => (res.ok ? (res.json() as Promise<PathData>) : null))
      .catch(() => null);
    void pending.then((data) => data || fetched.delete(id));
    fetched.set(id, pending);
  }
  return pending;
}

// A touch screen without the side column (lg): phones, and tablets held upright.
const TOUCH = "(pointer: coarse) and (max-width: 63.99rem)";
const touchScreen = () => matchMedia(TOUCH).matches;
const onTouchChange = (listener: () => void) => {
  const query = matchMedia(TOUCH);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};

/**
 * Where a touch began on something whose sideways drag is its own, inside `within`: typing,
 * a dialog, a strip that scrolls.
 */
function claimed(target: Element | null, within: Element): boolean {
  if (!target?.closest) return true;
  const own = target.closest("input, textarea, select, [contenteditable='true'], dialog, [role='dialog'], [data-no-swipe]");
  if (own && own !== within) return true;
  for (let el: Element | null = target; el && el !== within; el = el.parentElement) {
    if (el.scrollWidth <= el.clientWidth + 1) continue;
    const { overflowX } = getComputedStyle(el);
    if (overflowX === "auto" || overflowX === "scroll") return true;
  }
  return false;
}

type Side = { el: HTMLElement | null; y: number };
type Drag = {
  id: number;
  x: number;
  y: number;
  locked: boolean;
  dx: number;
  width: number;
  samples: { x: number; at: number }[];
  prev: Side;
  next: Side;
};

type FrameProps = Omit<React.ComponentProps<typeof LearnFrame>, "children" | "path">;

/** Puts the page and the courses beside it back where they rest, the courses out of sight. */
function rest(els: (HTMLElement | null)[], layer: HTMLElement | null) {
  for (const el of els) {
    if (!el) continue;
    el.style.transition = "";
    el.style.transform = "";
    el.style.willChange = "";
  }
  if (layer) layer.style.visibility = "hidden";
}

/**
 * On a touch screen without the side column, a sideways swipe on a course's path switches to
 * the course beside it, in the tabs' order, in a browser and in the app alike: the path
 * follows the finger and the next course slides in beside it, at the place it was left,
 * drawn beforehand from api/course-path once the path is in. Past a third of the screen, or
 * flicked, it goes there (the address changes, and the course's own page takes over at that
 * same place); short of it, it springs back. Courses this viewer can open only; the tabs
 * after them (driving, resources) are tapped. Not from the screen's edges (the browser's own
 * swipes), nor from a text box, a dialog or a strip that scrolls sideways.
 */
export function CourseSwipe({ frame, children }: { frame: FrameProps; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, dev, staff } = useApp();
  const touch = useSyncExternalStore(onTouchChange, touchScreen, () => false);
  const order = courses.filter((c) => courseOpen(c, { dev, staff }));
  const at = order.findIndex((c) => c.path === pathname);
  const on = touch && at >= 0;
  const prev = on ? order[at - 1] : undefined;
  const next = on ? order[at + 1] : undefined;

  const [data, setData] = useState<Partial<Record<CourseId, PathData>>>({});
  const prevId = prev?.id;
  const nextId = next?.id;
  // The courses beside this one, fetched once the path is in.
  useEffect(() => {
    if (!on || !ready) return;
    let live = true;
    const timer = setTimeout(() => {
      for (const id of [prevId, nextId]) {
        if (id) void loadPath(id).then((got) => live && got && setData((have) => (have[id] ? have : { ...have, [id]: got })));
      }
    }, 500);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [on, ready, prevId, nextId]);

  const current = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const prevEl = useRef<HTMLDivElement>(null);
  const nextEl = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  // Easing towards a course after letting go: the page waits for it to open.
  const leaving = useRef(false);
  const quietUntil = useRef(0);

  const reset = () => rest([current.current, prevEl.current, nextEl.current], layer.current);

  // The course swiped to is open: its own page has taken over at the place the preview was
  // at (useKeptScroll, which runs before this), so the slide's offsets go before it paints.
  useLayoutEffect(() => {
    leaving.current = false;
    drag.current = null;
    rest([current.current, prevEl.current, nextEl.current], layer.current);
    announce({ to: null, progress: 0 });
  }, [pathname]);

  const place = (d: Drag, shown: number) => {
    const { width } = d;
    if (current.current) current.current.style.transform = shown ? `translate3d(${shown}px,0,0)` : "";
    if (d.prev.el) d.prev.el.style.transform = `translate3d(${shown - width}px,${d.prev.y}px,0)`;
    if (d.next.el) d.next.el.style.transform = `translate3d(${shown + width}px,${d.next.y}px,0)`;
  };

  // How far the page follows the finger: all the way towards a course, a little (and less and
  // less) where there's none.
  const follow = (d: Drag) => {
    const target = d.dx < 0 ? next : prev;
    if (target) return Math.max(-d.width, Math.min(d.width, d.dx));
    return Math.sign(d.dx) * Math.min(60, Math.abs(d.dx) * 0.25);
  };

  const lock = (d: Drag) => {
    d.locked = true;
    d.width = window.innerWidth;
    const box = current.current!.getBoundingClientRect();
    const top = box.top + window.scrollY;
    const room = document.documentElement.scrollHeight - box.height - window.innerHeight;
    // Each neighbour's top on the screen: where it was left, as its own page will put it.
    const side = (el: HTMLElement | null, id: CourseId | undefined): Side => {
      if (!el || !id) return { el: null, y: 0 };
      const course = order.find((c) => c.id === id)!;
      const kept = Math.min(keptPathScroll(course), Math.max(0, room + el.offsetHeight));
      return { el, y: top - kept };
    };
    d.prev = side(prevEl.current, prevId);
    d.next = side(nextEl.current, nextId);
    for (const el of [current.current, d.prev.el, d.next.el]) if (el) el.style.willChange = "transform";
    if (layer.current) layer.current.style.visibility = "visible";
  };

  const end = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.locked) return;
    quietUntil.current = performance.now() + 400;
    const shown = follow(d);
    const target = d.dx < 0 ? next : prev;
    // The finger's speed over its last tenth of a second, in px/ms.
    const recent = d.samples.filter((s) => s.at > performance.now() - 100);
    const speed = recent.length > 1 ? (recent.at(-1)!.x - recent[0].x) / Math.max(1, recent.at(-1)!.at - recent[0].at) : 0;
    const go =
      !cancelled &&
      !!target &&
      (Math.abs(shown) > d.width / 3 || (Math.abs(speed) > 0.35 && Math.sign(speed) === Math.sign(d.dx) && Math.abs(shown) > 24));
    const to = go ? (d.dx < 0 ? -d.width : d.width) : 0;
    const ms = 240;
    for (const el of [current.current, d.prev.el, d.next.el]) {
      if (el) el.style.transition = `transform ${ms}ms cubic-bezier(0.2, 0.8, 0.2, 1)`;
    }
    place(d, to);
    announce({ to: target?.path ?? null, progress: go ? 1 : 0, settle: true });
    leaving.current = go;
    window.setTimeout(() => {
      if (!go) {
        if (!drag.current) reset();
        announce({ to: null, progress: 0 });
        return;
      }
      router.push(target!.path, { scroll: false });
      // Should the course not open (offline, say), the page comes back rather than stay aside.
      window.setTimeout(() => {
        if (!leaving.current) return;
        leaving.current = false;
        reset();
        announce({ to: null, progress: 0 });
      }, 4000);
    }, ms);
  };

  // The same element on every /learn page, swiping or not, so the page in it never remounts.
  // data-no-swipe: the app's swipe back (swipe-back.tsx) leaves these sideways swipes alone.
  return (
    <>
      <div
        ref={current}
        data-no-swipe={on ? "" : undefined}
        className={on ? "overflow-x-clip" : undefined}
        style={on ? { touchAction: "pan-y pinch-zoom" } : undefined}
        onPointerDown={(e) => {
          if (!on || e.pointerType !== "touch" || !e.isPrimary || leaving.current) return;
          const edge = 16;
          if (e.clientX < edge || e.clientX > window.innerWidth - edge || claimed(e.target as Element, e.currentTarget)) return;
          const none = { el: null, y: 0 };
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, locked: false, dx: 0, width: 0, samples: [], prev: none, next: none };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || e.pointerId !== d.id) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (!d.locked) {
            // Up or down first: the page scrolls, and this isn't a swipe.
            if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
              drag.current = null;
              return;
            }
            if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {}
            lock(d);
          }
          d.dx = dx;
          d.samples.push({ x: e.clientX, at: performance.now() });
          if (d.samples.length > 8) d.samples.shift();
          const shown = follow(d);
          place(d, shown);
          const target = dx < 0 ? next : prev;
          announce({ to: target?.path ?? null, progress: target ? Math.abs(shown) / d.width : 0 });
        }}
        onPointerUp={(e) => end(e, false)}
        onPointerCancel={(e) => end(e, true)}
        // A lesson's circle under a finger that swiped isn't opened by it.
        onClickCapture={(e) => {
          if (performance.now() < quietUntil.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {children}
      </div>
      {/* The courses beside this one, out of sight until a swipe slides one in. */}
      {on && (prev || next) && (
        <div
          ref={layer}
          aria-hidden
          inert
          className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
          style={{ visibility: "hidden" }}
        >
          {[prev, next].map((course, i) => {
            const got = course && data[course.id];
            if (!course || !got) return null;
            return (
              <div key={course.id} ref={i === 0 ? prevEl : nextEl} className="absolute inset-x-0 top-0">
                <LearnFrame {...frame} path={course.path}>
                  <CoursePage course={course.id} outlines={got.outlines} exams={got.exams} preview />
                </LearnFrame>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
