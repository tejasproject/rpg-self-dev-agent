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
import { Swords, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLogMartialArts } from "../hooks/useBackend";
import { useCharacter } from "../hooks/useCharacter";

const MARTIAL_ARTS_STYLES = [
  "Karate",
  "Boxing",
  "Muay Thai",
  "Jiu-Jitsu",
  "Taekwondo",
  "Other",
];

interface MartialArtsFormProps {
  onSuccess?: () => void;
}

export function MartialArtsForm({ onSuccess }: MartialArtsFormProps) {
  const logSession = useLogMartialArts();
  const { addXP } = useCharacter();

  const [form, setForm] = useState({
    style: "",
    techniquesPracticed: "",
    sparringRounds: "",
    durationMinutes: "",
    notes: "",
    xpReward: "75",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.style || !form.techniquesPracticed || !form.durationMinutes)
      return;

    const xpOverride = Number.parseInt(form.xpReward) || 75;

    try {
      const result = await logSession.mutateAsync({
        style: form.style,
        techniquesPracticed: form.techniquesPracticed,
        sparringRounds: Number.parseInt(form.sparringRounds) || 0,
        durationMinutes: Number.parseInt(form.durationMinutes),
        notes: form.notes || null,
      });

      // Award either the computed XP from the backend or our custom override
      const xpToAward = Math.max(result.xpEarned, xpOverride);
      await addXP(xpToAward);

      toast.success(`Session logged! +${xpToAward} XP`, {
        description: `${form.style} session recorded successfully.`,
      });

      setForm({
        style: "",
        techniquesPracticed: "",
        sparringRounds: "",
        durationMinutes: "",
        notes: "",
        xpReward: "75",
      });

      onSuccess?.();
    } catch {
      toast.error("Failed to log session");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 px-4 pt-4 pb-6"
      data-ocid="martial_arts.log_form"
    >
      {/* Style selector */}
      <div className="space-y-2">
        <Label className="text-foreground font-body font-medium">Style</Label>
        <Select
          value={form.style}
          onValueChange={(v) => setForm((f) => ({ ...f, style: v }))}
        >
          <SelectTrigger
            className="bg-muted border-border h-12 rounded-xl"
            data-ocid="martial_arts.style_select"
          >
            <SelectValue placeholder="Select martial arts style…" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            {MARTIAL_ARTS_STYLES.map((s) => (
              <SelectItem key={s} value={s} className="font-body">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Techniques practiced */}
      <div className="space-y-2">
        <Label className="text-foreground font-body font-medium">
          Techniques Practiced
        </Label>
        <Input
          placeholder="e.g. Roundhouse kick, Guard pass, Jab-cross combo"
          value={form.techniquesPracticed}
          onChange={(e) =>
            setForm((f) => ({ ...f, techniquesPracticed: e.target.value }))
          }
          className="bg-muted border-border h-12 rounded-xl"
          data-ocid="martial_arts.techniques_input"
        />
      </div>

      {/* Duration & Sparring in a 2-col grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-foreground font-body font-medium">
            Duration (min)
          </Label>
          <Input
            type="number"
            min="1"
            placeholder="60"
            value={form.durationMinutes}
            onChange={(e) =>
              setForm((f) => ({ ...f, durationMinutes: e.target.value }))
            }
            className="bg-muted border-border h-12 rounded-xl"
            data-ocid="martial_arts.duration_input"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-foreground font-body font-medium flex items-center gap-1">
            <Swords className="h-3.5 w-3.5 text-[oklch(0.65_0.22_145)]" />
            Sparring Rounds
          </Label>
          <Input
            type="number"
            min="0"
            placeholder="0"
            value={form.sparringRounds}
            onChange={(e) =>
              setForm((f) => ({ ...f, sparringRounds: e.target.value }))
            }
            className="bg-muted border-border h-12 rounded-xl"
            data-ocid="martial_arts.sparring_input"
          />
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label className="text-foreground font-body font-medium">
          Notes (optional)
        </Label>
        <Textarea
          placeholder="Key takeaways, areas to improve, instructor feedback…"
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          className="bg-muted border-border resize-none rounded-xl"
          rows={3}
          data-ocid="martial_arts.notes_textarea"
        />
      </div>

      {/* XP Reward */}
      <div className="space-y-2">
        <Label className="text-foreground font-body font-medium flex items-center gap-1">
          <Zap className="h-3.5 w-3.5 text-[oklch(0.7_0.2_65)]" />
          XP Reward
        </Label>
        <Input
          type="number"
          min="1"
          placeholder="75"
          value={form.xpReward}
          onChange={(e) => setForm((f) => ({ ...f, xpReward: e.target.value }))}
          className="bg-muted border-border h-12 rounded-xl"
          data-ocid="martial_arts.xp_input"
        />
        <p className="text-xs text-muted-foreground font-body">
          Final XP may be higher based on duration and sparring rounds.
        </p>
      </div>

      {/* Submit button */}
      <Button
        type="submit"
        disabled={
          logSession.isPending ||
          !form.style ||
          !form.techniquesPracticed ||
          !form.durationMinutes
        }
        className="w-full btn-green h-13 rounded-xl font-display font-bold text-base transition-smooth disabled:opacity-50"
        data-ocid="martial_arts.submit_button"
      >
        {logSession.isPending ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
            Logging…
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Log Session +XP
          </span>
        )}
      </Button>
    </form>
  );
}
