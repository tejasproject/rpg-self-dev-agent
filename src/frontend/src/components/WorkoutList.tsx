import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import {
  Bike,
  Clock,
  Dumbbell,
  Flame,
  Heart,
  PersonStanding,
  Swords,
  Timer,
  Trash2,
  Trophy,
  Waves,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useDeleteWorkout, useGetWorkouts } from "../hooks/useBackend";
import type { WorkoutLog } from "../types";

// ─── Workout type metadata ────────────────────────────────────────────────────

interface WorkoutMeta {
  icon: React.ElementType;
  color: string;
  bgColor: string;
  pillColor: string;
}

const WORKOUT_META: Record<string, WorkoutMeta> = {
  Cardio: {
    icon: Heart,
    color: "text-[oklch(0.65_0.22_25)]",
    bgColor: "bg-[oklch(0.65_0.22_25)]/15",
    pillColor: "bg-[oklch(0.65_0.22_25)]/20 text-[oklch(0.75_0.2_25)]",
  },
  Strength: {
    icon: Dumbbell,
    color: "text-[oklch(0.6_0.22_220)]",
    bgColor: "bg-[oklch(0.6_0.22_220)]/15",
    pillColor: "bg-[oklch(0.6_0.22_220)]/20 text-[oklch(0.7_0.2_220)]",
  },
  Flexibility: {
    icon: PersonStanding,
    color: "text-[oklch(0.65_0.22_145)]",
    bgColor: "bg-[oklch(0.65_0.22_145)]/15",
    pillColor: "bg-[oklch(0.65_0.22_145)]/20 text-[oklch(0.7_0.2_145)]",
  },
  Sports: {
    icon: Trophy,
    color: "text-[oklch(0.7_0.2_65)]",
    bgColor: "bg-[oklch(0.7_0.2_65)]/15",
    pillColor: "bg-[oklch(0.7_0.2_65)]/20 text-[oklch(0.75_0.18_65)]",
  },
  HIIT: {
    icon: Flame,
    color: "text-[oklch(0.65_0.22_25)]",
    bgColor: "bg-[oklch(0.65_0.22_25)]/15",
    pillColor: "bg-[oklch(0.65_0.22_25)]/20 text-[oklch(0.75_0.2_25)]",
  },
  CrossFit: {
    icon: Swords,
    color: "text-[oklch(0.65_0.25_300)]",
    bgColor: "bg-[oklch(0.65_0.25_300)]/15",
    pillColor: "bg-[oklch(0.65_0.25_300)]/20 text-[oklch(0.75_0.22_300)]",
  },
  Running: {
    icon: Timer,
    color: "text-[oklch(0.65_0.22_25)]",
    bgColor: "bg-[oklch(0.65_0.22_25)]/15",
    pillColor: "bg-[oklch(0.65_0.22_25)]/20 text-[oklch(0.75_0.2_25)]",
  },
  Cycling: {
    icon: Bike,
    color: "text-[oklch(0.65_0.22_145)]",
    bgColor: "bg-[oklch(0.65_0.22_145)]/15",
    pillColor: "bg-[oklch(0.65_0.22_145)]/20 text-[oklch(0.7_0.2_145)]",
  },
  Swimming: {
    icon: Waves,
    color: "text-[oklch(0.6_0.22_220)]",
    bgColor: "bg-[oklch(0.6_0.22_220)]/15",
    pillColor: "bg-[oklch(0.6_0.22_220)]/20 text-[oklch(0.7_0.2_220)]",
  },
};

const DEFAULT_META: WorkoutMeta = {
  icon: Dumbbell,
  color: "text-[oklch(0.6_0.22_220)]",
  bgColor: "bg-[oklch(0.6_0.22_220)]/15",
  pillColor: "bg-[oklch(0.6_0.22_220)]/20 text-[oklch(0.7_0.2_220)]",
};

function getWorkoutMeta(type: string): WorkoutMeta {
  return WORKOUT_META[type] ?? DEFAULT_META;
}

// ─── WorkoutItem ──────────────────────────────────────────────────────────────

interface WorkoutItemProps {
  workout: WorkoutLog;
  index: number;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}

function WorkoutItem({
  workout: w,
  index,
  onDelete,
  isDeleting,
}: WorkoutItemProps) {
  const meta = getWorkoutMeta(w.workoutType);
  const Icon = meta.icon;

  return (
    <motion.div
      key={w.id}
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
      className="rounded-2xl border border-border bg-card p-4 flex items-start gap-3"
      data-ocid={`workouts.item.${index + 1}`}
    >
      {/* Icon */}
      <div
        className={`h-11 w-11 rounded-xl ${meta.bgColor} flex items-center justify-center shrink-0 mt-0.5`}
      >
        <Icon className={`h-5 w-5 ${meta.color}`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-display font-bold text-foreground">
            {w.workoutType}
          </p>
          <span
            className={`text-xs font-body font-semibold px-2 py-0.5 rounded-full ${meta.pillColor}`}
          >
            {w.workoutType}
          </span>
        </div>

        <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground font-body">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {w.durationMinutes} min
          </span>
          {w.setsReps && (
            <span className="flex items-center gap-1">
              <Dumbbell className="h-3 w-3" />
              {w.setsReps}
            </span>
          )}
          <span className="flex items-center gap-1 text-[oklch(0.7_0.2_65)] font-semibold">
            <Zap className="h-3 w-3" />+{w.xpEarned} XP
          </span>
        </div>

        {w.notes && (
          <p className="text-xs text-muted-foreground mt-1.5 font-body line-clamp-2 italic">
            "{w.notes}"
          </p>
        )}

        <p className="text-xs text-muted-foreground/70 mt-1 font-body">
          {formatDistanceToNow(w.timestamp, { addSuffix: true })}
        </p>
      </div>

      {/* Delete */}
      <button
        type="button"
        onClick={() => onDelete(w.id)}
        disabled={isDeleting}
        className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth shrink-0"
        aria-label="Delete workout"
        data-ocid={`workouts.delete_button.${index + 1}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

// ─── WorkoutList ──────────────────────────────────────────────────────────────

export function WorkoutList() {
  const { data: workouts = [], isLoading } = useGetWorkouts();
  const deleteWorkout = useDeleteWorkout();

  if (isLoading) {
    return (
      <div className="space-y-3" data-ocid="workouts.loading_state">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 rounded-2xl bg-card" />
        ))}
      </div>
    );
  }

  if (workouts.length === 0) {
    return (
      <motion.div
        className="rounded-2xl border border-border bg-card p-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        data-ocid="workouts.empty_state"
      >
        <div className="h-16 w-16 rounded-2xl bg-[oklch(0.6_0.22_220)]/15 flex items-center justify-center mx-auto mb-4">
          <Dumbbell className="h-8 w-8 text-[oklch(0.6_0.22_220)]" />
        </div>
        <p className="font-display font-bold text-foreground text-lg">
          No workouts logged yet
        </p>
        <p className="text-sm text-muted-foreground font-body mt-1.5 leading-relaxed">
          Switch to the{" "}
          <span className="text-[oklch(0.6_0.22_220)] font-semibold">
            Log Workout
          </span>{" "}
          tab to record your first session and start earning XP!
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3" data-ocid="workouts.list">
      <div className="flex items-center justify-between px-1 mb-1">
        <p className="text-xs text-muted-foreground font-body">
          {workouts.length} session{workouts.length !== 1 ? "s" : ""} logged
        </p>
        <p className="text-xs text-[oklch(0.7_0.2_65)] font-body font-semibold">
          {workouts.reduce((sum, w) => sum + w.xpEarned, 0).toLocaleString()} XP
          total
        </p>
      </div>

      <AnimatePresence mode="popLayout">
        {workouts.map((w, i) => (
          <WorkoutItem
            key={w.id}
            workout={w}
            index={i}
            onDelete={(id) => deleteWorkout.mutate(id)}
            isDeleting={deleteWorkout.isPending}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
