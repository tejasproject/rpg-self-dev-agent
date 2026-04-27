import { formatDistanceToNow } from "date-fns";
import { CheckSquare, Dumbbell, Shield, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useGetRecentActivity } from "../hooks/useBackend";

function ActivityIcon({ type }: { type: string }) {
  if (type === "workout")
    return <Dumbbell className="h-4 w-4 text-[oklch(0.6_0.22_220)]" />;
  if (type === "martialArts")
    return <Shield className="h-4 w-4 text-[oklch(0.65_0.22_145)]" />;
  return <CheckSquare className="h-4 w-4 text-[oklch(0.7_0.2_65)]" />;
}

function activityAccent(type: string): string {
  if (type === "workout") return "border-l-[oklch(0.6_0.22_220)]";
  if (type === "martialArts") return "border-l-[oklch(0.65_0.22_145)]";
  return "border-l-[oklch(0.7_0.2_65)]";
}

export function RecentActivity() {
  const { data: activity = [], isLoading } = useGetRecentActivity();
  const recent = activity.slice(0, 5);

  return (
    <div data-ocid="dashboard.activity_section">
      <h2 className="mb-3 font-display text-xl font-black text-foreground">
        Recent Milestones
      </h2>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-14 rounded-xl bg-card animate-pulse" />
          ))}
        </div>
      ) : recent.length === 0 ? (
        <motion.div
          className="rounded-2xl border border-border bg-card p-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="dashboard.activity.empty_state"
        >
          <Trophy className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="font-display font-bold text-foreground">
            No milestones yet
          </p>
          <p className="mt-1 font-body text-sm text-muted-foreground">
            Complete a workout or habit to earn your first XP!
          </p>
        </motion.div>
      ) : (
        <AnimatePresence>
          <div className="space-y-2">
            {recent.map((entry, i) => (
              <motion.div
                key={`${entry.activityType}-${entry.timestamp}`}
                className={`flex items-center gap-3 rounded-xl border border-border border-l-2 ${activityAccent(entry.activityType)} bg-card px-3 py-3`}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
                data-ocid={`dashboard.activity.item.${i + 1}`}
              >
                <div className="h-9 w-9 shrink-0 rounded-lg bg-muted flex items-center justify-center">
                  <ActivityIcon type={entry.activityType} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-body text-sm font-medium text-foreground">
                    {entry.title}
                    {entry.xpEarned > 0 && (
                      <span className="ml-1 font-bold text-[oklch(0.7_0.2_65)]">
                        (+{entry.xpEarned} XP)
                      </span>
                    )}
                  </p>
                  <p className="font-body text-xs text-muted-foreground">
                    {formatDistanceToNow(entry.timestamp, { addSuffix: true })}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
