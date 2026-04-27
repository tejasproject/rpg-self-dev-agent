import { CheckSquare, ListChecks } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useCompleteHabit,
  useDeleteHabit,
  useGetHabits,
} from "../hooks/useBackend";
import { useCharacter } from "../hooks/useCharacter";
import type { HabitWithStats } from "../types";
import { HabitCard } from "./HabitCard";

interface HabitListProps {
  mode: "today" | "all";
}

function EmptyState({ mode }: { mode: "today" | "all" }) {
  return (
    <motion.div
      className="rounded-2xl border border-border bg-card p-10 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      data-ocid="habits.empty_state"
    >
      {mode === "today" ? (
        <>
          <CheckSquare className="h-12 w-12 mx-auto mb-3 text-[oklch(0.65_0.22_145)]" />
          <p className="font-display font-bold text-foreground text-lg">
            All done for today! 🎉
          </p>
          <p className="text-sm text-muted-foreground font-body mt-1">
            Every habit completed. Come back tomorrow!
          </p>
        </>
      ) : (
        <>
          <ListChecks className="h-12 w-12 mx-auto mb-3 text-[oklch(0.7_0.2_65)]" />
          <p className="font-display font-bold text-foreground text-lg">
            No habits yet
          </p>
          <p className="text-sm text-muted-foreground font-body mt-1">
            Switch to "Add Habit" to create your first quest
          </p>
        </>
      )}
    </motion.div>
  );
}

export function HabitList({ mode }: HabitListProps) {
  const { data: allHabits = [] } = useGetHabits();
  const completeHabit = useCompleteHabit();
  const deleteHabit = useDeleteHabit();
  const { addXP } = useCharacter();
  const [completingId, setCompletingId] = useState<string | null>(null);

  const now = new Date();
  const dayOfWeek = now.getDay();

  function isDueToday(h: HabitWithStats): boolean {
    if (h.habit.frequency === "daily") return true;
    // Weekly: show if not completed this week (Mon–Sun)
    if (!h.lastCompleted) return true;
    const lastDate = new Date(h.lastCompleted);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);
    return lastDate < startOfWeek;
  }

  const visibleHabits =
    mode === "today" ? allHabits.filter(isDueToday) : allHabits;

  const handleComplete = async (h: HabitWithStats) => {
    setCompletingId(h.habit.id);
    try {
      const result = await completeHabit.mutateAsync(h.habit.id);
      await addXP(result.xpEarned);
      toast.success(`+${result.xpEarned} XP earned! 🔥`, {
        description: `"${h.habit.name}" completed — streak: ${result.newStreak}`,
      });
    } catch {
      toast.error("Failed to complete habit");
    } finally {
      setCompletingId(null);
    }
  };

  const handleDelete = async (h: HabitWithStats) => {
    try {
      await deleteHabit.mutateAsync(h.habit.id);
      toast.success(`Habit "${h.habit.name}" removed`);
    } catch {
      toast.error("Failed to delete habit");
    }
  };

  if (visibleHabits.length === 0) return <EmptyState mode={mode} />;

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {visibleHabits.map((h, i) => (
          <HabitCard
            key={h.habit.id}
            habitWithStats={h}
            index={i}
            isCompleting={completingId === h.habit.id}
            showDelete={mode === "all"}
            onComplete={() => handleComplete(h)}
            onDelete={mode === "all" ? () => handleDelete(h) : undefined}
            mode={mode}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
