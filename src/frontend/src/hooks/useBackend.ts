import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getLevelTitle,
  rankForXP,
  xpForLevel,
  xpProgressToNextRank,
} from "../store/characterStore";
import type {
  ActivityCategory,
  ActivityConfig,
  ActivityEntry,
  ActivityLog,
  AddXPResult,
  CharacterProfile,
  CompleteHabitResult,
  DailyXPStat,
  Habit,
  HabitCompletion,
  HabitStreakStat,
  HabitWithStats,
  MartialArtsLog,
  Reminder,
  UserProfile,
  WorkoutLog,
} from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const LS_PREFIX = "rpg-backend-";
function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function lsSet<T>(key: string, val: T): void {
  localStorage.setItem(LS_PREFIX + key, JSON.stringify(val));
}

// ─── Default activity configs ─────────────────────────────────────────────────

const DEFAULT_ACTIVITY_CONFIGS: ActivityConfig[] = [
  // Physical
  {
    id: "workout",
    name: "Workout",
    category: "physical",
    xpReward: BigInt(50),
    isCustom: false,
    createdAt: BigInt(0),
  },
  {
    id: "martial-arts",
    name: "Martial Arts",
    category: "physical",
    xpReward: BigInt(60),
    isCustom: false,
    createdAt: BigInt(0),
  },
  {
    id: "running",
    name: "Running",
    category: "physical",
    xpReward: BigInt(40),
    isCustom: false,
    createdAt: BigInt(0),
  },
  {
    id: "sports",
    name: "Sports",
    category: "physical",
    xpReward: BigInt(45),
    isCustom: false,
    createdAt: BigInt(0),
  },
  // Mental
  {
    id: "reading",
    name: "Reading",
    category: "mental",
    xpReward: BigInt(30),
    isCustom: false,
    createdAt: BigInt(0),
  },
  {
    id: "meditation",
    name: "Meditation",
    category: "mental",
    xpReward: BigInt(35),
    isCustom: false,
    createdAt: BigInt(0),
  },
  {
    id: "no-distraction",
    name: "No Distraction",
    category: "mental",
    xpReward: BigInt(40),
    isCustom: false,
    createdAt: BigInt(0),
  },
  {
    id: "diary-entry",
    name: "Diary Entry",
    category: "mental",
    xpReward: BigInt(25),
    isCustom: false,
    createdAt: BigInt(0),
  },
  // Learning
  {
    id: "chess",
    name: "Chess",
    category: "learning",
    xpReward: BigInt(35),
    isCustom: false,
    createdAt: BigInt(0),
  },
  {
    id: "knowledge",
    name: "Knowledge",
    category: "learning",
    xpReward: BigInt(30),
    isCustom: false,
    createdAt: BigInt(0),
  },
  {
    id: "public-speaking",
    name: "Public Speaking",
    category: "learning",
    xpReward: BigInt(50),
    isCustom: false,
    createdAt: BigInt(0),
  },
  // Recreation
  {
    id: "guitar",
    name: "Guitar",
    category: "recreation",
    xpReward: BigInt(30),
    isCustom: false,
    createdAt: BigInt(0),
  },
  {
    id: "drawing",
    name: "Drawing",
    category: "recreation",
    xpReward: BigInt(25),
    isCustom: false,
    createdAt: BigInt(0),
  },
];

function getActivityConfigs(): ActivityConfig[] {
  const stored = lsGet<ActivityConfig[] | null>("activityConfigs", null);
  return stored ?? DEFAULT_ACTIVITY_CONFIGS;
}

function buildCharacterFromXP(
  totalXPEarned: number,
  currentXP: number,
  currentLevel: number,
  levelTitle: string,
  levelUpHistory: CharacterProfile["levelUpHistory"],
): CharacterProfile {
  const rank = rankForXP(totalXPEarned);
  const progress = xpProgressToNextRank(totalXPEarned);
  return {
    currentLevel,
    currentXP,
    totalXPEarned,
    levelTitle,
    rankTitle: rank.title,
    xpForNextRank: BigInt(progress.needed),
    rankProgress: progress.percent,
    levelUpHistory,
  };
}

// ─── Character ────────────────────────────────────────────────────────────────

const DEFAULT_CHARACTER: CharacterProfile = buildCharacterFromXP(
  0,
  0,
  1,
  "Novice I",
  [],
);

export function useGetCharacter() {
  return useQuery<CharacterProfile>({
    queryKey: ["character"],
    queryFn: async () => {
      const stored = lsGet<CharacterProfile | null>("character", null);
      if (!stored) return DEFAULT_CHARACTER;
      // Back-fill rank fields if missing (upgrade from old saves)
      if (!stored.rankTitle) {
        return buildCharacterFromXP(
          stored.totalXPEarned,
          stored.currentXP,
          stored.currentLevel,
          stored.levelTitle,
          stored.levelUpHistory,
        );
      }
      return stored;
    },
    staleTime: 10_000,
  });
}

export function useAddXP() {
  const qc = useQueryClient();
  return useMutation<AddXPResult, Error, number>({
    mutationFn: async (xp: number) => {
      const char =
        lsGet<CharacterProfile | null>("character", null) ?? DEFAULT_CHARACTER;
      let newXP = char.currentXP + xp;
      let newLevel = char.currentLevel;
      let leveledUp = false;

      while (newXP >= xpForLevel(newLevel)) {
        newXP -= xpForLevel(newLevel);
        newLevel++;
        leveledUp = true;
      }

      const levelTitle = getLevelTitle(newLevel);
      const newTotal = char.totalXPEarned + xp;
      const updated = buildCharacterFromXP(
        newTotal,
        newXP,
        newLevel,
        levelTitle,
        char.levelUpHistory,
      );
      lsSet("character", updated);
      return {
        newXP,
        newLevel,
        leveledUp,
        levelTitle,
        rankTitle: updated.rankTitle,
      };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["character"] }),
  });
}

// ─── User Profile ─────────────────────────────────────────────────────────────

export function useGetProfile() {
  return useQuery<UserProfile | null>({
    queryKey: ["profile"],
    queryFn: async () => lsGet<UserProfile | null>("profile", null),
    staleTime: 30_000,
  });
}

export function useSaveProfile() {
  const qc = useQueryClient();
  return useMutation<
    UserProfile,
    Error,
    { name: string; weightKg: number; heightCm: number }
  >({
    mutationFn: async ({ name, weightKg, heightCm }) => {
      const now = BigInt(Date.now());
      const existing = lsGet<UserProfile | null>("profile", null);
      const profile: UserProfile = {
        name,
        weightKg,
        heightCm,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      lsSet("profile", profile);
      return profile;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

// ─── Activity Configs ─────────────────────────────────────────────────────────

export function useGetActivityConfigs() {
  return useQuery<ActivityConfig[]>({
    queryKey: ["activityConfigs"],
    queryFn: async () => getActivityConfigs(),
    staleTime: 10_000,
  });
}

export function useSaveActivityConfig() {
  const qc = useQueryClient();
  return useMutation<
    ActivityConfig,
    Error,
    {
      name: string;
      category: ActivityCategory;
      xpReward: bigint;
      isCustom: boolean;
    }
  >({
    mutationFn: async ({ name, category, xpReward, isCustom }) => {
      const config: ActivityConfig = {
        id: makeId(),
        name,
        category,
        xpReward,
        isCustom,
        createdAt: BigInt(Date.now()),
      };
      const all = getActivityConfigs();
      lsSet("activityConfigs", [...all, config]);
      return config;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["activityConfigs"] }),
  });
}

export function useUpdateActivityXP() {
  const qc = useQueryClient();
  return useMutation<void, Error, { id: string; xpReward: bigint }>({
    mutationFn: async ({ id, xpReward }) => {
      const all = getActivityConfigs();
      lsSet(
        "activityConfigs",
        all.map((a) => (a.id === id ? { ...a, xpReward } : a)),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["activityConfigs"] }),
  });
}

export function useDeleteActivityConfig() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      const all = getActivityConfigs();
      lsSet(
        "activityConfigs",
        all.filter((a) => a.id !== id),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["activityConfigs"] }),
  });
}

// ─── Activity Logs ────────────────────────────────────────────────────────────

export function useLogActivity() {
  const qc = useQueryClient();
  return useMutation<
    ActivityLog,
    Error,
    { activityId: string; value?: string }
  >({
    mutationFn: async ({ activityId, value }) => {
      const configs = getActivityConfigs();
      const config = configs.find((c) => c.id === activityId);
      if (!config) throw new Error("Activity config not found");
      const log: ActivityLog = {
        id: makeId(),
        activityId,
        activityName: config.name,
        category: config.category,
        value: value ? [value] : [],
        xpEarned: config.xpReward,
        timestamp: BigInt(Date.now()),
      };
      const all = lsGet<ActivityLog[]>("activityLogs", []);
      lsSet("activityLogs", [log, ...all]);
      return log;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["activityLogs"] });
      qc.invalidateQueries({ queryKey: ["todayActivityLogs"] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

export function useGetActivityLogs() {
  return useQuery<ActivityLog[]>({
    queryKey: ["activityLogs"],
    queryFn: async () => lsGet<ActivityLog[]>("activityLogs", []),
    staleTime: 5_000,
  });
}

export function useGetTodayActivityLogs() {
  return useQuery<ActivityLog[]>({
    queryKey: ["todayActivityLogs"],
    queryFn: async () => {
      const all = lsGet<ActivityLog[]>("activityLogs", []);
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayMs = todayStart.getTime();
      return all.filter((l) => Number(l.timestamp) >= todayMs);
    },
    staleTime: 3_000,
  });
}

// ─── Workouts (legacy) ────────────────────────────────────────────────────────

export function useGetWorkouts() {
  return useQuery<WorkoutLog[]>({
    queryKey: ["workouts"],
    queryFn: () => lsGet<WorkoutLog[]>("workouts", []),
    staleTime: 5_000,
  });
}

export function useLogWorkout() {
  const qc = useQueryClient();
  return useMutation<
    WorkoutLog,
    Error,
    Omit<WorkoutLog, "id" | "xpEarned" | "timestamp">
  >({
    mutationFn: async (data) => {
      const xpEarned = Math.floor(data.durationMinutes * 2.5);
      const entry: WorkoutLog = {
        id: makeId(),
        ...data,
        xpEarned,
        timestamp: Date.now(),
      };
      const all = lsGet<WorkoutLog[]>("workouts", []);
      lsSet("workouts", [entry, ...all]);
      return entry;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["workouts"] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

export function useDeleteWorkout() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      const all = lsGet<WorkoutLog[]>("workouts", []);
      lsSet(
        "workouts",
        all.filter((w) => w.id !== id),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workouts"] }),
  });
}

// ─── Martial Arts (legacy) ────────────────────────────────────────────────────

export function useGetMartialArtsLogs() {
  return useQuery<MartialArtsLog[]>({
    queryKey: ["martialArts"],
    queryFn: () => lsGet<MartialArtsLog[]>("martialArts", []),
    staleTime: 5_000,
  });
}

export function useLogMartialArts() {
  const qc = useQueryClient();
  return useMutation<
    MartialArtsLog,
    Error,
    Omit<MartialArtsLog, "id" | "xpEarned" | "timestamp">
  >({
    mutationFn: async (data) => {
      const xpEarned = Math.floor(
        data.durationMinutes * 3 + data.sparringRounds * 10,
      );
      const entry: MartialArtsLog = {
        id: makeId(),
        ...data,
        xpEarned,
        timestamp: Date.now(),
      };
      const all = lsGet<MartialArtsLog[]>("martialArts", []);
      lsSet("martialArts", [entry, ...all]);
      return entry;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["martialArts"] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

export function useDeleteMartialArtsLog() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      const all = lsGet<MartialArtsLog[]>("martialArts", []);
      lsSet(
        "martialArts",
        all.filter((m) => m.id !== id),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["martialArts"] }),
  });
}

// ─── Habits ───────────────────────────────────────────────────────────────────

export function useGetHabits() {
  return useQuery<HabitWithStats[]>({
    queryKey: ["habits"],
    queryFn: () => {
      const habits = lsGet<Habit[]>("habits", []);
      const completions = lsGet<HabitCompletion[]>("habitCompletions", []);
      const today = new Date().toDateString();
      return habits
        .filter((h) => h.isActive)
        .map((habit) => {
          const mine = completions.filter((c) => c.habitId === habit.id);
          mine.sort((a, b) => b.completedAt - a.completedAt);
          const lastCompleted = mine[0]?.completedAt ?? null;
          const completedToday = mine.some(
            (c) => new Date(c.completedAt).toDateString() === today,
          );
          return {
            habit,
            currentStreak: mine[0]?.streakAtCompletion ?? 0,
            lastCompleted,
            completedToday,
          };
        });
    },
    staleTime: 3_000,
  });
}

export function useCreateHabit() {
  const qc = useQueryClient();
  return useMutation<
    Habit,
    Error,
    Omit<Habit, "id" | "createdAt" | "isActive">
  >({
    mutationFn: async (data) => {
      const habit: Habit = {
        id: makeId(),
        ...data,
        createdAt: Date.now(),
        isActive: true,
      };
      const all = lsGet<Habit[]>("habits", []);
      lsSet("habits", [...all, habit]);
      return habit;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["habits"] }),
  });
}

export function useCompleteHabit() {
  const qc = useQueryClient();
  return useMutation<CompleteHabitResult, Error, string>({
    mutationFn: async (habitId) => {
      const habits = lsGet<Habit[]>("habits", []);
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) throw new Error("Habit not found");
      const completions = lsGet<HabitCompletion[]>("habitCompletions", []);
      const mine = completions.filter((c) => c.habitId === habitId);
      mine.sort((a, b) => b.completedAt - a.completedAt);
      const last = mine[0];
      let streak: number;
      if (!last) {
        streak = 1;
      } else {
        const windowMs =
          habit.frequency === "weekly"
            ? 7 * 24 * 60 * 60 * 1000
            : 24 * 60 * 60 * 1000;
        streak =
          Date.now() - last.completedAt > windowMs
            ? 1
            : last.streakAtCompletion + 1;
      }
      const completion: HabitCompletion = {
        id: makeId(),
        habitId,
        completedAt: Date.now(),
        xpEarned: habit.xpReward,
        streakAtCompletion: streak,
      };
      lsSet("habitCompletions", [...completions, completion]);
      return {
        completion,
        newStreak: streak,
        xpEarned: habit.xpReward,
        leveledUp: false,
      };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["habits"] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

export function useDeleteHabit() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      const all = lsGet<Habit[]>("habits", []);
      lsSet(
        "habits",
        all.map((h) => (h.id === id ? { ...h, isActive: false } : h)),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["habits"] }),
  });
}

// ─── Reminders ────────────────────────────────────────────────────────────────

export function useGetReminders() {
  return useQuery<Reminder[]>({
    queryKey: ["reminders"],
    queryFn: () => lsGet<Reminder[]>("reminders", []),
    staleTime: 5_000,
  });
}

export function useCreateReminder() {
  const qc = useQueryClient();
  return useMutation<Reminder, Error, Omit<Reminder, "id" | "createdAt">>({
    mutationFn: async (data) => {
      const r: Reminder = { id: makeId(), ...data, createdAt: Date.now() };
      const all = lsGet<Reminder[]>("reminders", []);
      lsSet("reminders", [...all, r]);
      return r;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reminders"] }),
  });
}

export function useDeleteReminder() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      const all = lsGet<Reminder[]>("reminders", []);
      lsSet(
        "reminders",
        all.filter((r) => r.id !== id),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reminders"] }),
  });
}

export function useToggleReminder() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      const all = lsGet<Reminder[]>("reminders", []);
      lsSet(
        "reminders",
        all.map((r) => (r.id === id ? { ...r, isEnabled: !r.isEnabled } : r)),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reminders"] }),
  });
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export function useGetDailyXP() {
  return useQuery<DailyXPStat[]>({
    queryKey: ["dailyXP"],
    queryFn: () => {
      const workouts = lsGet<WorkoutLog[]>("workouts", []);
      const martial = lsGet<MartialArtsLog[]>("martialArts", []);
      const completions = lsGet<HabitCompletion[]>("habitCompletions", []);
      const activityLogs = lsGet<ActivityLog[]>("activityLogs", []);
      const map = new Map<string, number>();
      const add = (ts: number, xp: number) => {
        const date = new Date(ts).toLocaleDateString("en-CA");
        map.set(date, (map.get(date) ?? 0) + xp);
      };
      for (const w of workouts) add(w.timestamp, w.xpEarned);
      for (const m of martial) add(m.timestamp, m.xpEarned);
      for (const c of completions) add(c.completedAt, c.xpEarned);
      for (const a of activityLogs)
        add(Number(a.timestamp), Number(a.xpEarned));
      return Array.from(map.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-14)
        .map(([date, xpEarned]) => ({ date, xpEarned }));
    },
  });
}

export function useGetRecentActivity() {
  return useQuery<ActivityEntry[]>({
    queryKey: ["activity"],
    queryFn: () => {
      const workouts = lsGet<WorkoutLog[]>("workouts", []).map((w) => ({
        activityType: "workout",
        title: `${w.workoutType} workout (${w.durationMinutes}min)`,
        xpEarned: w.xpEarned,
        timestamp: w.timestamp,
      }));
      const martial = lsGet<MartialArtsLog[]>("martialArts", []).map((m) => ({
        activityType: "martialArts",
        title: `${m.style} training (${m.durationMinutes}min)`,
        xpEarned: m.xpEarned,
        timestamp: m.timestamp,
      }));
      const habits = lsGet<HabitCompletion[]>("habitCompletions", []);
      const habitsList = lsGet<Habit[]>("habits", []);
      const habitEntries = habits.map((c) => {
        const h = habitsList.find((hh) => hh.id === c.habitId);
        return {
          activityType: "habit",
          title: `Habit: ${h?.name ?? "Unknown"}`,
          xpEarned: c.xpEarned,
          timestamp: c.completedAt,
        };
      });
      const activityLogs = lsGet<ActivityLog[]>("activityLogs", []).map(
        (a) => ({
          activityType: a.category,
          title: a.activityName + (a.value[0] ? ` — ${a.value[0]}` : ""),
          xpEarned: Number(a.xpEarned),
          timestamp: Number(a.timestamp),
        }),
      );
      return [...workouts, ...martial, ...habitEntries, ...activityLogs].sort(
        (a, b) => b.timestamp - a.timestamp,
      );
    },
    staleTime: 3_000,
  });
}

export function useGetHabitStreaks() {
  return useQuery<HabitStreakStat[]>({
    queryKey: ["habitStreaks"],
    queryFn: () => {
      const habits = lsGet<Habit[]>("habits", []).filter((h) => h.isActive);
      const completions = lsGet<HabitCompletion[]>("habitCompletions", []);
      return habits.map((habit) => {
        const mine = completions.filter((c) => c.habitId === habit.id);
        mine.sort((a, b) => b.completedAt - a.completedAt);
        const current = mine[0]?.streakAtCompletion ?? 0;
        const longest = mine.reduce(
          (max, c) => Math.max(max, c.streakAtCompletion),
          0,
        );
        return {
          habitId: habit.id,
          habitName: habit.name,
          currentStreak: current,
          longestStreak: longest,
          lastCompleted: mine[0]?.completedAt ?? null,
        };
      });
    },
  });
}
