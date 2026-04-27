import { Link } from "@tanstack/react-router";
import { Dumbbell, ListChecks, Mic, Shield } from "lucide-react";
import { motion } from "motion/react";

interface ActionButton {
  to: string;
  label: string;
  sub: string;
  icon: React.ElementType;
  colorClass: string;
  ocid: string;
}

const ACTIONS: ActionButton[] = [
  {
    to: "/workouts",
    label: "Log Workout",
    sub: "Earn XP",
    icon: Dumbbell,
    colorClass: "btn-blue",
    ocid: "quick_actions.log_workout_button",
  },
  {
    to: "/martial-arts",
    label: "Martial Arts",
    sub: "Status: Ready",
    icon: Shield,
    colorClass: "btn-green",
    ocid: "quick_actions.martial_arts_button",
  },
  {
    to: "/habits",
    label: "Add Habit",
    sub: "Build streaks",
    icon: ListChecks,
    colorClass: "btn-orange",
    ocid: "quick_actions.add_habit_button",
  },
  {
    to: "/voice",
    label: "Voice Agent",
    sub: "Speak to log",
    icon: Mic,
    colorClass: "btn-purple",
    ocid: "quick_actions.voice_agent_button",
  },
];

export function QuickActions() {
  return (
    <div data-ocid="dashboard.quick_actions_section">
      <h2 className="mb-3 font-display text-xl font-black text-foreground">
        Daily Quests &amp; Mastery
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {ACTIONS.map(({ to, label, sub, icon: Icon, colorClass, ocid }, i) => (
          <motion.div
            key={ocid}
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: 0.15 + i * 0.07,
              duration: 0.3,
              ease: [0.34, 1.56, 0.64, 1],
            }}
          >
            <Link
              to={to}
              data-ocid={ocid}
              className={`w-full rounded-2xl px-4 py-4 flex items-center gap-3 transition-smooth active:scale-95 ${colorClass} shadow-lg`}
            >
              <div className="h-10 w-10 shrink-0 rounded-xl bg-black/20 flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 text-left">
                <p className="font-display text-sm font-bold leading-tight truncate">
                  {label}
                </p>
                <p className="mt-0.5 font-body text-xs opacity-80">{sub}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
