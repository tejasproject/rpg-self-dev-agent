import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateHabit } from "../hooks/useBackend";

interface HabitFormProps {
  onCreated?: () => void;
}

export function HabitForm({ onCreated }: HabitFormProps) {
  const createHabit = useCreateHabit();
  const [form, setForm] = useState({
    name: "",
    frequency: "daily" as "daily" | "weekly",
    xpReward: "25",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Please enter a habit name");
      return;
    }
    try {
      await createHabit.mutateAsync({
        name: form.name.trim(),
        frequency: form.frequency,
        xpReward: Number.parseInt(form.xpReward) || 25,
      });
      toast.success("Habit created! 🎯", {
        description: `"${form.name}" added to your daily quests.`,
      });
      setForm({ name: "", frequency: "daily", xpReward: "25" });
      onCreated?.();
    } catch {
      toast.error("Failed to create habit");
    }
  };

  return (
    <motion.div
      className="rounded-2xl border border-border bg-card p-5 space-y-5"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-1">
        <div className="h-8 w-8 rounded-xl btn-orange flex items-center justify-center">
          <PlusCircle className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-display font-black text-foreground text-base">
            New Habit
          </h2>
          <p className="text-xs text-muted-foreground font-body">
            Build consistency, earn XP
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <Label className="text-foreground font-body font-semibold text-sm">
            Habit Name
          </Label>
          <Input
            placeholder="e.g. Morning meditation, Cold shower…"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="bg-background border-border rounded-xl h-11 font-body"
            data-ocid="habits.name_input"
          />
        </div>

        {/* Frequency */}
        <div className="space-y-1.5">
          <Label className="text-foreground font-body font-semibold text-sm">
            Frequency
          </Label>
          <div
            className="grid grid-cols-2 gap-2"
            data-ocid="habits.frequency_select"
          >
            {(["daily", "weekly"] as const).map((freq) => (
              <button
                key={freq}
                type="button"
                onClick={() => setForm((f) => ({ ...f, frequency: freq }))}
                className={`h-11 rounded-xl border font-body font-semibold text-sm capitalize transition-smooth ${
                  form.frequency === freq
                    ? "btn-orange border-transparent"
                    : "border-border text-muted-foreground bg-muted hover:border-[oklch(0.7_0.2_65)]/50"
                }`}
                data-ocid={`habits.frequency_${freq}`}
              >
                {freq === "daily" ? "🌅 Daily" : "📅 Weekly"}
              </button>
            ))}
          </div>
        </div>

        {/* XP Reward */}
        <div className="space-y-1.5">
          <Label className="text-foreground font-body font-semibold text-sm">
            XP Reward
          </Label>
          <div className="flex gap-2">
            <Input
              type="number"
              min="5"
              max="500"
              placeholder="25"
              value={form.xpReward}
              onChange={(e) =>
                setForm((f) => ({ ...f, xpReward: e.target.value }))
              }
              className="bg-background border-border rounded-xl h-11 font-body flex-1"
              data-ocid="habits.xp_input"
            />
            {/* Quick picks */}
            <div className="flex gap-1">
              {[15, 25, 50, 100].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() =>
                    setForm((f) => ({ ...f, xpReward: String(val) }))
                  }
                  className={`h-11 px-2.5 rounded-xl border text-xs font-body font-semibold transition-smooth ${
                    form.xpReward === String(val)
                      ? "btn-orange border-transparent"
                      : "border-border text-muted-foreground bg-muted hover:border-[oklch(0.7_0.2_65)]/50"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground font-body">
            Suggested: 15 XP (easy), 25 XP (medium), 50 XP (hard), 100 XP (epic)
          </p>
        </div>

        <Button
          type="submit"
          disabled={createHabit.isPending || !form.name.trim()}
          className="w-full btn-orange h-12 rounded-xl font-display font-black text-base mt-2"
          data-ocid="habits.submit_button"
        >
          {createHabit.isPending ? (
            <span className="flex items-center gap-2">
              <span className="animate-spin">⚔</span> Creating…
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5" /> Create Habit
            </span>
          )}
        </Button>
      </form>
    </motion.div>
  );
}
