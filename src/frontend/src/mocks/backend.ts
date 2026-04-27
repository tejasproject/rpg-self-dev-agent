import type { backendInterface } from "../backend";
import { HabitFrequency, ReminderCategory } from "../backend";

export const mockBackend: backendInterface = {
  addXP: async (_amount: bigint) => ({
    leveledUp: false,
    newLevel: BigInt(5),
    newXP: BigInt(1250),
    levelTitle: "Warrior",
    rankTitle: "Hustler I",
  }),

  completeHabit: async (_habitId: string) => ({
    completion: {
      id: "c1",
      completedAt: BigInt(Date.now()) * BigInt(1_000_000),
      streakAtCompletion: BigInt(3),
      habitId: "h1",
      xpEarned: BigInt(25),
    },
    leveledUp: false,
    xpEarned: BigInt(25),
    newStreak: BigInt(3),
  }),

  createHabit: async (name: string, frequency: HabitFrequency, xpReward: bigint) => ({
    id: "h_new",
    name,
    frequency,
    xpReward,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    isActive: true,
  }),

  createReminder: async (title: string, category: ReminderCategory, reminderTime: bigint) => ({
    id: "r_new",
    title,
    category,
    reminderTime,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    isEnabled: true,
  }),

  deleteHabit: async (_habitId: string) => true,

  deleteMartialArtsLog: async (_id: string) => true,

  deleteReminder: async (_id: string) => true,

  deleteWorkout: async (_id: string) => true,

  getActivityHistory: async (_limit: bigint) => [
    {
      title: "Morning Run",
      activityType: "workout",
      timestamp: BigInt(Date.now() - 3_600_000) * BigInt(1_000_000),
      xpEarned: BigInt(50),
    },
    {
      title: "BJJ Training",
      activityType: "martialArts",
      timestamp: BigInt(Date.now() - 7_200_000) * BigInt(1_000_000),
      xpEarned: BigInt(75),
    },
    {
      title: "Meditation",
      activityType: "habit",
      timestamp: BigInt(Date.now() - 10_800_000) * BigInt(1_000_000),
      xpEarned: BigInt(25),
    },
  ],

  getAllStreaks: async () => [
    {
      habitName: "Meditation",
      habitId: "h1",
      currentStreak: BigInt(7),
      longestStreak: BigInt(14),
      lastCompleted: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
    },
    {
      habitName: "Reading",
      habitId: "h2",
      currentStreak: BigInt(3),
      longestStreak: BigInt(10),
      lastCompleted: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
    },
  ],

  getCharacter: async () => ({
    currentLevel: BigInt(5),
    currentXP: BigInt(1250),
    totalXPEarned: BigInt(4750),
    levelTitle: "Warrior",
    rankTitle: "Hustler I",
    rankProgress: 0.45,
    xpForNextRank: BigInt(3200),
    levelUpHistory: [
      {
        level: BigInt(1),
        xp: BigInt(100),
        timestamp: BigInt(Date.now() - 30 * 86_400_000) * BigInt(1_000_000),
      },
      {
        level: BigInt(5),
        xp: BigInt(1000),
        timestamp: BigInt(Date.now() - 5 * 86_400_000) * BigInt(1_000_000),
      },
    ],
  }),

  getDailyXPStats: async (_days: bigint) => [
    { date: "2026-04-21", xpEarned: BigInt(120) },
    { date: "2026-04-22", xpEarned: BigInt(85) },
    { date: "2026-04-23", xpEarned: BigInt(200) },
    { date: "2026-04-24", xpEarned: BigInt(60) },
    { date: "2026-04-25", xpEarned: BigInt(150) },
    { date: "2026-04-26", xpEarned: BigInt(175) },
    { date: "2026-04-27", xpEarned: BigInt(90) },
  ],

  getHabitCompletions: async (_habitId: string, _limit: bigint) => [
    {
      id: "c1",
      habitId: "h1",
      completedAt: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
      streakAtCompletion: BigInt(7),
      xpEarned: BigInt(25),
    },
  ],

  getHabits: async () => [
    {
      habit: {
        id: "h1",
        name: "Meditation",
        frequency: HabitFrequency.daily,
        xpReward: BigInt(25),
        createdAt: BigInt(Date.now() - 30 * 86_400_000) * BigInt(1_000_000),
        isActive: true,
      },
      completedToday: true,
      currentStreak: BigInt(7),
      lastCompleted: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
    },
    {
      habit: {
        id: "h2",
        name: "Reading",
        frequency: HabitFrequency.daily,
        xpReward: BigInt(20),
        createdAt: BigInt(Date.now() - 20 * 86_400_000) * BigInt(1_000_000),
        isActive: true,
      },
      completedToday: false,
      currentStreak: BigInt(3),
      lastCompleted: BigInt(Date.now() - 2 * 86_400_000) * BigInt(1_000_000),
    },
    {
      habit: {
        id: "h3",
        name: "Cold Shower",
        frequency: HabitFrequency.daily,
        xpReward: BigInt(30),
        createdAt: BigInt(Date.now() - 10 * 86_400_000) * BigInt(1_000_000),
        isActive: true,
      },
      completedToday: false,
      currentStreak: BigInt(5),
      lastCompleted: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
    },
  ],

  getMartialArtsLogs: async (_limit: bigint) => [
    {
      id: "ma1",
      style: "Brazilian Jiu-Jitsu",
      techniquesPracticed: "Guard passes, arm bars, triangle chokes",
      sparringRounds: BigInt(5),
      durationMinutes: BigInt(90),
      notes: "Focused on submissions from guard",
      timestamp: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
      xpEarned: BigInt(75),
    },
    {
      id: "ma2",
      style: "Muay Thai",
      techniquesPracticed: "Teep, roundhouse kick, knee strikes",
      sparringRounds: BigInt(3),
      durationMinutes: BigInt(60),
      timestamp: BigInt(Date.now() - 3 * 86_400_000) * BigInt(1_000_000),
      xpEarned: BigInt(60),
    },
  ],

  getReminders: async () => [
    {
      id: "r1",
      title: "Morning Workout",
      category: ReminderCategory.workout,
      reminderTime: BigInt(Date.now() + 3_600_000) * BigInt(1_000_000),
      createdAt: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
      isEnabled: true,
    },
    {
      id: "r2",
      title: "BJJ Training",
      category: ReminderCategory.martialArts,
      reminderTime: BigInt(Date.now() + 7_200_000) * BigInt(1_000_000),
      createdAt: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
      isEnabled: true,
    },
  ],

  getWorkouts: async (_limit: bigint) => [
    {
      id: "w1",
      workoutType: "Strength Training",
      durationMinutes: BigInt(60),
      setsReps: "5x5 Squats, 4x8 Bench Press",
      notes: "Felt strong today",
      timestamp: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
      xpEarned: BigInt(50),
    },
    {
      id: "w2",
      workoutType: "Running",
      durationMinutes: BigInt(45),
      notes: "5km easy pace",
      timestamp: BigInt(Date.now() - 2 * 86_400_000) * BigInt(1_000_000),
      xpEarned: BigInt(40),
    },
  ],

  logMartialArts: async (style, techniquesPracticed, sparringRounds, durationMinutes, notes, xpEarned) => ({
    id: "ma_new",
    style,
    techniquesPracticed,
    sparringRounds,
    durationMinutes,
    notes: notes ?? undefined,
    timestamp: BigInt(Date.now()) * BigInt(1_000_000),
    xpEarned,
  }),

  logWorkout: async (workoutType, durationMinutes, setsReps, notes, xpEarned) => ({
    id: "w_new",
    workoutType,
    durationMinutes,
    setsReps: setsReps ?? undefined,
    notes: notes ?? undefined,
    timestamp: BigInt(Date.now()) * BigInt(1_000_000),
    xpEarned,
  }),

  updateReminder: async (_id, reminderTime, isEnabled) => ({
    id: "r1",
    title: "Morning Workout",
    category: ReminderCategory.workout,
    reminderTime,
    createdAt: BigInt(Date.now() - 86_400_000) * BigInt(1_000_000),
    isEnabled,
  }),

  getProfile: async () => ({
    __kind__: "notFound" as const,
    notFound: null,
  }),

  saveProfile: async (name, weightKg, heightCm) => ({
    name,
    weightKg,
    heightCm,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
  }),

  getActivityConfigs: async () => [
    { id: "ac1", name: "Workout", category: "Physical", xpReward: BigInt(30), isCustom: false, createdAt: BigInt(Date.now()) * BigInt(1_000_000) },
    { id: "ac2", name: "Meditation", category: "Mental", xpReward: BigInt(20), isCustom: false, createdAt: BigInt(Date.now()) * BigInt(1_000_000) },
    { id: "ac3", name: "Reading", category: "Mental", xpReward: BigInt(15), isCustom: false, createdAt: BigInt(Date.now()) * BigInt(1_000_000) },
  ],

  saveActivityConfig: async (name, category, xpReward, isCustom) => ({
    id: "ac_new",
    name,
    category,
    xpReward,
    isCustom,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
  }),

  deleteActivityConfig: async (_id) => true,

  updateActivityXP: async (_id, xpReward) => ({
    id: "ac1",
    name: "Workout",
    category: "Physical",
    xpReward,
    isCustom: false,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
  }),

  logActivity: async (activityId, value) => ({
    id: "al_new",
    activityId,
    activityName: "Activity",
    category: "Physical",
    value: value ?? undefined,
    timestamp: BigInt(Date.now()) * BigInt(1_000_000),
    xpEarned: BigInt(25),
  }),

  getActivityLogs: async () => [],

  getTodayActivityLogs: async () => [],
};
