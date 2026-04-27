import { motion } from "motion/react";
import { useGetActivityLogs, useGetHabitStreaks } from "../hooks/useBackend";
import type { ActivityLog } from "../types";

interface StreakItem {
  id: string;
  name: string;
  streak: number;
}

const STREAK_COLORS = [
  {
    ring: "border-primary/50",
    bg: "bg-primary/10",
    text: "text-primary",
  },
  {
    ring: "border-[oklch(0.6_0.22_220)]/50",
    bg: "bg-[oklch(0.6_0.22_220)]/10",
    text: "text-[oklch(0.6_0.22_220)]",
  },
  {
    ring: "border-[oklch(0.65_0.22_145)]/50",
    bg: "bg-[oklch(0.65_0.22_145)]/10",
    text: "text-[oklch(0.65_0.22_145)]",
  },
  {
    ring: "border-[oklch(0.7_0.2_65)]/50",
    bg: "bg-[oklch(0.7_0.2_65)]/10",
    text: "text-[oklch(0.7_0.2_65)]",
  },
  {
    ring: "border-[oklch(0.7_0.2_25)]/50",
    bg: "bg-[oklch(0.7_0.2_25)]/10",
    text: "text-[oklch(0.7_0.2_25)]",
  },
];

/**
 * Compute activity-based streaks: for each unique activityId, count consecutive
 * days (most recent first) where at least one log exists.
 */
function computeActivityStreaks(logs: ActivityLog[]): StreakItem[] {
  // Group by activityId → set of ISO date strings (en-CA)
  const byActivity = new Map<string, { name: string; dates: Set<string> }>();
  for (const log of logs) {
    const dateKey = new Date(Number(log.timestamp)).toLocaleDateString("en-CA");
    if (!byActivity.has(log.activityId)) {
      byActivity.set(log.activityId, {
        name: log.activityName,
        dates: new Set(),
      });
    }
    byActivity.get(log.activityId)!.dates.add(dateKey);
  }

  const results: StreakItem[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const [activityId, { name, dates }] of byActivity.entries()) {
    let streak = 0;
    const cursor = new Date(today);
    while (true) {
      const key = cursor.toLocaleDateString("en-CA");
      if (dates.has(key)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    if (streak > 0) {
      results.push({ id: activityId, name, streak });
    }
  }

  return results.sort((a, b) => b.streak - a.streak);
}

interface BadgeProps {
  name: string;
  streak: number;
  index: number;
}

function FireBadge({ name, streak, index }: BadgeProps) {
  const colors =
    STREAK_COLORS[index % STREAK_COLORS.length] ?? STREAK_COLORS[0];

  return (
    <motion.div
      className={`flex flex-col items-center gap-1 rounded-xl border ${colors.ring} ${colors.bg} px-3 py-2.5 shrink-0`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        delay: index * 0.06,
        type: "spring",
        stiffness: 300,
        damping: 22,
      }}
      data-ocid={`dashboard.streak.item.${index + 1}`}
    >
      <span
        className={`font-display text-lg font-black leading-none ${colors.text}`}
      >
        🔥{streak}
      </span>
      <span className="max-w-[72px] truncate text-center font-body text-[10px] font-semibold text-muted-foreground leading-tight">
        {name}
      </span>
    </motion.div>
  );
}

export function StreakBadges() {
  const { data: habitStreaks = [] } = useGetHabitStreaks();
  const { data: activityLogs = [] } = useGetActivityLogs();

  // Habit streaks
  const activeHabitStreaks: StreakItem[] = habitStreaks
    .filter((h) => h.currentStreak > 0)
    .map((h) => ({
      id: h.habitId,
      name: h.habitName,
      streak: h.currentStreak,
    }));

  // Activity log streaks (deduped by activityId)
  const activityStreaks = computeActivityStreaks(activityLogs);

  // Merge — habit streaks take priority; dedupe by name to avoid doubles
  const seenNames = new Set<string>();
  const allStreaks: StreakItem[] = [];
  for (const s of [...activeHabitStreaks, ...activityStreaks]) {
    const key = s.name.toLowerCase();
    if (!seenNames.has(key)) {
      seenNames.add(key);
      allStreaks.push(s);
    }
  }
  allStreaks.sort((a, b) => b.streak - a.streak);

  if (allStreaks.length === 0) return null;

  return (
    <div data-ocid="dashboard.streaks_section">
      <h3 className="mb-2.5 font-display text-sm font-bold uppercase tracking-wider text-muted-foreground">
        🔥 Active Streaks
      </h3>
      <div
        className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {allStreaks.map((item, i) => (
          <FireBadge
            key={item.id}
            name={item.name}
            streak={item.streak}
            index={i}
          />
        ))}
      </div>
    </div>
  );
}
