import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Sword } from "lucide-react";
import { useState } from "react";

interface XPSetupModalProps {
  activityName: string;
  open: boolean;
  onSave: (xp: number) => Promise<void> | void;
  onClose: () => void;
}

export function XPSetupModal({
  activityName,
  open,
  onSave,
  onClose,
}: XPSetupModalProps) {
  const [xp, setXp] = useState(20);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(xp);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="xp_setup.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <Sword className="h-5 w-5 text-primary" />
            Set XP Reward
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          <p className="text-sm text-muted-foreground leading-relaxed">
            How much XP should{" "}
            <span className="text-foreground font-semibold">
              {activityName}
            </span>{" "}
            reward each time you complete it?
          </p>

          {/* XP preview badge */}
          <div className="flex justify-center">
            <div className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-primary/10 border border-primary/20">
              <Sword className="h-5 w-5 text-primary" />
              <span className="font-display text-3xl font-black text-primary">
                +{xp}
              </span>
              <span className="font-body text-sm text-primary/70">XP</span>
            </div>
          </div>

          {/* Slider */}
          <div className="space-y-3 px-1">
            <Slider
              min={1}
              max={100}
              step={1}
              value={[xp]}
              onValueChange={([v]) => setXp(v)}
              className="w-full"
              data-ocid="xp_setup.slider"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1 XP (light)</span>
              <span>50 XP (solid)</span>
              <span>100 XP (hard)</span>
            </div>
          </div>

          {/* Manual input */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">
              Or type exact value
            </Label>
            <Input
              type="number"
              value={xp}
              onChange={(e) => {
                const v = Math.min(100, Math.max(1, Number(e.target.value)));
                setXp(Number.isNaN(v) ? 1 : v);
              }}
              min={1}
              max={100}
              className="bg-background"
              data-ocid="xp_setup.input"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="xp_setup.cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={saving}
              data-ocid="xp_setup.save_button"
            >
              Save & Log Activity
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
