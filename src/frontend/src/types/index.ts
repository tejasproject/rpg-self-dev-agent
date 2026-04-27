export interface LevelUpRecord {
  level: number;
  timestamp: number;
  levelTitle: string;
}

export interface CharacterProfile {
  currentLevel: number;
  currentXP: number;
  totalXPEarned: number;
  levelTitle: string;
  rankTitle: string;
  xpForNextRank: bigint;
  rankProgress: number;
  levelUpHistory: LevelUpRecord[];
}

export interface AddXPResult {
  newXP: number;
  newLevel: number;
  leveledUp: boolean;
  levelTitle: string;
  rankTitle: string;
}

// ─── User Profile ─────────────────────────────────────────────────────────────

export interface UserProfile {
  name: string;
  weightKg: number;
  heightCm: number;
  createdAt: bigint;
  updatedAt: bigint;
}

// ─── Activity Config ──────────────────────────────────────────────────────────

export type ActivityCategory =
  | "physical"
  | "mental"
  | "learning"
  | "recreation";

export interface ActivityConfig {
  id: string;
  name: string;
  category: ActivityCategory;
  xpReward: bigint;
  isCustom: boolean;
  createdAt: bigint;
}

// ─── Activity Log ─────────────────────────────────────────────────────────────

export interface ActivityLog {
  id: string;
  activityId: string;
  activityName: string;
  category: ActivityCategory;
  value: [] | [string]; // Motoko optional
  xpEarned: bigint;
  timestamp: bigint;
}

// ─── Legacy types (kept for backward compat) ──────────────────────────────────

export interface WorkoutLog {
  id: string;
  workoutType: string;
  durationMinutes: number;
  setsReps: string | null;
  notes: string | null;
  xpEarned: number;
  timestamp: number;
}

export interface MartialArtsLog {
  id: string;
  style: string;
  techniquesPracticed: string;
  sparringRounds: number;
  durationMinutes: number;
  notes: string | null;
  xpEarned: number;
  timestamp: number;
}

export interface Habit {
  id: string;
  name: string;
  frequency: "daily" | "weekly";
  xpReward: number;
  createdAt: number;
  isActive: boolean;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  completedAt: number;
  xpEarned: number;
  streakAtCompletion: number;
}

export interface CompleteHabitResult {
  completion: HabitCompletion;
  newStreak: number;
  xpEarned: number;
  leveledUp: boolean;
}

export interface HabitWithStats {
  habit: Habit;
  currentStreak: number;
  lastCompleted: number | null;
  completedToday: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  category: "workout" | "martialArts" | "habit";
  reminderTime: number;
  isEnabled: boolean;
  createdAt: number;
}

export interface DailyXPStat {
  date: string;
  xpEarned: number;
}

export interface ActivityEntry {
  activityType: string;
  title: string;
  xpEarned: number;
  timestamp: number;
}

export interface HabitStreakStat {
  habitId: string;
  habitName: string;
  currentStreak: number;
  longestStreak: number;
  lastCompleted: number | null;
}
