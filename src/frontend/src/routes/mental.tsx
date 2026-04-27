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
import { Textarea } from "@/components/ui/textarea";
import { createRoute } from "@tanstack/react-router";
import { Brain, CheckCircle2, Plus, Sparkles, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddXP,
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
  path: "/mental",
  component: MentalPage,
});

// ─── Constants ────────────────────────────────────────────────────────────────

const ACCENT = "oklch(0.72 0.18 185)";

const MENTAL_ICONS: Record<string, string> = {
  reading: "📖",
  meditation: "🧘",
  "no-distraction": "🚫",
  "diary-entry": "📓",
};

const MENTAL_SUBTITLES: Record<string, string> = {
  reading: "Did you read today?",
  meditation: "Did you meditate today?",
  "no-distraction": "Avoided social media & distractions?",
  "diary-entry": "Write your thoughts for the day",
};

function getIcon(id: string) {
  return MENTAL_ICONS[id] ?? "🧠";
}

function getSubtitle(id: string, name: string) {
  return MENTAL_SUBTITLES[id] ?? `Did you do ${name} today?`;
}

function formatTime(ts: bigint) {
  return new Date(Number(ts)).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── XP Setup Modal ───────────────────────────────────────────────────────────

function XPSetupModal({
  config,
  open,
  onClose,
  onDone,
}: {
  config: ActivityConfig;
  open: boolean;
  onClose: () => void;
  onDone: (xp: number) => void;
}) {
  const [xp, setXp] = useState("25");
  const updateXP = useUpdateActivityXP();

  async function handleSave() {
    const val = Math.max(1, Math.min(500, Number.parseInt(xp) || 25));
    await updateXP.mutateAsync({ id: config.id, xpReward: BigInt(val) });
    onDone(val);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="mental.xp_setup_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[oklch(0.72_0.18_185)]" />
            Set XP for {config.name}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-1">
          <p className="text-sm text-muted-foreground">
            How much XP should{" "}
            <span className="text-foreground font-semibold">{config.name}</span>{" "}
            earn per session?
          </p>
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">XP Reward</Label>
            <Input
              type="number"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              placeholder="25"
              min="1"
              max="500"
              className="bg-background"
              data-ocid="mental.xp_setup_input"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="mental.xp_setup_cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={updateXP.isPending}
              data-ocid="mental.xp_setup_save_button"
            >
              Save & Log
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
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
  const [xp, setXp] = useState("25");

  async function handleSave() {
    if (!name.trim()) {
      toast.error("Enter an activity name");
      return;
    }
    await save.mutateAsync({
      name: name.trim(),
      category: "mental",
      xpReward: BigInt(Math.max(1, Number.parseInt(xp) || 25)),
      isCustom: true,
    });
    toast.success(`${name.trim()} added to Mental!`);
    setName("");
    setXp("25");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="mental.add_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Add Mental Activity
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
              placeholder="e.g. Journaling, Breathing"
              className="bg-background"
              data-ocid="mental.add_name_input"
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">XP Reward</Label>
            <Input
              type="number"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              placeholder="25"
              min="1"
              max="500"
              className="bg-background"
              data-ocid="mental.add_xp_input"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="mental.add_cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={save.isPending}
              data-ocid="mental.add_save_button"
            >
              Save Activity
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Diary Card ───────────────────────────────────────────────────────────────

function DiaryCard({
  config,
  loggedToday,
  loggedAt,
  index,
}: {
  config: ActivityConfig;
  loggedToday: boolean;
  loggedAt: bigint | null;
  index: number;
}) {
  const logActivity = useLogActivity();
  const addXP = useAddXP();
  const updateXP = useUpdateActivityXP();
  const [expanded, setExpanded] = useState(false);
  const [entry, setEntry] = useState("");
  const [showXPSetup, setShowXPSetup] = useState(false);

  async function handleLog(xpOverride?: number) {
    const xp = xpOverride ?? Number(config.xpReward);
    await logActivity.mutateAsync({
      activityId: config.id,
      value: entry.trim() || undefined,
    });
    await addXP.mutateAsync(xp);
    toast.success(`📓 Diary saved! +${xp} XP`);
    setEntry("");
    setExpanded(false);
  }

  async function handleSaveWithXPCheck() {
    if (Number(config.xpReward) === 0) {
      setShowXPSetup(true);
    } else {
      await handleLog();
    }
  }

  const isPending = logActivity.isPending || addXP.isPending;

  return (
    <>
      <div
        className="rounded-2xl border border-border bg-card overflow-hidden transition-smooth"
        style={
          expanded ? { borderColor: `${ACCENT.replace("oklch", "oklch")}` } : {}
        }
        data-ocid={`mental.item.${index}`}
      >
        {/* Card header — tap to expand */}
        <button
          type="button"
          onClick={() => !loggedToday && setExpanded((v) => !v)}
          className="w-full flex items-center gap-4 p-4 text-left hover:bg-[oklch(0.72_0.18_185)]/5 transition-smooth"
        >
          <span className="text-2xl shrink-0">📓</span>
          <div className="flex-1 min-w-0">
            <p className="font-body font-semibold text-foreground">
              Diary Entry
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {loggedToday
                ? `Saved at ${loggedAt ? formatTime(loggedAt) : "–"}`
                : "Write your thoughts for the day"}
            </p>
          </div>
          {loggedToday ? (
            <CheckCircle2
              className="h-6 w-6 shrink-0"
              style={{ color: ACCENT }}
            />
          ) : Number(config.xpReward) === 0 ? (
            <Badge
              variant="outline"
              className="text-xs shrink-0 border-dashed text-muted-foreground"
            >
              Set XP
            </Badge>
          ) : (
            <div
              className="flex items-center gap-1 shrink-0"
              style={{ color: ACCENT }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="font-display text-sm font-bold">
                +{String(config.xpReward)} XP
              </span>
            </div>
          )}
        </button>

        {/* Expanded diary area */}
        {expanded && !loggedToday && (
          <div className="px-4 pb-4 space-y-3 border-t border-border/60 pt-3">
            <Textarea
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
              placeholder="What's on your mind today? (optional)"
              rows={4}
              className="bg-background resize-none text-sm"
              data-ocid="mental.diary_textarea"
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setExpanded(false)}
                data-ocid="mental.diary_cancel_button"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="flex-1"
                onClick={handleSaveWithXPCheck}
                disabled={isPending}
                style={{ backgroundColor: ACCENT }}
                data-ocid="mental.diary_save_button"
              >
                Save Entry ✨
              </Button>
            </div>
          </div>
        )}
      </div>

      <XPSetupModal
        config={config}
        open={showXPSetup}
        onClose={() => setShowXPSetup(false)}
        onDone={async (xp) => {
          await updateXP.mutateAsync({
            id: config.id,
            xpReward: BigInt(xp),
          });
          setShowXPSetup(false);
          await handleLog(xp);
        }}
      />
    </>
  );
}

// ─── Toggle Activity Card ─────────────────────────────────────────────────────

function ToggleCard({
  config,
  loggedToday,
  loggedAt,
  index,
}: {
  config: ActivityConfig;
  loggedToday: boolean;
  loggedAt: bigint | null;
  index: number;
}) {
  const logActivity = useLogActivity();
  const addXP = useAddXP();
  const [showXPSetup, setShowXPSetup] = useState(false);

  async function handleToggle(xpOverride?: number) {
    if (loggedToday) return; // already done, can't unlog
    const xp = xpOverride ?? Number(config.xpReward);
    await logActivity.mutateAsync({ activityId: config.id });
    await addXP.mutateAsync(xp);
    toast.success(`${getIcon(config.id)} ${config.name} done! +${xp} XP 🧠`);
  }

  async function handleClick() {
    if (loggedToday) return;
    if (Number(config.xpReward) === 0) {
      setShowXPSetup(true);
    } else {
      await handleToggle();
    }
  }

  const isPending = logActivity.isPending || addXP.isPending;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-smooth text-left ${
          loggedToday
            ? "border-[oklch(0.72_0.18_185)]/50 bg-[oklch(0.72_0.18_185)]/8 cursor-default"
            : "border-border bg-card hover:border-[oklch(0.72_0.18_185)]/60 hover:bg-[oklch(0.72_0.18_185)]/5"
        }`}
        data-ocid={`mental.item.${index}`}
      >
        <span className="text-2xl shrink-0">{getIcon(config.id)}</span>
        <div className="flex-1 min-w-0">
          <p className="font-body font-semibold text-foreground">
            {config.name}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {loggedToday
              ? `Done at ${loggedAt ? formatTime(loggedAt) : "–"}`
              : getSubtitle(config.id, config.name)}
          </p>
        </div>

        {loggedToday ? (
          <CheckCircle2
            className="h-6 w-6 shrink-0"
            style={{ color: ACCENT }}
          />
        ) : Number(config.xpReward) === 0 ? (
          <Badge
            variant="outline"
            className="text-xs shrink-0 border-dashed text-muted-foreground"
          >
            Set XP
          </Badge>
        ) : (
          <div
            className="flex items-center gap-1 shrink-0"
            style={{ color: ACCENT }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="font-display text-sm font-bold">
              +{String(config.xpReward)} XP
            </span>
          </div>
        )}
      </button>

      <XPSetupModal
        config={config}
        open={showXPSetup}
        onClose={() => setShowXPSetup(false)}
        onDone={async (xp) => {
          setShowXPSetup(false);
          await handleToggle(xp);
        }}
      />
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

function MentalPage() {
  const { data: configs = [] } = useGetActivityConfigs();
  const { data: todayLogs = [] } = useGetTodayActivityLogs();
  const [showAdd, setShowAdd] = useState(false);

  const mental = configs.filter((c) => c.category === "mental");
  const todayMental = todayLogs.filter((l) => l.category === "mental");
  const totalXPToday = todayMental.reduce(
    (sum, l) => sum + Number(l.xpEarned),
    0,
  );

  // Map activityId -> most recent log for today
  const loggedMap = new Map<string, bigint>();
  for (const log of todayMental) {
    if (!loggedMap.has(log.activityId)) {
      loggedMap.set(log.activityId, log.timestamp);
    }
  }

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-background pb-24" data-ocid="mental.page">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 pt-10 pb-5">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${ACCENT}22` }}
          >
            <Brain className="h-5 w-5" style={{ color: ACCENT }} />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-2xl font-black text-foreground leading-tight">
              🧘 Mental
            </h1>
            <p className="text-xs text-muted-foreground font-body">{today}</p>
          </div>
          {totalXPToday > 0 && (
            <div
              className="flex items-center gap-1.5 shrink-0 px-3 py-1.5 rounded-full"
              style={{ backgroundColor: `${ACCENT}22` }}
            >
              <Zap className="h-3.5 w-3.5" style={{ color: ACCENT }} />
              <span
                className="font-display text-sm font-black"
                style={{ color: ACCENT }}
              >
                +{totalXPToday} XP
              </span>
            </div>
          )}
        </div>

        {/* Today completion bars */}
        {mental.length > 0 && (
          <div className="mt-4 flex gap-1.5">
            {mental.map((c) => (
              <div
                key={c.id}
                className="h-1 flex-1 rounded-full"
                style={{
                  backgroundColor: loggedMap.has(c.id)
                    ? ACCENT
                    : "oklch(0.35 0 0)",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Activity cards */}
      <div className="px-4 pt-5 space-y-3">
        {mental.map((config, i) =>
          config.id === "diary-entry" ? (
            <DiaryCard
              key={config.id}
              config={config}
              loggedToday={loggedMap.has(config.id)}
              loggedAt={loggedMap.get(config.id) ?? null}
              index={i + 1}
            />
          ) : (
            <ToggleCard
              key={config.id}
              config={config}
              loggedToday={loggedMap.has(config.id)}
              loggedAt={loggedMap.get(config.id) ?? null}
              index={i + 1}
            />
          ),
        )}

        {/* Add new */}
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="w-full flex items-center gap-4 p-4 rounded-2xl border border-dashed border-border bg-transparent hover:border-[oklch(0.72_0.18_185)]/40 hover:bg-[oklch(0.72_0.18_185)]/5 transition-smooth"
          data-ocid="mental.add_button"
        >
          <div className="h-10 w-10 rounded-xl border border-dashed border-muted-foreground/40 flex items-center justify-center">
            <Plus className="h-5 w-5 text-muted-foreground" />
          </div>
          <span className="font-body font-medium text-muted-foreground">
            + Add New Mental Activity
          </span>
        </button>
      </div>

      {/* Today's session log */}
      {todayMental.length > 0 && (
        <div className="px-4 pt-7">
          <h2 className="font-display text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
            Today's Sessions
          </h2>
          <div className="rounded-2xl border border-border bg-card overflow-hidden divide-y divide-border/50">
            {todayMental.map((log, i) => (
              <div
                key={log.id}
                className="flex items-center justify-between px-4 py-3"
                data-ocid={`mental.log.${i + 1}`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">{getIcon(log.activityId)}</span>
                  <div>
                    <p className="font-body text-sm text-foreground">
                      {log.activityName}
                    </p>
                    {log.value[0] && (
                      <p className="text-xs text-muted-foreground line-clamp-1 max-w-[180px]">
                        {log.value[0]}
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className="font-display text-xs font-black"
                  style={{ color: ACCENT }}
                >
                  +{String(log.xpEarned)} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <AddCustomDialog open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  );
}
