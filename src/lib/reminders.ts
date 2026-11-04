"use client";

// The daily reminder, in the app (MOBILE.md, "Reminders"): a notification at the
// learner's chosen time on each coming day they haven't practised yet. The phone
// schedules it (the shell's LocalNotifications plugin), so nothing goes through a
// server and there are no push keys. A week is scheduled at a time and topped up
// whenever the app opens or the learner finishes something. The setting lives on this
// device, like the notifications themselves.

import { nativePlugin } from "@/lib/platform";
import { createStore } from "@/lib/store";

type Permission = "granted" | "denied" | "prompt" | "prompt-with-rationale";
type LocalNotifications = {
  checkPermissions(): Promise<{ display: Permission }>;
  requestPermissions(): Promise<{ display: Permission }>;
  schedule(options: {
    notifications: { id: number; title: string; body: string; schedule: { at: Date } }[];
  }): Promise<unknown>;
  cancel(options: { notifications: { id: number }[] }): Promise<void>;
};

export type ReminderSetting = { on: boolean; time: string };

const STORAGE_KEY = "slovko:reminder";
export const DEFAULT_REMINDER: ReminderSetting = { on: false, time: "19:00" };

export const reminderStore = createStore<ReminderSetting>(
  DEFAULT_REMINDER,
  () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as ReminderSetting | null;
      return saved && typeof saved.on === "boolean" && /^\d\d:\d\d$/.test(saved.time) ? saved : DEFAULT_REMINDER;
    } catch {
      return DEFAULT_REMINDER;
    }
  },
  (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {}
  },
);

const plugin = () => nativePlugin<LocalNotifications>("LocalNotifications");

/** Whether this shell can remind: false in a browser and in shells without the plugin. */
export const remindersAvailable = () => plugin() !== null;

// One id a day, for the week scheduled ahead.
const DAYS = 7;
const IDS = Array.from({ length: DAYS }, (_, day) => 7100 + day);

/** Asks iOS for permission when it hasn't been asked yet: false when it's refused. */
export async function allowReminders(): Promise<boolean> {
  const p = plugin();
  if (!p) return false;
  let { display } = await p.checkPermissions();
  if (display !== "granted" && display !== "denied") ({ display } = await p.requestPermissions());
  return display === "granted";
}

/**
 * Schedules the coming week's reminders afresh, at the setting's time: none for today
 * once the learner has practised, or once the time has passed. `first` is the text of
 * the first one (it may mention the streak), `later` of the rest.
 */
export async function scheduleReminders(
  setting: ReminderSetting,
  { practisedToday, first, later }: { practisedToday: boolean; first: string; later: string },
) {
  const p = plugin();
  if (!p) return;
  await p.cancel({ notifications: IDS.map((id) => ({ id })) }).catch(() => {});
  if (!setting.on || (await p.checkPermissions()).display !== "granted") return;
  const [hours, minutes] = setting.time.split(":").map(Number);
  const now = new Date();
  const days = IDS.flatMap((id, day) => {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, hours, minutes);
    return at > now && !(day === 0 && practisedToday) ? [{ id, at }] : [];
  });
  await p
    .schedule({
      notifications: days.map(({ id, at }, i) => ({ id, title: "Slovko", body: i === 0 ? first : later, schedule: { at } })),
    })
    .catch(() => {});
}
