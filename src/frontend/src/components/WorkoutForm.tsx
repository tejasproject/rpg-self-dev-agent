import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dumbbell, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLogWorkout } from "../hooks/useBackend";
import { useCharacter } from "../hooks/useCharacter";

const WORKOUT_TYPES = [
  { label: "Cardio", value: "Cardio" },
  { label: "Strength Training", value: "Strength" },
  { label: "Flexibility / Yoga", value: "Flexibility" },
  { label: "Sports", value: "Sports" },
  { label: "HIIT", value: "HIIT" },
  { label: "CrossFit", value: "CrossFit" },
  { label: "Running", value: "Running" },
  { label: "Cycling", value: "Cycling" },
  { label: "Swimming", value: "Swimming" },
  { label: "Other", value: "Other" },
];

interface WorkoutFormProps {
  onSuccess?: () => void;
}

const DEFAULT_XP = 50;

export function WorkoutForm({ onSuccess }: WorkoutFormProps) {
  const logWorkout = useLogWorkout();
  const { addXP } = useCharacter();

  const [form, setForm] = useState({
    workoutType: "",
    durationMinutes: "",
    setsReps: "",
    notes: "",
    xpOverride: String(DEFAULT_XP),
  });

  const xpPreview = form.xpOverride
    ? Number.parseInt(form.xpOverride) || DEFAULT_XP
    : DEFAULT_XP;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.workoutType || !form.durationMinutes) return;

    try {
      const result = await logWorkout.mutateAsync({
        workoutType: form.workoutType,
        durationMinutes: Number.parseInt(form.durationMinutes),
        setsReps: form.setsReps || null,
        notes: form.notes || null,
      });

      // Use override XP if provided, else use computed
      const finalXP = form.xpOverride
        ? Number.parseInt(form.xpOverride) || result.xpEarned
        : result.xpEarned;

      await addXP(finalXP);

      toast.success(`Workout logged! +${finalXP} XP`, {
        description: `${form.workoutType} · ${form.durationMinutes} min`,
        icon: "⚔️",
      });

      setForm({
        workoutType: "",
        durationMinutes: "",
        setsReps: "",
        notes: "",
        xpOverride: String(DEFAULT_XP),
      });

      onSuccess?.();
    } catch {
      toast.error("Failed to log workout. Try again.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 px-1"
      data-ocid="workout_form.form"
    >
      {/* XP preview banner */}
      <div className="flex items-center gap-2 rounded-xl bg-[oklch(0.6_0.22_220)]/15 border border-[oklch(0.6_0.22_220)]/30 px-4 py-3">
        <Zap className="h-4 w-4 text-[oklch(0.7_0.2_65)] shrink-0" />
        <span className="text-sm font-body text-foreground">
          Completing this session will earn{" "}
          <span className="font-bold text-[oklch(0.7_0.2_65)]">
            +{xpPreview} XP
          </span>
        </span>
      </div>

      {/* Workout Type */}
      <div className="space-y-2">
        <Label
          className="text-foreground font-body font-medium"
          htmlFor="workout-type"
        >
          Workout Type
        </Label>
        <Select
          value={form.workoutType}
          onValueChange={(v) => setForm((f) => ({ ...f, workoutType: v }))}
        >
          <SelectTrigger
            id="workout-type"
            className="bg-background border-border h-11"
            data-ocid="workout_form.type_select"
          >
            <SelectValue placeholder="Select type…" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            {WORKOUT_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Duration + XP row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label
            className="text-foreground font-body font-medium"
            htmlFor="duration"
          >
            Duration (min)
          </Label>
          <Input
            id="duration"
            type="number"
            min="1"
            max="480"
            placeholder="30"
            value={form.durationMinutes}
            onChange={(e) =>
              setForm((f) => ({ ...f, durationMinutes: e.target.value }))
            }
            className="bg-background border-border h-11"
            data-ocid="workout_form.duration_input"
          />
        </div>
        <div className="space-y-2">
          <Label
            className="text-foreground font-body font-medium"
            htmlFor="xp-reward"
          >
            XP Reward
          </Label>
          <Input
            id="xp-reward"
            type="number"
            min="1"
            max="9999"
            placeholder="50"
            value={form.xpOverride}
            onChange={(e) =>
              setForm((f) => ({ ...f, xpOverride: e.target.value }))
            }
            className="bg-background border-border h-11"
            data-ocid="workout_form.xp_input"
          />
        </div>
      </div>

      {/* Sets / Reps */}
      <div className="space-y-2">
        <Label
          className="text-foreground font-body font-medium"
          htmlFor="sets-reps"
        >
          Sets / Reps{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Input
          id="sets-reps"
          placeholder="e.g. 3×10, 4×8, 5×5"
          value={form.setsReps}
          onChange={(e) => setForm((f) => ({ ...f, setsReps: e.target.value }))}
          className="bg-background border-border h-11"
          data-ocid="workout_form.setsreps_input"
        />
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label
          className="text-foreground font-body font-medium"
          htmlFor="notes"
        >
          Notes{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Textarea
          id="notes"
          placeholder="How did it feel? Any PRs today?"
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          className="bg-background border-border resize-none"
          rows={3}
          data-ocid="workout_form.notes_textarea"
        />
      </div>

      {/* Submit */}
      <Button
        type="submit"
        disabled={
          logWorkout.isPending || !form.workoutType || !form.durationMinutes
        }
        className="w-full h-12 btn-blue rounded-xl font-body font-bold text-base gap-2"
        data-ocid="workout_form.submit_button"
      >
        <Dumbbell className="h-5 w-5" />
        {logWorkout.isPending ? "Saving…" : "Log Workout & Earn XP"}
      </Button>
    </form>
  );
}
