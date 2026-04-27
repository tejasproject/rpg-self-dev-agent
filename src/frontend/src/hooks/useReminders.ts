import { useEffect, useRef } from "react";
import type { Reminder } from "../types";

/**
 * Schedules browser Notification API alerts for enabled reminders
 * whose time is in the future. Clears old timeouts on reminders change.
 */
export function useBrowserNotifications(reminders: Reminder[]) {
  const timeoutIds = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    // Clear previous timeouts
    for (const id of timeoutIds.current) clearTimeout(id);
    timeoutIds.current = [];

    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    const now = Date.now();
    for (const r of reminders) {
      if (!r.isEnabled) continue;
      const delay = r.reminderTime - now;
      if (delay <= 0) continue;

      const CATEGORY_LABELS: Record<Reminder["category"], string> = {
        workout: "Workout",
        martialArts: "Martial Arts",
        habit: "Habit",
      };

      const tid = setTimeout(() => {
        new Notification(`⏰ ${r.title}`, {
          body: `${CATEGORY_LABELS[r.category]} reminder`,
          icon: "/favicon.ico",
        });
      }, delay);
      timeoutIds.current.push(tid);
    }

    return () => {
      for (const id of timeoutIds.current) clearTimeout(id);
    };
  }, [reminders]);
}

/**
 * Returns reminders that have passed (reminderTime <= now) and are enabled.
 * Used to trigger in-app alert banners.
 */
export function useTriggeredReminders(reminders: Reminder[]): Reminder[] {
  const now = Date.now();
  return reminders.filter((r) => r.isEnabled && r.reminderTime <= now);
}
