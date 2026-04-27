import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface WorkoutLog {
    id: ID;
    durationMinutes: bigint;
    notes?: string;
    timestamp: Timestamp;
    xpEarned: bigint;
    setsReps?: string;
    workoutType: string;
}
export interface DailyXPStat {
    date: string;
    xpEarned: bigint;
}
export interface ActivityLog {
    id: string;
    activityName: string;
    value?: string;
    activityId: string;
    timestamp: bigint;
    category: string;
    xpEarned: bigint;
}
export interface Habit {
    id: ID;
    xpReward: bigint;
    name: string;
    createdAt: Timestamp;
    isActive: boolean;
    frequency: HabitFrequency;
}
export interface HabitStreakStat {
    habitName: string;
    lastCompleted?: Timestamp;
    habitId: ID;
    longestStreak: bigint;
    currentStreak: bigint;
}
export interface MartialArtsLog {
    id: ID;
    style: string;
    durationMinutes: bigint;
    notes?: string;
    timestamp: Timestamp;
    sparringRounds: bigint;
    xpEarned: bigint;
    techniquesPracticed: string;
}
export type ID = string;
export interface AddXPResult {
    leveledUp: boolean;
    newLevel: bigint;
    newXP: bigint;
    rankTitle: string;
    levelTitle: string;
}
export type ProfileResult = {
    __kind__: "ok";
    ok: UserProfile;
} | {
    __kind__: "notFound";
    notFound: null;
};
export interface Reminder {
    id: ID;
    title: string;
    createdAt: Timestamp;
    isEnabled: boolean;
    reminderTime: Timestamp;
    category: ReminderCategory;
}
export interface LevelUpRecord {
    xp: bigint;
    level: bigint;
    timestamp: Timestamp;
}
export interface HabitWithStats {
    habit: Habit;
    completedToday: boolean;
    lastCompleted?: Timestamp;
    currentStreak: bigint;
}
export interface HabitCompletion {
    id: ID;
    completedAt: Timestamp;
    streakAtCompletion: bigint;
    habitId: ID;
    xpEarned: bigint;
}
export interface CompleteHabitResult {
    completion: HabitCompletion;
    leveledUp: boolean;
    xpEarned: bigint;
    newStreak: bigint;
}
export interface ActivityEntry {
    title: string;
    activityType: string;
    timestamp: Timestamp;
    xpEarned: bigint;
}
export interface CharacterProfile {
    levelUpHistory: Array<LevelUpRecord>;
    currentXP: bigint;
    rankProgress: number;
    currentLevel: bigint;
    totalXPEarned: bigint;
    xpForNextRank: bigint;
    rankTitle: string;
    levelTitle: string;
}
export interface UserProfile {
    heightCm: number;
    name: string;
    createdAt: bigint;
    updatedAt: bigint;
    weightKg: number;
}
export interface ActivityConfig {
    id: string;
    xpReward: bigint;
    name: string;
    createdAt: bigint;
    isCustom: boolean;
    category: string;
}
export enum HabitFrequency {
    daily = "daily",
    weekly = "weekly"
}
export enum ReminderCategory {
    habit = "habit",
    workout = "workout",
    martialArts = "martialArts"
}
export interface backendInterface {
    addXP(amount: bigint): Promise<AddXPResult>;
    completeHabit(habitId: string): Promise<CompleteHabitResult>;
    createHabit(name: string, frequency: HabitFrequency, xpReward: bigint): Promise<Habit>;
    createReminder(title: string, category: ReminderCategory, reminderTime: bigint): Promise<Reminder>;
    deleteActivityConfig(id: string): Promise<boolean>;
    deleteHabit(habitId: string): Promise<boolean>;
    deleteMartialArtsLog(id: string): Promise<boolean>;
    deleteReminder(id: string): Promise<boolean>;
    deleteWorkout(id: string): Promise<boolean>;
    getActivityConfigs(): Promise<Array<ActivityConfig>>;
    getActivityHistory(limit: bigint): Promise<Array<ActivityEntry>>;
    getActivityLogs(): Promise<Array<ActivityLog>>;
    getAllStreaks(): Promise<Array<HabitStreakStat>>;
    getCharacter(): Promise<CharacterProfile>;
    getDailyXPStats(days: bigint): Promise<Array<DailyXPStat>>;
    getHabitCompletions(habitId: string, limit: bigint): Promise<Array<HabitCompletion>>;
    getHabits(): Promise<Array<HabitWithStats>>;
    getMartialArtsLogs(limit: bigint): Promise<Array<MartialArtsLog>>;
    getProfile(): Promise<ProfileResult>;
    getReminders(): Promise<Array<Reminder>>;
    getTodayActivityLogs(): Promise<Array<ActivityLog>>;
    getWorkouts(limit: bigint): Promise<Array<WorkoutLog>>;
    logActivity(activityId: string, value: string | null): Promise<ActivityLog | null>;
    logMartialArts(style: string, techniquesPracticed: string, sparringRounds: bigint, durationMinutes: bigint, notes: string | null, xpEarned: bigint): Promise<MartialArtsLog>;
    logWorkout(workoutType: string, durationMinutes: bigint, setsReps: string | null, notes: string | null, xpEarned: bigint): Promise<WorkoutLog>;
    saveActivityConfig(name: string, category: string, xpReward: bigint, isCustom: boolean): Promise<ActivityConfig>;
    saveProfile(name: string, weightKg: number, heightCm: number): Promise<UserProfile>;
    updateActivityXP(id: string, xpReward: bigint): Promise<ActivityConfig | null>;
    updateReminder(id: string, reminderTime: bigint, isEnabled: boolean): Promise<Reminder | null>;
}
