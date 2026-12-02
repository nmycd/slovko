"use client";

import type { AuthChangeEvent, SupabaseClient, User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { enterAccount, inAccount, leaveAccount } from "@/lib/account";
import { connectAnalytics, disconnectAnalytics, logBacklog } from "@/lib/analytics";
import { useInApp } from "@/lib/app-screens";
import { connectAppStore } from "@/lib/app-store";
import { isCourseId, type CourseId } from "@/lib/course/courses";
import { everyoneTests } from "@/lib/env";
import { defaultLocale, isLocale, translator, type Locale, type Translate } from "@/lib/i18n";
import { localeStore, savedLocale } from "@/lib/i18n/locale-store";
import { forgetMisses } from "@/lib/misses";
import {
  EMPTY_PROGRESS,
  GUEST_PROGRESS_KEY,
  clockStore,
  dayOf,
  liveStreak,
  progressStore,
  readCarried,
  withCarried,
  withCompletedLesson,
  withXp,
  type CarriedProgress,
  type Progress,
} from "@/lib/progress-store";
import { connectReviewAccount, disconnectReviewAccount } from "@/lib/review/store";
import { getSupabaseBrowser } from "@/lib/supabase/client";

// Learner state (XP, streak, completed lessons, native language) lives on
// the device so guests can play right away (A1's unit 1, lib/course/courses). When signed
// in, it is merged with the account on login, and every change is written to Supabase.
// A guest's progress also rides along with their sign-up, in the new account's metadata
// (login-form), for a confirmation link opened in another browser: the first sign-in
// anywhere merges it in, then clears it.

/**
 * `courses`: the courses the account bought on their own and still has (not refunded).
 * `appStore`: its Premium is an App Store subscription (managed there, not in Stripe's portal).
 */
type Profile = { is_premium: boolean; display_name: string | null; courses: CourseId[]; appStore: boolean };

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
   * every signed-in account during the tester phase (`everyoneTests`), except in the app.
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
      followSession(supabase, event, session?.user ?? null, setProfile);
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // The tester phase gives every signed-in account Premium and dev mode outside the app
  // (lib/env). In the app App Review signs in too, and should meet the app as it ships:
  // the store and its In-App Purchases (TestFlight testers buy there for free, in Apple's
  // sandbox).
  const inApp = useInApp();
  const tester = everyoneTests && user !== null && !inApp;
  const staff = user?.app_metadata?.dev === true;
  const isPremium = tester || (profile?.is_premium ?? false);

  // The App Store's purchases belong to the account signed in (lib/app-store; the app only).
  const userId = user?.id ?? null;
  useEffect(() => {
    if (inApp) void connectAppStore(userId);
  }, [inApp, userId]);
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
      const userId = user.id;
      const [{ data }, courses, appStore] = await Promise.all([
        supabase.from("profiles").select("is_premium, display_name").eq("id", userId).single(),
        ownedCourses(supabase),
        appStoreSubscribed(supabase),
      ]);
      // Not once that account has signed out: it would show as the next one's.
      if (data && inAccount(userId)) setProfile({ ...data, courses, appStore });
    },
    async signOut() {
      // This device only: Supabase's default signs the account out everywhere, so signing
      // out in a browser also signed out the app.
      await supabase?.auth.signOut({ scope: "local" });
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** The device forgets an account: its profile, progress, review cards, remembered misses and unsent answers. */
function forgetAccount(setProfile: (profile: Profile | null) => void) {
  setProfile(null);
  progressStore.set(EMPTY_PROGRESS);
  disconnectReviewAccount();
  forgetMisses();
  disconnectAnalytics();
}

/**
 * What a change of session does to the device's data: a sign-out clears it; a sign-in, or
 * a session found as the page loads, merges the device's progress with the account's and
 * loads the rest (`loadAccount`).
 */
function followSession(
  supabase: SupabaseClient,
  event: AuthChangeEvent,
  user: Pick<User, "id" | "user_metadata"> | null,
  setProfile: (profile: Profile | null) => void,
) {
  if (event === "SIGNED_OUT") {
    leaveAccount();
    forgetAccount(setProfile);
  }
  if (user && (event === "INITIAL_SESSION" || event === "SIGNED_IN")) {
    const userId = user.id;
    // Another account's data still on the device (its session ended without a sign-out
    // heard here, or this sign-in replaced it) is dropped, never merged into this one.
    if (enterAccount(userId)) forgetAccount(setProfile);
    // What the learner earned as a guest before signing up, if not merged yet (login-form).
    const carried = readCarried(user.user_metadata?.[GUEST_PROGRESS_KEY]);
    // Deferred: Supabase calls inside this callback can deadlock the auth lock.
    setTimeout(() => void loadAccount(supabase, userId, setProfile, carried), 0);
  }
}

/**
 * After a sign-in: merges the device's progress with the account's (and with what the
 * learner earned as a guest before signing up, `carried`), then loads its profile, language
 * and review cards. Every step waits on the network, and meanwhile the
 * learner may sign out, or another account sign in: after each wait nothing more is
 * written unless `userId` is still the account signed in (lib/account), or its data would
 * be left on a signed-out device and merge into the next account to sign in there.
 */
async function loadAccount(
  supabase: SupabaseClient,
  userId: string,
  setProfile: (profile: Profile) => void,
  carried: CarriedProgress | null,
) {
  if (!inAccount(userId)) return;
  connectAnalytics(supabase, userId);
  const [profile, courses, appStore] = await Promise.all([
    mergeAccountProgress(supabase, userId, carried),
    ownedCourses(supabase),
    appStoreSubscribed(supabase),
  ]);
  if (!inAccount(userId)) return;
  // Fall back to a free profile so nothing waits forever if the row is missing.
  setProfile({ is_premium: false, display_name: null, ...profile, courses, appStore });
  await syncLocale(supabase, userId, profile?.native_language);
  if (!inAccount(userId)) return;
  // The day's backlog is counted once the account's cards are in: not by a run that a
  // second sign-in event for the same account overtook.
  if ((await connectReviewAccount(supabase, userId)) && inAccount(userId)) logBacklog();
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

/**
 * Whether the account has a running App Store subscription: its rows in `subscriptions`
 * (its own only, by RLS) that the App Store sync wrote, `apple:` ids (lib/app-store-sync).
 */
async function appStoreSubscribed(supabase: SupabaseClient): Promise<boolean> {
  const { data, error } = await supabase.from("subscriptions").select("id, status").like("id", "apple:%");
  if (error) console.error("Loading subscriptions failed:", error.message);
  return (data ?? []).some((r) => r.status === "active" || r.status === "trialing");
}

/**
 * Loads the account's progress, merges it into the device's (with `carried`, a guest's
 * progress from the sign-up, first), and writes the result back. Once that's saved the
 * account's copy of `carried` goes: merging it again would change nothing, but it rides in
 * every session token until then.
 */
async function mergeAccountProgress(
  supabase: SupabaseClient,
  userId: string,
  carried: CarriedProgress | null,
): Promise<(Omit<Profile, "courses" | "appStore"> & { native_language: string | null }) | null> {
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
  // No profile row; or signed out (or replaced by another sign-in) while this loaded, when
  // the answer is no longer the device's to keep.
  if (!remote || !inAccount(userId)) return null;

  progressStore.set((device) => {
    const local = carried ? withCarried(device, carried) : device;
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
  const saved = await pushProgress(supabase, userId, merged, Object.keys(merged.completed));
  if (carried && saved && inAccount(userId)) {
    const { error } = await supabase.auth.updateUser({ data: { [GUEST_PROGRESS_KEY]: null } });
    if (error) console.error("Clearing the carried progress failed:", error.message);
  }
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

/** Writes progress to the account; false if any of it failed. */
async function pushProgress(supabase: SupabaseClient, userId: string, p: Progress, lessonIds: string[]): Promise<boolean> {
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
  return results.every((r) => !r.error);
}
