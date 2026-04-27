import { createRoute } from "@tanstack/react-router";
import { Activity, Flame, TrendingUp, Trophy, Zap } from "lucide-react";
import { motion } from "motion/react";
import { ActivityHistory } from "../components/ActivityHistory";
import { StreaksList } from "../components/StreaksList";
import { XPChart } from "../components/XPChart";
import {
  useGetDailyXP,
  useGetHabitStreaks,
  useGetRecentActivity,
} from "../hooks/useBackend";
import { useCharacter } from "../hooks/useCharacter";
import { xpForLevel } from "../store/characterStore";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/stats",
  component: StatsPage,
});

// Extend daily XP to last 30 days by merging with empty-filled calendar
function useLast30DaysXP() {
  const { data: raw = [] } = useGetDailyXP();

  const today = new Date();
  const days: { date: string; xpEarned: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString("en-CA");
    const match = raw.find((r) => r.date === key);
    days.push({ date: key, xpEarned: match?.xpEarned ?? 0 });
  }
  // Only return days that have at least some XP (sparse chart is cleaner)
  const hasAnyData = days.some((d) => d.xpEarned > 0);
  return hasAnyData ? days.filter((d) => d.xpEarned > 0) : [];
}

const STAT_CARDS = [
  {
    id: "level",
    label: "Level",
    icon: Trophy,
    color: "text-[oklch(0.7_0.2_65)]",
    bg: "bg-[oklch(0.7_0.2_65)]/10",
  },
  {
    id: "totalXP",
    label: "Total XP",
    icon: Zap,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    id: "xpToNext",
    label: "XP to Next",
    icon: TrendingUp,
    color: "text-[oklch(0.6_0.22_220)]",
    bg: "bg-[oklch(0.6_0.22_220)]/10",
  },
  {
    id: "activities",
    label: "Activities",
    icon: Activity,
    color: "text-[oklch(0.65_0.22_145)]",
    bg: "bg-[oklch(0.65_0.22_145)]/10",
  },
];

function StatsPage() {
  const { character } = useCharacter();
  const chartData = useLast30DaysXP();
  const { data: streaks = [] } = useGetHabitStreaks();
  const { data: allActivity = [] } = useGetRecentActivity();

  const xpNeeded = xpForLevel(character.currentLevel);
  const xpProgress = Math.min((character.currentXP / xpNeeded) * 100, 100);
  const bestStreak = streaks.reduce((m, s) => Math.max(m, s.currentStreak), 0);

  const statValues: Record<string, string | number> = {
    level: character.currentLevel,
    totalXP: character.totalXPEarned.toLocaleString(),
    xpToNext: (xpNeeded - character.currentXP).toLocaleString(),
    activities: allActivity.length,
  };

  return (
    <div className="min-h-screen bg-background pb-24" data-ocid="stats.page">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 pt-10 pb-5">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1 className="font-display text-2xl font-black text-foreground tracking-tight">
            Stats & Progress
          </h1>
          <p className="text-sm text-muted-foreground font-body mt-0.5">
            {character.levelTitle} · Level {character.currentLevel}
          </p>
        </motion.div>
      </div>

      <div className="px-4 pt-5 space-y-5">
        {/* Summary stat cards */}
        <div
          className="grid grid-cols-2 gap-3"
          data-ocid="stats.overview_section"
        >
          {STAT_CARDS.map(({ id, label, icon: Icon, color, bg }, i) => (
            <motion.div
              key={id}
              className="rounded-2xl border border-border bg-card p-4"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: i * 0.07,
                type: "spring",
                stiffness: 200,
                damping: 18,
              }}
              data-ocid={`stats.card.${i + 1}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 ${bg}`}
              >
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <p className={`font-display text-2xl font-black ${color}`}>
                {statValues[id]}
              </p>
              <p className="text-xs text-muted-foreground font-body mt-0.5">
                {label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Level progress bar */}
        <motion.div
          className="rounded-2xl border border-border bg-card p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28 }}
          data-ocid="stats.level_section"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-foreground text-sm">
              Level Progress
            </h2>
            <span className="font-body text-xs text-muted-foreground">
              {character.currentXP.toLocaleString()} /{" "}
              {xpNeeded.toLocaleString()} XP
            </span>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full xp-gradient"
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="font-body text-xs text-muted-foreground">
              {character.levelTitle}
            </span>
            <span className="font-body text-xs text-muted-foreground">
              {xpProgress.toFixed(0)}% to Level {character.currentLevel + 1}
            </span>
          </div>
        </motion.div>

        {/* XP Chart */}
        <motion.div
          className="rounded-2xl border border-border bg-card p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          data-ocid="stats.xp_chart_section"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-foreground">
              XP Earned
            </h2>
            <span className="text-xs font-body text-muted-foreground bg-muted rounded-lg px-2 py-0.5">
              Last 30 days
            </span>
          </div>
          <XPChart data={chartData} />
        </motion.div>

        {/* Habit Streaks */}
        <motion.div
          className="rounded-2xl border border-border bg-card p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42 }}
          data-ocid="stats.streaks_section"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-foreground">
              Habit Streaks
            </h2>
            {bestStreak > 0 && (
              <div className="flex items-center gap-1 text-xs font-body text-[oklch(0.7_0.2_65)]">
                <Flame className="h-3.5 w-3.5" />
                <span>Best: {bestStreak} days</span>
              </div>
            )}
          </div>
          <StreaksList streaks={streaks} />
        </motion.div>

        {/* Activity History */}
        <motion.div
          className="rounded-2xl border border-border bg-card p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.49 }}
          data-ocid="stats.activity_history_section"
        >
          <h2 className="font-display font-bold text-foreground mb-4">
            Activity History
          </h2>
          <ActivityHistory activities={allActivity} />
        </motion.div>
      </div>
    </div>
  );
}
