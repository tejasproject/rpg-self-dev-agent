import { Flame, Trophy } from "lucide-react";
import { motion } from "motion/react";
import type { HabitStreakStat } from "../types";

interface StreaksListProps {
  streaks: HabitStreakStat[];
}

export function StreaksList({ streaks }: StreaksListProps) {
  const sorted = [...streaks].sort((a, b) => b.currentStreak - a.currentStreak);

  if (sorted.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-10 text-muted-foreground"
        data-ocid="streaks.empty_state"
      >
        <div className="text-3xl mb-2">🔥</div>
        <p className="font-body text-sm">
          Add habits to start building streaks!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3" data-ocid="streaks.list">
      {sorted.map((s, i) => {
        const pct =
          s.longestStreak > 0 ? (s.currentStreak / s.longestStreak) * 100 : 0;
        const isTop = i === 0 && s.currentStreak > 0;

        return (
          <motion.div
            key={s.habitId}
            className="flex items-center gap-3 rounded-xl bg-muted/30 border border-border p-3"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            data-ocid={`streaks.item.${i + 1}`}
          >
            {/* Rank badge */}
            <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-card border border-border">
              {isTop ? (
                <Trophy className="h-4 w-4 text-[oklch(0.7_0.2_65)]" />
              ) : (
                <span className="font-display text-xs font-bold text-muted-foreground">
                  {i + 1}
                </span>
              )}
            </div>

            {/* Habit info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-body font-semibold text-foreground text-sm truncate">
                  {s.habitName}
                </span>
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <Flame className="h-4 w-4 text-[oklch(0.7_0.2_65)]" />
                  <span className="font-display font-black text-sm text-[oklch(0.7_0.2_65)]">
                    {s.currentStreak}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[oklch(0.7_0.2_65)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5, delay: i * 0.06 + 0.1 }}
                />
              </div>

              {/* Best streak */}
              <p className="text-xs text-muted-foreground font-body mt-1">
                Best: {s.longestStreak} day{s.longestStreak !== 1 ? "s" : ""}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
