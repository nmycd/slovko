"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { connectAnalytics, disconnectAnalytics, logBacklog } from "@/lib/analytics";
import { isCourseId, type CourseId } from "@/lib/course/courses";
import { everyoneTests } from "@/lib/env";
import { defaultLocale, isLocale, translator, type Locale, type Translate } from "@/lib/i18n";
import { localeStore, savedLocale } from "@/lib/i18n/locale-store";
import {
  EMPTY_PROGRESS,
  clockStore,
  dayOf,
  liveStreak,
  progressStore,
  withCompletedLesson,
  withXp,
  type Progress,
} from "@/lib/progress-store";
import { connectReviewAccount, disconnectReviewAccount } from "@/lib/review/store";
import { getSupabaseBrowser } from "@/lib/supabase/client";

// Learner state (XP, streak, completed lessons, native language) lives on
// the device so guests can play right away. When signed in, it is merged with
// the account on login, and every change is written to Supabase.

/** `courses`: the courses the account bought on their own and still has (not refunded). */
type Profile = { is_premium: boolean; display_name: string | null; courses: CourseId[] };

type AppState = {
  /** False during prerender and hydration; true once device state is available. */
  ready: boolean;
  user: User | null;
  profile: Profile | null;
  isPremium: boolean;
  /**
   * Whether `isPremium` is settled. False while a signed-in account's profile is still
   * loading, when `isPremium` is only a guess (false): anything that differs for
   * Premium waits for this rather than showing the free version first.
   */
  premiumKnown: boolean;
  /**
   * Whether a course's Premium units are open, with all Premium gives in it (playing
   * ahead, its grammar review): with Premium, or with the course bought on its own.
   * Settled with `premiumKnown`.
   */
  hasCourse: (course: CourseId) => boolean;
  /**
   * What the account has paid for, leaving out the tester phase's Premium: a subscription,
   * and courses bought on their own. The store goes by this for staff (lib/plans).
   */
  purchases: { premium: boolean; courses: CourseId[] };
  /**
   * Dev mode for lessons: every exercise can be opened and answered again. Set per
   * account as app_metadata.dev in Supabase (only the service role can write it), or for
   * every signed-in account during the tester phase (`everyoneTests`).
   */
  dev: boolean;
  /**
   * A real developer's account (app_metadata.dev), never a tester's: for what's kept from
   * testers too, such as a course before launch with `earlyAccess: "staff"` (lib/course/courses).
   */
  staff: boolean;
  authEnabled: boolean;
  /** True once we know whether someone is signed in (always true without auth). */
  authKnown: boolean;
  progress: Progress;
  streak: number;
  todayXp: number;
  /** The learner's native language: interface and course translations. */
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** Translates an interface string into `locale`. */
  t: Translate;
  completeLesson: (lessonId: string, score: number, xp: number) => void;
  /** XP for something other than a lesson (a review session). */
  earnXp: (xp: number) => void;
  /** Re-reads the profile, e.g. after a payment (the Stripe webhook updates it). */
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}

const noopSubscribe = () => () => {};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const supabase = getSupabaseBrowser();
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const progress = useSyncExternalStore(progressStore.subscribe, progressStore.get, () => EMPTY_PROGRESS);
  const now = useSyncExternalStore(clockStore.subscribe, clockStore.get, () => 0);
  const locale = useSyncExternalStore(localeStore.subscribe, localeStore.get, () => defaultLocale);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  // Track the auth session; on sign-in, merge device and account progress.
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setSessionChecked(true);
      if (event === "SIGNED_OUT") {
        setProfile(null);
        progressStore.set(EMPTY_PROGRESS);
        disconnectReviewAccount();
        disconnectAnalytics();
      }
      if (session?.user && (event === "INITIAL_SESSION" || event === "SIGNED_IN")) {
        const userId = session.user.id;
        // Deferred: Supabase calls inside this callback can deadlock the auth lock.
        setTimeout(async () => {
          connectAnalytics(supabase, userId);
          const [profile, courses] = await Promise.all([
            mergeAccountProgress(supabase, userId),
            ownedCourses(supabase),
          ]);
          // Fall back to a free profile so nothing waits forever if the row is missing.
          setProfile({ is_premium: false, display_name: null, ...profile, courses });
          await syncLocale(supabase, userId, profile?.native_language);
          await connectReviewAccount(supabase, userId);
          logBacklog();
        }, 0);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // The tester phase gives every signed-in account Premium and dev mode (lib/env).
  const tester = everyoneTests && user !== null;
  const staff = user?.app_metadata?.dev === true;
  const isPremium = tester || (profile?.is_premium ?? false);
  const purchases = { premium: profile?.is_premium ?? false, courses: profile?.courses ?? [] };

  const value: AppState = {
    ready,
    user,
    profile,
    isPremium,
    premiumKnown: (!supabase || sessionChecked) && (!user || profile !== null),
    hasCourse: (course) => isPremium || purchases.courses.includes(course),
    purchases,
    dev: tester || staff,
    staff,
    authEnabled: Boolean(supabase),
    authKnown: !supabase || sessionChecked,
    progress,
    locale,
    setLocale(next) {
      localeStore.set(next);
      if (supabase && user) {
        void supabase
          .from("profiles")
          .update({ native_language: next })
          .eq("id", user.id)
          .then(({ error }) => error && console.error("Saving language failed:", error.message));
      }
    },
    t: translator(locale),
    streak: liveStreak(progress, now),
    todayXp: progress.dailyXp.day === dayOf(now) ? progress.dailyXp.xp : 0,
    completeLesson(lessonId, score, xp) {
      clockStore.tick();
      progressStore.set((p) => withCompletedLesson(p, lessonId, score, xp, Date.now()));
      if (supabase && user) void pushProgress(supabase, user.id, progressStore.get(), [lessonId]);
    },
    earnXp(xp) {
      clockStore.tick();
      progressStore.set((p) => withXp(p, xp, Date.now()));
      if (supabase && user) void pushProgress(supabase, user.id, progressStore.get(), []);
    },
    async refreshProfile() {
      if (!supabase || !user) return;
      const [{ data }, courses] = await Promise.all([
        supabase.from("profiles").select("is_premium, display_name").eq("id", user.id).single(),
        ownedCourses(supabase),
      ]);
      if (data) setProfile({ ...data, courses });
    },
    async signOut() {
      // This device only: Supabase's default signs the account out everywhere, so signing
      // out in a browser also signed out the app.
      await supabase?.auth.signOut({ scope: "local" });
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * The account's language wins once it has one; a new account (e.g. Google
 * sign-up, which skips our sign-up form) takes the language picked on this device.
 */
async function syncLocale(supabase: SupabaseClient, userId: string, accountLocale: unknown) {
  if (isLocale(accountLocale)) {
    if (accountLocale !== localeStore.get()) localeStore.set(accountLocale);
    return;
  }
  const local = savedLocale() ?? localeStore.get();
  const { error } = await supabase.from("profiles").update({ native_language: local }).eq("id", userId);
  if (error) console.error("Saving language failed:", error.message);
}

/** The courses the signed-in account bought on their own and still has (its rows only, by RLS). */
async function ownedCourses(supabase: SupabaseClient): Promise<CourseId[]> {
  const { data, error } = await supabase.from("course_entitlements").select("course").is("revoked_at", null);
  if (error) console.error("Loading courses failed:", error.message);
  return [...new Set((data ?? []).map((r) => r.course as string))].filter(isCourseId);
}

/** Loads the account's progress, merges it into the device's, and writes the result back. */
async function mergeAccountProgress(
  supabase: SupabaseClient,
  userId: string,
): Promise<(Omit<Profile, "courses"> & { native_language: string | null }) | null> {
  const [{ data: remote }, { data: rows }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, xp, streak_count, streak_last_day, daily_goal, is_premium, native_language")
      .eq("id", userId)
      .single(),
    supabase
      .from("lesson_progress")
      .select("lesson_id, best_score, times_completed, first_completed_at, last_completed_at"),
  ]);
  if (!remote) return null;

  progressStore.set((local) => {
    const completed = { ...local.completed };
    for (const r of rows ?? []) {
      const mine = completed[r.lesson_id];
      const at = Math.max(mine?.at ?? 0, finishedAt(r));
      completed[r.lesson_id] = {
        best: Math.max(mine?.best ?? 0, r.best_score),
        count: Math.max(mine?.count ?? 0, r.times_completed),
        ...(at > 0 && { at }),
      };
    }
    const remoteNewer = (remote.streak_last_day ?? "") >= (local.streakLastDay ?? "");
    return {
      ...local,
      xp: Math.max(local.xp, remote.xp),
      streak: remoteNewer ? remote.streak_count : local.streak,
      streakLastDay: remoteNewer ? remote.streak_last_day : local.streakLastDay,
      dailyGoal: remote.daily_goal ?? local.dailyGoal,
      completed,
    };
  });
  const merged = progressStore.get();
  await pushProgress(supabase, userId, merged, Object.keys(merged.completed));
  return {
    is_premium: remote.is_premium,
    display_name: remote.display_name,
    native_language: remote.native_language,
  };
}

/**
 * Until 2026-10-17 every sign-in sync stamped all of a learner's lessons with that
 * moment, so `last_completed_at` from before then says nothing; `first_completed_at` is
 * never rewritten. When a lesson was last finished, as far as the server knows (0: unknown).
 */
const SYNC_STAMP_FIXED = Date.parse("2026-10-17T20:15:58Z");
function finishedAt(r: { first_completed_at: string | null; last_completed_at: string | null }): number {
  const first = r.first_completed_at ? Date.parse(r.first_completed_at) : 0;
  const last = r.last_completed_at ? Date.parse(r.last_completed_at) : 0;
  return Math.max(first, last > SYNC_STAMP_FIXED ? last : 0);
}

async function pushProgress(supabase: SupabaseClient, userId: string, p: Progress, lessonIds: string[]) {
  const now = new Date().toISOString();
  const row = (id: string) => ({
    user_id: userId,
    lesson_id: id,
    best_score: p.completed[id].best,
    times_completed: p.completed[id].count,
  });
  // A lesson's own finishing time, never the sync's. Lessons without one are sent apart,
  // with no time at all: a new row takes now, an existing one keeps its own.
  const timed = lessonIds.filter((id) => p.completed[id].at);
  const untimed = lessonIds.filter((id) => !p.completed[id].at);
  const results = await Promise.all([
    supabase
      .from("profiles")
      .update({ xp: p.xp, streak_count: p.streak, streak_last_day: p.streakLastDay, updated_at: now })
      .eq("id", userId),
    timed.length
      ? supabase
          .from("lesson_progress")
          .upsert(timed.map((id) => ({ ...row(id), last_completed_at: new Date(p.completed[id].at!).toISOString() })))
      : Promise.resolve({ error: null }),
    untimed.length
      ? supabase.from("lesson_progress").upsert(untimed.map(row))
      : Promise.resolve({ error: null }),
  ]);
  for (const r of results) if (r.error) console.error("Progress sync failed:", r.error.message);
}
