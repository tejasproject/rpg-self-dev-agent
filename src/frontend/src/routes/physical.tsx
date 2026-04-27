import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createRoute } from "@tanstack/react-router";
import { CheckCircle2, Dumbbell, Plus, Sword, Trash2, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { XPSetupModal } from "../components/XPSetupModal";
import {
  useAddXP,
  useDeleteActivityConfig,
  useGetActivityConfigs,
  useGetTodayActivityLogs,
  useLogActivity,
  useSaveActivityConfig,
  useUpdateActivityXP,
} from "../hooks/useBackend";
import type { ActivityConfig } from "../types";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/physical",
  component: PhysicalPage,
});

// ─── Constants ────────────────────────────────────────────────────────────────

const PHYSICAL_ICONS: Record<string, string> = {
  workout: "🏋️",
  "martial-arts": "🥋",
  running: "🏃",
  sports: "⚽",
};

function getIcon(id: string) {
  return PHYSICAL_ICONS[id] ?? "💪";
}

function todayDateLabel() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

// ─── Add Custom Dialog ────────────────────────────────────────────────────────

function AddCustomDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const save = useSaveActivityConfig();
  const [name, setName] = useState("");
  const [xp, setXp] = useState("30");

  async function handleSave() {
    if (!name.trim()) {
      toast.error("Enter an activity name");
      return;
    }
    const xpVal = Math.max(1, Number.parseInt(xp) || 30);
    await save.mutateAsync({
      name: name.trim(),
      category: "physical",
      xpReward: BigInt(xpVal),
      isCustom: true,
    });
    toast.success(`${name} added to Physical! 💪`);
    setName("");
    setXp("30");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="physical.add_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Add Physical Activity
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">
              Activity Name
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Swimming"
              className="bg-background"
              data-ocid="physical.add_name_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">XP Reward</Label>
            <Input
              type="number"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              placeholder="30"
              min="1"
              max="500"
              className="bg-background"
              data-ocid="physical.add_xp_input"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="physical.add_cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={save.isPending}
              data-ocid="physical.add_save_button"
            >
              Save Activity
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Toggle Activity Card (Workout / Martial Arts) ────────────────────────────

function ToggleActivityCard({
  config,
  loggedToday,
  ocidIndex,
}: {
  config: ActivityConfig;
  loggedToday: boolean;
  ocidIndex: number;
}) {
  const logActivity = useLogActivity();
  const addXP = useAddXP();
  const updateXP = useUpdateActivityXP();
  const [showXPSetup, setShowXPSetup] = useState(false);
  const [pending, setPending] = useState(false);

  const needsXPSetup = config.xpReward === 0n;

  async function doLog() {
    setPending(true);
    try {
      await logActivity.mutateAsync({
        activityId: config.id,
        value: undefined,
      });
      await addXP.mutateAsync(Number(config.xpReward));
      toast.success(
        `+${String(config.xpReward)} XP — ${config.name} logged! 💪`,
      );
    } finally {
      setPending(false);
    }
  }

  async function handleToggle() {
    if (loggedToday) return; // already done, can't un-log
    if (needsXPSetup) {
      setShowXPSetup(true);
    } else {
      await doLog();
    }
  }

  async function handleXPSave(xp: number) {
    await updateXP.mutateAsync({ id: config.id, xpReward: BigInt(xp) });
    setShowXPSetup(false);
    // Now log with updated XP (refetch will have new value, so we just use the typed xp)
    await logActivity.mutateAsync({ activityId: config.id, value: undefined });
    await addXP.mutateAsync(xp);
    toast.success(`+${xp} XP — ${config.name} logged! 💪`);
  }

  return (
    <>
      <div
        className="flex items-center gap-4 p-4 rounded-2xl border bg-card transition-smooth"
        style={{
          borderColor: loggedToday ? "oklch(0.65 0.22 145 / 0.6)" : undefined,
          backgroundColor: loggedToday
            ? "oklch(0.65 0.22 145 / 0.07)"
            : undefined,
        }}
        data-ocid={`physical.item.${ocidIndex}`}
      >
        <span className="text-2xl shrink-0">{getIcon(config.id)}</span>
        <div className="flex-1 min-w-0">
          <p className="font-body font-semibold text-foreground">
            {config.name}
          </p>
          <div className="flex items-center gap-1 mt-0.5">
            <Sword className="h-3 w-3 text-primary" />
            <span className="font-display text-xs font-bold text-primary">
              +{String(config.xpReward)} XP
            </span>
          </div>
        </div>
        <Button
          size="sm"
          onClick={handleToggle}
          disabled={loggedToday || pending}
          className={
            loggedToday
              ? "btn-green min-w-[110px] font-semibold gap-1.5"
              : "min-w-[110px] font-semibold gap-1.5"
          }
          variant={loggedToday ? "secondary" : "default"}
          data-ocid={`physical.toggle.${ocidIndex}`}
        >
          {loggedToday ? (
            <>
              <CheckCircle2 className="h-4 w-4" /> Done ✓
            </>
          ) : (
            <>
              <Zap className="h-4 w-4" /> Log it
            </>
          )}
        </Button>
      </div>

      <XPSetupModal
        activityName={config.name}
        open={showXPSetup}
        onSave={handleXPSave}
        onClose={() => setShowXPSetup(false)}
      />
    </>
  );
}

// ─── Running Card ─────────────────────────────────────────────────────────────

function RunningCard({
  config,
  ocidIndex,
}: {
  config: ActivityConfig;
  ocidIndex: number;
}) {
  const logActivity = useLogActivity();
  const addXP = useAddXP();
  const updateXP = useUpdateActivityXP();
  const [km, setKm] = useState("");
  const [showXPSetup, setShowXPSetup] = useState(false);
  const [pending, setPending] = useState(false);

  const needsXPSetup = config.xpReward === 0n;

  async function doLog() {
    if (!km.trim() || Number.parseFloat(km) <= 0) {
      toast.error("Enter a valid distance");
      return;
    }
    setPending(true);
    try {
      await logActivity.mutateAsync({
        activityId: config.id,
        value: `${km} km`,
      });
      await addXP.mutateAsync(Number(config.xpReward));
      toast.success(`+${String(config.xpReward)} XP — ${km} km run logged! 🏃`);
      setKm("");
    } finally {
      setPending(false);
    }
  }

  async function handleLog() {
    if (!km.trim() || Number.parseFloat(km) <= 0) {
      toast.error("Enter a valid distance");
      return;
    }
    if (needsXPSetup) {
      setShowXPSetup(true);
    } else {
      await doLog();
    }
  }

  async function handleXPSave(xp: number) {
    await updateXP.mutateAsync({ id: config.id, xpReward: BigInt(xp) });
    setShowXPSetup(false);
    setPending(true);
    try {
      await logActivity.mutateAsync({
        activityId: config.id,
        value: `${km} km`,
      });
      await addXP.mutateAsync(xp);
      toast.success(`+${xp} XP — ${km} km run logged! 🏃`);
      setKm("");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div
        className="p-4 rounded-2xl border border-border bg-card"
        data-ocid={`physical.item.${ocidIndex}`}
      >
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">🏃</span>
          <div className="flex-1 min-w-0">
            <p className="font-body font-semibold text-foreground">
              {config.name}
            </p>
            <div className="flex items-center gap-1">
              <Sword className="h-3 w-3 text-primary" />
              <span className="font-display text-xs font-bold text-primary">
                +{String(config.xpReward)} XP
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Input
            type="number"
            value={km}
            onChange={(e) => setKm(e.target.value)}
            placeholder="Distance in km"
            min="0.1"
            step="0.1"
            className="bg-background flex-1"
            data-ocid="physical.running_input"
          />
          <Button
            onClick={handleLog}
            disabled={pending || !km.trim()}
            className="shrink-0 gap-1.5 font-semibold"
            data-ocid="physical.running_log_button"
          >
            <Zap className="h-4 w-4" /> Log Run
          </Button>
        </div>
      </div>

      <XPSetupModal
        activityName={config.name}
        open={showXPSetup}
        onSave={handleXPSave}
        onClose={() => setShowXPSetup(false)}
      />
    </>
  );
}

// ─── Sports Card ──────────────────────────────────────────────────────────────

function SportsCard({
  config,
  ocidIndex,
}: {
  config: ActivityConfig;
  ocidIndex: number;
}) {
  const logActivity = useLogActivity();
  const addXP = useAddXP();
  const updateXP = useUpdateActivityXP();
  const [sport, setSport] = useState("");
  const [showXPSetup, setShowXPSetup] = useState(false);
  const [pending, setPending] = useState(false);

  const needsXPSetup = config.xpReward === 0n;

  async function doLog() {
    if (!sport.trim()) {
      toast.error("Enter a sport name");
      return;
    }
    setPending(true);
    try {
      await logActivity.mutateAsync({
        activityId: config.id,
        value: sport.trim(),
      });
      await addXP.mutateAsync(Number(config.xpReward));
      toast.success(`+${String(config.xpReward)} XP — ${sport} logged! ⚽`);
      setSport("");
    } finally {
      setPending(false);
    }
  }

  async function handleLog() {
    if (!sport.trim()) {
      toast.error("Enter a sport name");
      return;
    }
    if (needsXPSetup) {
      setShowXPSetup(true);
    } else {
      await doLog();
    }
  }

  async function handleXPSave(xp: number) {
    await updateXP.mutateAsync({ id: config.id, xpReward: BigInt(xp) });
    setShowXPSetup(false);
    setPending(true);
    try {
      await logActivity.mutateAsync({
        activityId: config.id,
        value: sport.trim(),
      });
      await addXP.mutateAsync(xp);
      toast.success(`+${xp} XP — ${sport} logged! ⚽`);
      setSport("");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div
        className="p-4 rounded-2xl border border-border bg-card"
        data-ocid={`physical.item.${ocidIndex}`}
      >
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">⚽</span>
          <div className="flex-1 min-w-0">
            <p className="font-body font-semibold text-foreground">
              {config.name}
            </p>
            <div className="flex items-center gap-1">
              <Sword className="h-3 w-3 text-primary" />
              <span className="font-display text-xs font-bold text-primary">
                +{String(config.xpReward)} XP
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Input
            value={sport}
            onChange={(e) => setSport(e.target.value)}
            placeholder="Sport name (e.g. Football)"
            className="bg-background flex-1"
            data-ocid="physical.sports_input"
          />
          <Button
            onClick={handleLog}
            disabled={pending || !sport.trim()}
            className="shrink-0 gap-1.5 font-semibold"
            data-ocid="physical.sports_log_button"
          >
            <Zap className="h-4 w-4" /> Log Sport
          </Button>
        </div>
      </div>

      <XPSetupModal
        activityName={config.name}
        open={showXPSetup}
        onSave={handleXPSave}
        onClose={() => setShowXPSetup(false)}
      />
    </>
  );
}

// ─── Custom Activity Card ─────────────────────────────────────────────────────

function CustomActivityCard({
  config,
  ocidIndex,
}: {
  config: ActivityConfig;
  ocidIndex: number;
}) {
  const logActivity = useLogActivity();
  const addXP = useAddXP();
  const deleteConfig = useDeleteActivityConfig();
  const updateXP = useUpdateActivityXP();
  const [showXPSetup, setShowXPSetup] = useState(false);
  const [pending, setPending] = useState(false);

  const needsXPSetup = config.xpReward === 0n;

  async function doLog() {
    setPending(true);
    try {
      await logActivity.mutateAsync({
        activityId: config.id,
        value: undefined,
      });
      await addXP.mutateAsync(Number(config.xpReward));
      toast.success(
        `+${String(config.xpReward)} XP — ${config.name} logged! 💪`,
      );
    } finally {
      setPending(false);
    }
  }

  async function handleLog() {
    if (needsXPSetup) {
      setShowXPSetup(true);
    } else {
      await doLog();
    }
  }

  async function handleXPSave(xp: number) {
    await updateXP.mutateAsync({ id: config.id, xpReward: BigInt(xp) });
    setShowXPSetup(false);
    await logActivity.mutateAsync({ activityId: config.id, value: undefined });
    await addXP.mutateAsync(xp);
    toast.success(`+${xp} XP — ${config.name} logged! 💪`);
  }

  async function handleDelete() {
    await deleteConfig.mutateAsync(config.id);
    toast.success(`${config.name} removed`);
  }

  return (
    <>
      <div
        className="flex items-center gap-4 p-4 rounded-2xl border border-border bg-card"
        data-ocid={`physical.custom.${ocidIndex}`}
      >
        <span className="text-2xl shrink-0">💪</span>
        <div className="flex-1 min-w-0">
          <p className="font-body font-semibold text-foreground truncate">
            {config.name}
          </p>
          <div className="flex items-center gap-1 mt-0.5">
            <Sword className="h-3 w-3 text-primary" />
            <span className="font-display text-xs font-bold text-primary">
              +{String(config.xpReward)} XP
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            onClick={handleLog}
            disabled={pending}
            className="gap-1 font-semibold"
            data-ocid={`physical.custom_log.${ocidIndex}`}
          >
            <Zap className="h-3.5 w-3.5" /> Log
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleDelete}
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            data-ocid={`physical.custom_delete.${ocidIndex}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <XPSetupModal
        activityName={config.name}
        open={showXPSetup}
        onSave={handleXPSave}
        onClose={() => setShowXPSetup(false)}
      />
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

function PhysicalPage() {
  const { data: configs = [] } = useGetActivityConfigs();
  const { data: todayLogs = [] } = useGetTodayActivityLogs();
  const [showAdd, setShowAdd] = useState(false);

  const physical = configs.filter((c) => c.category === "physical");
  const defaultIds = ["workout", "martial-arts", "running", "sports"];
  const defaultActivities = physical.filter((c) => defaultIds.includes(c.id));
  const customActivities = physical.filter((c) => !defaultIds.includes(c.id));
  const todayPhysical = todayLogs.filter((l) => l.category === "physical");

  function wasLoggedToday(activityId: string) {
    return todayPhysical.some((l) => l.activityId === activityId);
  }

  function getConfig(id: string): ActivityConfig | undefined {
    return defaultActivities.find((c) => c.id === id);
  }

  const workoutConfig = getConfig("workout");
  const martialConfig = getConfig("martial-arts");
  const runningConfig = getConfig("running");
  const sportsConfig = getConfig("sports");

  const totalXP = todayPhysical.reduce((sum, l) => sum + Number(l.xpEarned), 0);

  return (
    <div className="min-h-screen bg-background pb-24" data-ocid="physical.page">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 pt-10 pb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-[oklch(0.6_0.22_220)]/15 flex items-center justify-center">
              <Dumbbell className="h-5 w-5 text-[oklch(0.6_0.22_220)]" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-black text-foreground leading-tight">
                💪 Physical
              </h1>
              <p className="text-xs text-muted-foreground font-body mt-0.5">
                {todayDateLabel()}
              </p>
            </div>
          </div>
          {totalXP > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 shrink-0">
              <Sword className="h-3.5 w-3.5 text-primary" />
              <span className="font-display text-sm font-bold text-primary">
                +{totalXP} XP today
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pt-5 space-y-6">
        {/* Default Activities */}
        <div className="space-y-3">
          <h2 className="font-display text-xs font-bold text-muted-foreground uppercase tracking-widest">
            Activities
          </h2>

          {/* Workout */}
          {workoutConfig && (
            <ToggleActivityCard
              config={workoutConfig}
              loggedToday={wasLoggedToday("workout")}
              ocidIndex={1}
            />
          )}

          {/* Martial Arts */}
          {martialConfig && (
            <ToggleActivityCard
              config={martialConfig}
              loggedToday={wasLoggedToday("martial-arts")}
              ocidIndex={2}
            />
          )}

          {/* Running */}
          {runningConfig && (
            <RunningCard config={runningConfig} ocidIndex={3} />
          )}

          {/* Sports */}
          {sportsConfig && <SportsCard config={sportsConfig} ocidIndex={4} />}
        </div>

        {/* Custom Activities */}
        {customActivities.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-display text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Custom
            </h2>
            {customActivities.map((config, i) => (
              <CustomActivityCard
                key={config.id}
                config={config}
                ocidIndex={i + 1}
              />
            ))}
          </div>
        )}

        {/* Add New */}
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="w-full flex items-center gap-4 p-4 rounded-2xl border border-dashed border-border bg-transparent hover:border-primary/40 hover:bg-primary/5 transition-smooth"
          data-ocid="physical.add_button"
        >
          <div className="h-10 w-10 rounded-xl border border-dashed border-muted-foreground/30 flex items-center justify-center">
            <Plus className="h-5 w-5 text-muted-foreground" />
          </div>
          <span className="font-body font-medium text-muted-foreground">
            Add new activity
          </span>
        </button>

        {/* Today's Log */}
        {todayPhysical.length > 0 && (
          <div>
            <h2 className="font-display text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
              Today's Log
            </h2>
            <div className="space-y-2">
              {todayPhysical.map((log, i) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-muted/40 border border-border"
                  data-ocid={`physical.log.${i + 1}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="h-4 w-4 text-[oklch(0.65_0.22_145)] shrink-0" />
                    <span className="font-body text-sm text-foreground truncate">
                      {log.activityName}
                      {log.value[0] ? ` — ${log.value[0]}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-3">
                    <Badge
                      variant="secondary"
                      className="font-display text-xs font-bold text-primary px-2"
                    >
                      +{String(log.xpEarned)} XP
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <AddCustomDialog open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  );
}
