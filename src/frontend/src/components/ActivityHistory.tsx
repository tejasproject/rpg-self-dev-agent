import { Dumbbell, Flame, ListFilter, Swords, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { ActivityEntry } from "../types";

interface ActivityHistoryProps {
  activities: ActivityEntry[];
}

type FilterTab = "all" | "workout" | "martialArts" | "habit";

const PAGE_SIZE = 10;

const TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "workout", label: "Workouts" },
  { id: "martialArts", label: "Martial Arts" },
  { id: "habit", label: "Habits" },
];

const TYPE_COLORS: Record<string, string> = {
  workout: "text-[oklch(0.6_0.22_220)] bg-[oklch(0.6_0.22_220)]/10",
  martialArts: "text-[oklch(0.65_0.25_300)] bg-[oklch(0.65_0.25_300)]/10",
  habit: "text-[oklch(0.65_0.22_145)] bg-[oklch(0.65_0.22_145)]/10",
};

const XP_COLORS: Record<string, string> = {
  workout: "text-[oklch(0.6_0.22_220)]",
  martialArts: "text-primary",
  habit: "text-[oklch(0.65_0.22_145)]",
};

function ActivityIcon({ type }: { type: string }) {
  const cls =
    `h-4 w-4 ${TYPE_COLORS[type] ?? "text-muted-foreground bg-muted"}`.split(
      " ",
    )[0];
  if (type === "workout") return <Dumbbell className={cls} />;
  if (type === "martialArts") return <Swords className={cls} />;
  if (type === "habit") return <Flame className={cls} />;
  return <Zap className={cls} />;
}

function formatRelativeDate(ts: number): string {
  const now = Date.now();
  const diff = now - ts;
  const mins = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function ActivityHistory({ activities }: ActivityHistoryProps) {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [page, setPage] = useState(1);

  const filtered =
    filter === "all"
      ? activities
      : activities.filter((a) => a.activityType === filter);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = page * PAGE_SIZE < filtered.length;

  const handleFilterChange = (tab: FilterTab) => {
    setFilter(tab);
    setPage(1);
  };

  return (
    <div data-ocid="activity_history.section">
      {/* Filter tabs */}
      <div
        className="flex gap-2 mb-4 overflow-x-auto no-scrollbar"
        data-ocid="activity_history.filter_tabs"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleFilterChange(tab.id)}
            className={`shrink-0 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-body font-medium transition-smooth ${
              filter === tab.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
            data-ocid={`activity_history.filter.tab.${tab.id}`}
          >
            {tab.id === "all" && <ListFilter className="h-3 w-3" />}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Activity list */}
      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-10 text-muted-foreground"
          data-ocid="activity_history.empty_state"
        >
          <div className="text-3xl mb-2">📋</div>
          <p className="font-body text-sm">No activities yet. Start logging!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {visible.map((activity, i) => {
            const colorClass =
              TYPE_COLORS[activity.activityType] ??
              "text-muted-foreground bg-muted";
            const xpColor =
              XP_COLORS[activity.activityType] ?? "text-muted-foreground";

            return (
              <motion.div
                key={`${activity.timestamp}-${i}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-card/60 p-3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                data-ocid={`activity_history.item.${i + 1}`}
              >
                {/* Icon */}
                <div
                  className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${colorClass.split(" ").slice(1).join(" ")}`}
                >
                  <ActivityIcon type={activity.activityType} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-body font-medium text-foreground text-sm truncate">
                    {activity.title}
                  </p>
                  <p className="text-xs text-muted-foreground font-body mt-0.5">
                    {formatRelativeDate(activity.timestamp)}
                  </p>
                </div>

                {/* XP */}
                <div
                  className={`shrink-0 text-right font-display font-black text-sm ${xpColor}`}
                >
                  +{activity.xpEarned} XP
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {hasMore && (
        <div className="flex justify-center mt-4">
          <button
            type="button"
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-border bg-card px-6 py-2 text-sm font-body font-medium text-muted-foreground hover:text-foreground hover:border-primary transition-smooth"
            data-ocid="activity_history.pagination_next"
          >
            Load more ({filtered.length - page * PAGE_SIZE} remaining)
          </button>
        </div>
      )}

      {totalPages > 1 && !hasMore && filtered.length > PAGE_SIZE && (
        <p className="text-center text-xs text-muted-foreground font-body mt-3">
          All {filtered.length} activities shown
        </p>
      )}
    </div>
  );
}
