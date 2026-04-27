import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Bell, BellOff, Clock, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Reminder } from "../types";

const CATEGORY_LABELS: Record<Reminder["category"], string> = {
  workout: "Workout",
  martialArts: "Martial Arts",
  habit: "Habit",
};

const CATEGORY_BADGE_CLASS: Record<Reminder["category"], string> = {
  workout:
    "border-[oklch(0.6_0.22_220)]/50 text-[oklch(0.6_0.22_220)] bg-[oklch(0.6_0.22_220)]/10",
  martialArts:
    "border-[oklch(0.65_0.22_145)]/50 text-[oklch(0.65_0.22_145)] bg-[oklch(0.65_0.22_145)]/10",
  habit:
    "border-[oklch(0.7_0.2_65)]/50 text-[oklch(0.7_0.2_65)] bg-[oklch(0.7_0.2_65)]/10",
};

const CATEGORY_ICON_CLASS: Record<Reminder["category"], string> = {
  workout: "text-[oklch(0.6_0.22_220)]",
  martialArts: "text-[oklch(0.65_0.22_145)]",
  habit: "text-[oklch(0.7_0.2_65)]",
};

function formatDateTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow = d.toDateString() === tomorrow.toDateString();

  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (isToday) return `Today at ${time}`;
  if (isTomorrow) return `Tomorrow at ${time}`;
  return `${d.toLocaleDateString([], { month: "short", day: "numeric" })} at ${time}`;
}

function isPast(ts: number): boolean {
  return ts < Date.now();
}

interface ReminderListProps {
  reminders: Reminder[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ReminderList({
  reminders,
  onToggle,
  onDelete,
}: ReminderListProps) {
  if (reminders.length === 0) {
    return (
      <motion.div
        className="rounded-2xl border border-border bg-card p-10 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        data-ocid="reminders.empty_state"
      >
        <Bell className="h-12 w-12 mx-auto mb-3 text-primary opacity-60" />
        <p className="font-display font-bold text-lg text-foreground">
          No reminders yet
        </p>
        <p className="text-sm text-muted-foreground font-body mt-1">
          Set a reminder to stay on track with your quests!
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3" data-ocid="reminders.list">
      <AnimatePresence>
        {reminders.map((r, i) => {
          const past = isPast(r.reminderTime);
          return (
            <motion.div
              key={r.id}
              className={`rounded-2xl border bg-card p-4 flex items-center gap-3 transition-smooth ${
                !r.isEnabled
                  ? "border-border/30 opacity-50"
                  : past
                    ? "border-[oklch(0.75_0.18_80)]/40 bg-[oklch(0.28_0.06_80)]/20"
                    : "border-border"
              }`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: r.isEnabled ? 1 : 0.5, y: 0 }}
              exit={{ opacity: 0, x: 30, height: 0 }}
              transition={{ delay: i * 0.04 }}
              data-ocid={`reminders.item.${i + 1}`}
            >
              {/* Icon */}
              <div
                className={`h-10 w-10 rounded-xl bg-muted flex items-center justify-center shrink-0 ${CATEGORY_ICON_CLASS[r.category]}`}
              >
                {r.isEnabled ? (
                  <Bell className="h-5 w-5" />
                ) : (
                  <BellOff className="h-5 w-5" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-foreground truncate">
                  {r.title}
                </p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge
                    variant="outline"
                    className={`text-[10px] px-2 py-0 font-body font-semibold ${CATEGORY_BADGE_CLASS[r.category]}`}
                  >
                    {CATEGORY_LABELS[r.category]}
                  </Badge>
                  <span
                    className={`flex items-center gap-1 text-xs font-body ${
                      past && r.isEnabled
                        ? "text-[oklch(0.75_0.18_80)]"
                        : "text-muted-foreground"
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    {formatDateTime(r.reminderTime)}
                    {past && r.isEnabled && (
                      <span className="text-[oklch(0.75_0.18_80)] font-semibold ml-0.5">
                        · overdue
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <Switch
                  checked={r.isEnabled}
                  onCheckedChange={() => onToggle(r.id)}
                  aria-label={
                    r.isEnabled ? "Disable reminder" : "Enable reminder"
                  }
                  data-ocid={`reminders.toggle.${i + 1}`}
                />
                <button
                  type="button"
                  onClick={() => onDelete(r.id)}
                  className="p-2 rounded-lg text-muted-foreground hover:text-destructive transition-smooth"
                  aria-label="Delete reminder"
                  data-ocid={`reminders.delete_button.${i + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
