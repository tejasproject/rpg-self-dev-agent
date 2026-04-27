import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Habit, Reminder } from "../types";

interface AppState {
  habits: Habit[];
  reminders: Reminder[];
  setHabits: (habits: Habit[]) => void;
  addHabit: (habit: Habit) => void;
  removeHabit: (id: string) => void;
  setReminders: (reminders: Reminder[]) => void;
  addReminder: (reminder: Reminder) => void;
  removeReminder: (id: string) => void;
  toggleReminder: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      habits: [],
      reminders: [],

      setHabits: (habits) => set({ habits }),

      addHabit: (habit) =>
        set((state) => ({ habits: [...state.habits, habit] })),

      removeHabit: (id) =>
        set((state) => ({ habits: state.habits.filter((h) => h.id !== id) })),

      setReminders: (reminders) => set({ reminders }),

      addReminder: (reminder) =>
        set((state) => ({ reminders: [...state.reminders, reminder] })),

      removeReminder: (id) =>
        set((state) => ({
          reminders: state.reminders.filter((r) => r.id !== id),
        })),

      toggleReminder: (id) => {
        const { reminders } = get();
        set({
          reminders: reminders.map((r) =>
            r.id === id ? { ...r, isEnabled: !r.isEnabled } : r,
          ),
        });
      },
    }),
    { name: "rpg-app-store-v1" },
  ),
);
