import { Badge } from "@/components/ui/badge";
import { Check, CheckSquare, Flame, Trash2, Zap } from "lucide-react";
import { motion } from "motion/react";
import type { HabitWithStats } from "../types";

interface HabitCardProps {
  habitWithStats: HabitWithStats;
  index: number;
  isCompleting: boolean;
  showDelete?: boolean;
  onComplete?: () => void;
  onDelete?: () => void;
  /** compact mode hides delete, used in Today tab */
  mode?: "today" | "all";
}

export function HabitCard({
  habitWithStats: h,
  index,
  isCompleting,
  showDelete = true,
  onComplete,
  onDelete,
  mode = "all",
}: HabitCardProps) {
  const isToday = mode === "today";

  return (
    <motion.div
      className={`rounded-2xl border bg-card p-4 flex items-center gap-3 transition-smooth ${
        h.completedToday
          ? "border-[oklch(0.7_0.2_65)]/40 bg-[oklch(0.7_0.2_65)]/5"
          : "border-border"
      }`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.04 }}
      data-ocid={`habits.item.${index + 1}`}
    >
      {/* Complete button — only in today mode or if onComplete provided */}
      {(isToday || onComplete) && (
        <button
          type="button"
          onClick={() => !h.completedToday && onComplete?.()}
          disabled={h.completedToday || isCompleting}
          className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-smooth ${
            h.completedToday
              ? "bg-[oklch(0.65_0.22_145)] text-[oklch(0.14_0.01_145)]"
              : "bg-muted border border-border text-muted-foreground hover:bg-[oklch(0.7_0.2_65)]/20 hover:border-[oklch(0.7_0.2_65)]/60 active:scale-95"
          }`}
          aria-label={h.completedToday ? "Completed" : "Mark complete"}
          data-ocid={`habits.checkbox.${index + 1}`}
        >
          {h.completedToday ? (
            <Check className="h-5 w-5" />
          ) : (
            <CheckSquare className="h-5 w-5" />
          )}
        </button>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p
            className={`font-display font-bold truncate ${
              h.completedToday
                ? "text-muted-foreground line-through"
                : "text-foreground"
            }`}
          >
            {h.habit.name}
          </p>
          <Badge
            variant="outline"
            className={`text-[10px] capitalize shrink-0 ${
              h.habit.frequency === "daily"
                ? "border-[oklch(0.6_0.22_220)]/50 text-[oklch(0.6_0.22_220)]"
                : "border-[oklch(0.65_0.25_300)]/50 text-[oklch(0.65_0.25_300)]"
            }`}
          >
            {h.habit.frequency}
          </Badge>
        </div>
        <div className="flex items-center gap-3 mt-1 text-xs font-body flex-wrap">
          <span className="flex items-center gap-1 text-[oklch(0.7_0.2_65)]">
            <Zap className="h-3 w-3" />+{h.habit.xpReward} XP
          </span>
          {h.currentStreak > 0 && (
            <span className="flex items-center gap-1 text-accent">
              <Flame className="h-3 w-3" />
              {h.currentStreak} streak
            </span>
          )}
          {h.completedToday && (
            <span className="text-[oklch(0.65_0.22_145)] font-semibold">
              ✓ Done
            </span>
          )}
        </div>
      </div>

      {showDelete && onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="p-2 rounded-lg text-muted-foreground hover:text-destructive transition-smooth shrink-0 active:scale-90"
          aria-label="Delete habit"
          data-ocid={`habits.delete_button.${index + 1}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </motion.div>
  );
}
