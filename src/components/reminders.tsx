"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import {
  allowReminders,
  DEFAULT_REMINDER,
  reminderStore,
  remindersAvailable,
  scheduleReminders,
} from "@/lib/reminders";

const noopSubscribe = () => () => {};
const useReminder = () => useSyncExternalStore(reminderStore.subscribe, reminderStore.get, () => DEFAULT_REMINDER);

/**
 * Keeps the coming week's reminders scheduled (lib/reminders): again whenever the
 * setting, today's practice, the streak or the language changes. Nothing in a browser.
 */
export function ReminderScheduler() {
  const { ready, streak, todayXp, t } = useApp();
  const setting = useReminder();
  const practisedToday = todayXp > 0;
  const first = streak > 0 ? t("reminder.streak", { n: streak }) : t("reminder.nudge");
  const later = t("reminder.nudge");
  useEffect(() => {
    if (ready && remindersAvailable()) void scheduleReminders(setting, { practisedToday, first, later });
  }, [ready, setting, practisedToday, first, later]);
  return null;
}

/** The daily reminder's switch and time, on Profile in the app (MOBILE.md, "Reminders"). */
export function ReminderSettings() {
  const { t } = useApp();
  const available = useSyncExternalStore(noopSubscribe, remindersAvailable, () => false);
  const setting = useReminder();
  const [denied, setDenied] = useState(false);
  if (!available) return null;

  async function toggle(on: boolean) {
    if (on && !(await allowReminders())) {
      setDenied(true);
      return;
    }
    setDenied(false);
    reminderStore.set({ ...setting, on });
  }

  return (
    <div className="card mt-6 p-5">
      <label className="flex items-start justify-between gap-4">
        <span>
          <span className="block text-lg font-semibold">{t("reminder.title")}</span>
          <span className="mt-1 block text-muted">{t("reminder.body")}</span>
        </span>
        {/* `switch` draws iOS's own toggle (Safari 17.4 and later; a checkbox before). */}
        <input
          type="checkbox"
          role="switch"
          {...{ switch: "" }}
          checked={setting.on}
          onChange={(e) => void toggle(e.target.checked)}
          className="mt-1 size-6 shrink-0 accent-[var(--brand)]"
        />
      </label>
      {setting.on && (
        <label className="mt-4 flex items-center gap-3">
          <span className="font-semibold">{t("reminder.time")}</span>
          <input
            type="time"
            value={setting.time}
            onChange={(e) => e.target.value && reminderStore.set({ ...setting, time: e.target.value })}
            className="rounded-xl border-[1.5px] border-border-strong bg-bg px-3 py-2"
          />
        </label>
      )}
      {denied && <p className="mt-3 text-sm font-bold text-bad">{t("reminder.denied")}</p>}
    </div>
  );
}
