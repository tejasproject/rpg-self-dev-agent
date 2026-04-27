import { createRoute } from "@tanstack/react-router";
import {
  CalendarCheck,
  CheckSquare2,
  ListChecks,
  PlusCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { HabitForm } from "../components/HabitForm";
import { HabitList } from "../components/HabitList";
import { useCreateHabit, useGetHabits } from "../hooks/useBackend";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/habits",
  component: HabitsPage,
});

type Tab = "today" | "all" | "add";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "today", label: "Today", icon: <CalendarCheck className="h-4 w-4" /> },
  { id: "all", label: "All Habits", icon: <ListChecks className="h-4 w-4" /> },
  { id: "add", label: "Add Habit", icon: <PlusCircle className="h-4 w-4" /> },
];

interface Template {
  name: string;
  freq: "daily" | "weekly";
  xp: number;
  emoji: string;
}

const QUICK_TEMPLATES: Template[] = [
  { name: "Morning Meditation", freq: "daily", xp: 25, emoji: "🧘" },
  { name: "Cold Shower", freq: "daily", xp: 30, emoji: "🚿" },
  { name: "Read 20 Minutes", freq: "daily", xp: 20, emoji: "📚" },
  { name: "No Social Media", freq: "daily", xp: 35, emoji: "📵" },
  { name: "Weekly Review", freq: "weekly", xp: 75, emoji: "📋" },
  { name: "Stretching / Mobility", freq: "daily", xp: 20, emoji: "🤸" },
];

function TemplateCard({
  template,
  onCreated,
}: {
  template: Template;
  onCreated: () => void;
}) {
  const createHabit = useCreateHabit();

  const handleClick = async () => {
    try {
      await createHabit.mutateAsync({
        name: template.name,
        frequency: template.freq,
        xpReward: template.xp,
      });
      toast.success("Habit added!", {
        description: `"${template.name}" is now in your daily quests.`,
      });
      onCreated();
    } catch {
      toast.error("Failed to create habit");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={createHabit.isPending}
      className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-left hover:border-[oklch(0.7_0.2_65)]/50 hover:bg-[oklch(0.7_0.2_65)]/5 transition-smooth active:scale-[0.98] w-full"
      data-ocid="habits.template_button"
    >
      <span className="text-xl">{template.emoji}</span>
      <div className="flex-1 min-w-0">
        <p className="font-body font-semibold text-foreground text-sm truncate">
          {template.name}
        </p>
        <p className="text-xs text-muted-foreground capitalize">
          {template.freq} · +{template.xp} XP
        </p>
      </div>
      <PlusCircle className="h-4 w-4 text-muted-foreground shrink-0" />
    </button>
  );
}

function HabitsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("today");
  const { data: habits = [] } = useGetHabits();

  const doneCount = habits.filter((h) => h.completedToday).length;
  const todayCount =
    habits.filter((h) => h.habit.frequency === "daily").length +
    habits.filter((h) => h.habit.frequency === "weekly" && !h.completedToday)
      .length;

  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-ocid="habits.page"
    >
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="bg-card border-b border-border px-4 pt-8 pb-0 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl btn-orange flex items-center justify-center shrink-0">
              <CheckSquare2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-black text-foreground leading-none">
                Habits
              </h1>
              <p className="text-xs text-muted-foreground font-body mt-0.5">
                {doneCount} / {habits.length} completed today
              </p>
            </div>
          </div>

          {habits.length > 0 && (
            <div className="text-right">
              <span className="font-display font-black text-2xl text-[oklch(0.7_0.2_65)]">
                {Math.round((doneCount / habits.length) * 100)}%
              </span>
            </div>
          )}
        </div>

        {/* Progress bar */}
        {habits.length > 0 && (
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden mb-3">
            <motion.div
              className="h-full rounded-full bg-[oklch(0.7_0.2_65)]"
              initial={{ width: 0 }}
              animate={{
                width: `${habits.length > 0 ? (doneCount / habits.length) * 100 : 0}%`,
              }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        )}

        {/* ── Tabs ─────────────────────────────────────────────────────── */}
        <div className="flex" role="tablist" aria-label="Habits sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-body font-semibold border-b-2 transition-smooth whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-[oklch(0.7_0.2_65)] text-[oklch(0.7_0.2_65)]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
              data-ocid={`habits.${tab.id}_tab`}
            >
              {tab.icon}
              {tab.label}
              {tab.id === "today" && habits.length > 0 && (
                <span
                  className={`ml-0.5 text-[10px] rounded-full px-1.5 py-0.5 font-bold leading-none ${
                    doneCount === todayCount && todayCount > 0
                      ? "bg-[oklch(0.65_0.22_145)] text-[oklch(0.14_0.01_145)]"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {doneCount}/{todayCount}
                </span>
              )}
              {tab.id === "all" && habits.length > 0 && (
                <span className="ml-0.5 text-[10px] rounded-full px-1.5 py-0.5 font-bold leading-none bg-muted text-muted-foreground">
                  {habits.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Tab content ───────────────────────────────────────────────── */}
      <div className="flex-1 px-4 py-5">
        {activeTab === "today" && (
          <motion.div
            key="today"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
          >
            {habits.length === 0 && (
              <div
                className="rounded-2xl border border-border bg-card p-8 text-center mb-4"
                data-ocid="habits.empty_state"
              >
                <CheckSquare2 className="h-10 w-10 mx-auto mb-2 text-[oklch(0.7_0.2_65)]" />
                <p className="font-display font-bold text-foreground">
                  No habits yet
                </p>
                <p className="text-sm text-muted-foreground font-body mt-1">
                  Head to "Add Habit" to start your first quest
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("add")}
                  className="mt-4 btn-orange px-6 py-2.5 rounded-xl font-body font-semibold text-sm transition-smooth"
                  data-ocid="habits.goto_add_button"
                >
                  + Add First Habit
                </button>
              </div>
            )}
            <HabitList mode="today" />
          </motion.div>
        )}

        {activeTab === "all" && (
          <motion.div
            key="all"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
          >
            <HabitList mode="all" />
          </motion.div>
        )}

        {activeTab === "add" && (
          <motion.div
            key="add"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <HabitForm onCreated={() => setActiveTab("today")} />

            {/* Quick-start templates */}
            <div className="mt-5">
              <p className="text-xs font-body font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Quick-Start Templates
              </p>
              <div className="grid grid-cols-1 gap-2">
                {QUICK_TEMPLATES.map((t) => (
                  <TemplateCard
                    key={t.name}
                    template={t}
                    onCreated={() => setActiveTab("today")}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
