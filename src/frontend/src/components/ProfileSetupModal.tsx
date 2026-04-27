import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Ruler, Save, Sword, User, Weight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useSaveProfile } from "../hooks/useBackend";

interface ProfileSetupModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProfileSetupModal({ open, onClose }: ProfileSetupModalProps) {
  const [name, setName] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const saveProfile = useSaveProfile();

  const handleSave = () => {
    if (!name.trim()) return;
    const weightKg = Number.parseFloat(weight) || 0;
    const heightCm = Number.parseFloat(height) || 0;
    saveProfile.mutate(
      { name: name.trim(), weightKg, heightCm },
      { onSuccess: onClose },
    );
  };

  const isValid = name.trim().length > 0;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-ocid="profile_setup.dialog"
          />
          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
          >
            <div className="w-full max-w-sm rounded-2xl border border-primary/30 bg-card shadow-2xl shadow-primary/10 p-6">
              {/* Header */}
              <div className="mb-6 flex flex-col items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-primary/50 bg-gradient-to-br from-primary/20 to-[oklch(0.6_0.22_220)]/20 text-4xl shadow-lg shadow-primary/20">
                  ⚔️
                </div>
                <div className="text-center">
                  <h2 className="font-display text-2xl font-black text-foreground">
                    Welcome, Warrior
                  </h2>
                  <p className="mt-1 font-body text-sm text-muted-foreground">
                    Set up your profile to begin your journey
                  </p>
                </div>
              </div>

              {/* Fields */}
              <div className="space-y-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="profile-name"
                    className="flex items-center gap-1.5 font-body text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    <User className="h-3.5 w-3.5" />
                    Your Name
                  </Label>
                  <Input
                    id="profile-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ryu, Kenshin, Alex…"
                    className="font-body"
                    data-ocid="profile_setup.name_input"
                    autoFocus
                  />
                </div>

                {/* Weight + Height row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="profile-weight"
                      className="flex items-center gap-1.5 font-body text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      <Weight className="h-3.5 w-3.5" />
                      Weight (kg)
                    </Label>
                    <Input
                      id="profile-weight"
                      type="number"
                      min="1"
                      max="300"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="70"
                      className="font-body"
                      data-ocid="profile_setup.weight_input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="profile-height"
                      className="flex items-center gap-1.5 font-body text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      <Ruler className="h-3.5 w-3.5" />
                      Height (cm)
                    </Label>
                    <Input
                      id="profile-height"
                      type="number"
                      min="50"
                      max="300"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      placeholder="175"
                      className="font-body"
                      data-ocid="profile_setup.height_input"
                    />
                  </div>
                </div>
              </div>

              {/* Save button */}
              <Button
                className="mt-6 w-full gap-2 font-display font-bold"
                onClick={handleSave}
                disabled={!isValid || saveProfile.isPending}
                data-ocid="profile_setup.submit_button"
              >
                <Save className="h-4 w-4" />
                {saveProfile.isPending ? "Saving…" : "Begin Journey"}
                <Sword className="h-4 w-4" />
              </Button>

              <p className="mt-3 text-center font-body text-xs text-muted-foreground">
                You can update this anytime from Settings
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
