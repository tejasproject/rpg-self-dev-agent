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
import { CheckCircle2, Music2, Plus, Sparkles, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAddXP,
  useGetActivityConfigs,
  useGetActivityLogs,
  useGetTodayActivityLogs,
  useLogActivity,
  useSaveActivityConfig,
  useUpdateActivityXP,
} from "../hooks/useBackend";
import type { ActivityConfig } from "../types";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/recreation",
  component: RecreationPage,
});

// ─── Icon map ─────────────────────────────────────────────────────────────────

const REC_ICONS: Record<string, string> = {
  guitar: "🎸",
  drawing: "🎨",
};

function getIcon(id: string, emoji?: string) {
  if (emoji) return emoji;
  return REC_ICONS[id] ?? "🎯";
}

// ─── Streak helper ────────────────────────────────────────────────────────────

function computeStreak(
  logs: { activityId: string; timestamp: bigint }[],
  activityId: string,
): number {
  const days = logs
    .filter((l) => l.activityId === activityId)
    .map((l) => {
      const d = new Date(Number(l.timestamp));
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    });

  const unique = Array.from(new Set(days)).sort((a, b) => b - a);
  if (unique.length === 0) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayMs = today.getTime();
  const dayMs = 86_400_000;

  if (unique[0] !== todayMs && unique[0] !== todayMs - dayMs) return 0;

  let streak = 1;
  for (let i = 1; i < unique.length; i++) {
    if (unique[i - 1] - unique[i] === dayMs) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

// ─── Confetti burst ───────────────────────────────────────────────────────────

function ConfettiBurst({ active }: { active: boolean }) {
  if (!active) return null;
  const particles = Array.from({ length: 14 }, (_, i) => i);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      {particles.map((i) => (
        <span
          key={i}
          className="absolute w-2 h-2 rounded-full animate-confetti"
          style={{
            left: `${Math.random() * 100}%`,
            top: "40%",
            background: [
              "oklch(0.75 0.25 145)",
              "oklch(0.75 0.22 300)",
              "oklch(0.8 0.2 65)",
              "oklch(0.7 0.22 220)",
              "oklch(0.85 0.18 30)",
            ][i % 5],
            animationDelay: `${i * 0.06}s`,
          }}
        />
      ))}
    </div>
  );
}

// ─── XP Setup Modal ───────────────────────────────────────────────────────────

function XPSetupModal({
  config,
  open,
  onClose,
  onConfirm,
}: {
  config: ActivityConfig;
  open: boolean;
  onClose: () => void;
  onConfirm: (xp: number) => void;
}) {
  const [xp, setXp] = useState(String(Number(config.xpReward)));
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="recreation.xp_setup_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[oklch(0.75_0.22_145)]" />
            Set XP for {config.name}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground pb-1">
          First time! How much XP do you want to earn each time you{" "}
          <strong className="text-foreground">
            {config.name.toLowerCase()}
          </strong>
          ?
        </p>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label className="text-sm text-muted-foreground">XP Reward</Label>
            <Input
              type="number"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              min="1"
              max="500"
              className="bg-background"
              data-ocid="recreation.xp_setup_input"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="recreation.xp_setup_cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-[oklch(0.55_0.22_145)] hover:bg-[oklch(0.6_0.22_145)] text-white"
              onClick={() =>
                onConfirm(Number.parseInt(xp) || Number(config.xpReward))
              }
              data-ocid="recreation.xp_setup_confirm_button"
            >
              <Zap className="h-4 w-4 mr-1" /> Save & Log
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Activity Card ────────────────────────────────────────────────────────────

function ActivityCard({
  config,
  streak,
  doneToday,
  index,
}: {
  config: ActivityConfig;
  streak: number;
  doneToday: boolean;
  index: number;
}) {
  const logActivity = useLogActivity();
  const addXP = useAddXP();
  const updateXP = useUpdateActivityXP();
  const [celebrating, setCelebrating] = useState(false);
  const [showXPSetup, setShowXPSetup] = useState(false);
  const firstUseRef = useRef(!config.isCustom && Number(config.xpReward) === 0);
  // Track whether XP has been configured (non-zero means it has)
  const hasConfiguredXP = Number(config.xpReward) > 0;

  async function doLog(xp: number) {
    setCelebrating(true);
    await logActivity.mutateAsync({ activityId: config.id });
    await addXP.mutateAsync(xp);
    toast.success(`🎉 +${xp} XP — ${config.name} session logged!`, {
      duration: 3000,
    });
    setTimeout(() => setCelebrating(false), 1200);
  }

  async function handleTap() {
    if (doneToday) return;
    // First time: show XP setup for default activities with xpReward=0
    if (!hasConfiguredXP && !config.isCustom) {
      firstUseRef.current = true;
      setShowXPSetup(true);
      return;
    }
    await doLog(Number(config.xpReward));
  }

  async function handleXPConfirm(xp: number) {
    setShowXPSetup(false);
    await updateXP.mutateAsync({ id: config.id, xpReward: BigInt(xp) });
    await doLog(xp);
  }

  const icon = getIcon(
    config.id,
    config.isCustom ? undefined : REC_ICONS[config.id],
  );

  return (
    <>
      <button
        type="button"
        onClick={handleTap}
        disabled={doneToday || logActivity.isPending}
        className={[
          "relative w-full flex items-center gap-4 p-4 rounded-2xl border transition-smooth text-left",
          doneToday
            ? "border-[oklch(0.55_0.22_145)]/50 bg-[oklch(0.55_0.22_145)]/10 cursor-default"
            : "border-border bg-card hover:border-[oklch(0.65_0.22_145)]/60 hover:bg-[oklch(0.65_0.22_145)]/5 active:scale-[0.98]",
        ].join(" ")}
        data-ocid={`recreation.item.${index}`}
      >
        <ConfettiBurst active={celebrating} />

        {/* Icon */}
        <div
          className={[
            "h-12 w-12 rounded-xl flex items-center justify-center text-2xl shrink-0 transition-smooth",
            doneToday ? "bg-[oklch(0.55_0.22_145)]/20" : "bg-muted/60",
          ].join(" ")}
        >
          {icon}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-body font-semibold text-foreground truncate">
              {config.name}
            </p>
            {streak > 0 && (
              <span
                className="text-sm font-bold shrink-0"
                title={`${streak}-day streak`}
              >
                🔥{streak}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {doneToday ? "✅ Done for today!" : "Tap to log a session"}
          </p>
        </div>

        {/* XP + done check */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          {doneToday ? (
            <CheckCircle2 className="h-5 w-5 text-[oklch(0.65_0.22_145)]" />
          ) : (
            <div className="flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-[oklch(0.65_0.22_145)]" />
              <span className="font-display text-sm font-bold text-[oklch(0.65_0.22_145)]">
                +{String(config.xpReward)} XP
              </span>
            </div>
          )}
          {config.isCustom && (
            <Badge
              variant="outline"
              className="text-[10px] px-1.5 py-0 border-[oklch(0.65_0.22_145)]/40 text-[oklch(0.65_0.22_145)]"
            >
              Custom
            </Badge>
          )}
        </div>
      </button>

      <XPSetupModal
        config={config}
        open={showXPSetup}
        onClose={() => setShowXPSetup(false)}
        onConfirm={handleXPConfirm}
      />
    </>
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
  const [emoji, setEmoji] = useState("🎯");
  const [xp, setXp] = useState("30");

  async function handleSave() {
    if (!name.trim()) {
      toast.error("Enter an activity name");
      return;
    }
    await save.mutateAsync({
      name: name.trim(),
      category: "recreation",
      xpReward: BigInt(Number.parseInt(xp) || 30),
      isCustom: true,
    });
    toast.success(`🎨 ${name} added to Recreation!`);
    setName("");
    setEmoji("🎯");
    setXp("30");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="recreation.add_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <Plus className="h-5 w-5 text-[oklch(0.65_0.22_145)]" />
            Add Recreation Activity
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-1">
          <div className="flex gap-3">
            <div className="space-y-1 w-16 shrink-0">
              <Label className="text-xs text-muted-foreground">Icon</Label>
              <Input
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="bg-background text-center text-xl px-1"
                maxLength={4}
                data-ocid="recreation.add_emoji_input"
              />
            </div>
            <div className="space-y-1 flex-1">
              <Label className="text-xs text-muted-foreground">
                Activity Name
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Photography, Cooking"
                className="bg-background"
                data-ocid="recreation.add_name_input"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">
              XP Reward per session
            </Label>
            <Input
              type="number"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              placeholder="30"
              min="1"
              max="500"
              className="bg-background"
              data-ocid="recreation.add_xp_input"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="recreation.add_cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-[oklch(0.55_0.22_145)] hover:bg-[oklch(0.6_0.22_145)] text-white"
              onClick={handleSave}
              disabled={save.isPending}
              data-ocid="recreation.add_save_button"
            >
              Add Activity
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function RecreationPage() {
  const { data: configs = [] } = useGetActivityConfigs();
  const { data: todayLogs = [] } = useGetTodayActivityLogs();
  const { data: allLogs = [] } = useGetActivityLogs();
  const [showAdd, setShowAdd] = useState(false);

  const recreation = configs.filter((c) => c.category === "recreation");
  const todayRecIds = new Set(
    todayLogs
      .filter((l) => l.category === "recreation")
      .map((l) => l.activityId),
  );
  const allDone =
    recreation.length > 0 && recreation.every((c) => todayRecIds.has(c.id));

  // Inject animation keyframes once
  useEffect(() => {
    const id = "rec-confetti-style";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      @keyframes confetti-burst {
        0%   { transform: translate(0,0) scale(1); opacity: 1; }
        80%  { opacity: 0.7; }
        100% { transform: translate(var(--dx,0px), var(--dy,-60px)) scale(0.5); opacity: 0; }
      }
      .animate-confetti {
        animation: confetti-burst 0.9s ease-out forwards;
        --dx: calc((var(--seed,1) * 40px) - 20px);
      }
    `;
    document.head.appendChild(style);
  }, []);

  return (
    <div
      className="min-h-screen bg-background pb-28"
      data-ocid="recreation.page"
    >
      {/* Header */}
      <div className="bg-card border-b border-border px-4 pt-10 pb-5">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-[oklch(0.55_0.22_145)]/15 flex items-center justify-center shrink-0">
            <Music2 className="h-5 w-5 text-[oklch(0.7_0.22_145)]" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-2xl font-black text-foreground leading-tight">
              Recreation
            </h1>
            <p className="text-sm text-muted-foreground font-body">
              Your creative outlets &amp; play
            </p>
          </div>
          {allDone && (
            <Badge
              className="shrink-0 bg-[oklch(0.55_0.22_145)]/20 text-[oklch(0.75_0.22_145)] border-[oklch(0.55_0.22_145)]/30 text-xs gap-1"
              data-ocid="recreation.perfect_day_badge"
            >
              🌟 Perfect Day!
            </Badge>
          )}
        </div>
      </div>

      {/* Activity grid */}
      <div className="px-4 pt-5 space-y-3">
        {allDone && (
          <div className="rounded-2xl border border-[oklch(0.55_0.22_145)]/30 bg-[oklch(0.55_0.22_145)]/10 px-4 py-3 text-center">
            <p className="font-display text-sm font-bold text-[oklch(0.75_0.22_145)]">
              🎉 All recreation activities done today — keep the streak alive!
            </p>
          </div>
        )}

        {recreation.map((config, i) => {
          const streak = computeStreak(allLogs, config.id);
          const doneToday = todayRecIds.has(config.id);
          return (
            <ActivityCard
              key={config.id}
              config={config}
              streak={streak}
              doneToday={doneToday}
              index={i + 1}
            />
          );
        })}

        {/* Add new */}
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="w-full flex items-center gap-4 p-4 rounded-2xl border border-dashed border-border bg-transparent hover:border-[oklch(0.65_0.22_145)]/50 hover:bg-[oklch(0.65_0.22_145)]/5 transition-smooth"
          data-ocid="recreation.add_button"
        >
          <div className="h-12 w-12 rounded-xl border border-dashed border-muted-foreground/40 flex items-center justify-center shrink-0">
            <Plus className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="text-left">
            <p className="font-body font-medium text-muted-foreground">
              Add new activity
            </p>
            <p className="text-xs text-muted-foreground/60 mt-0.5">
              Photography, cooking, crafts…
            </p>
          </div>
        </button>
      </div>

      {/* Today's log */}
      {todayLogs.filter((l) => l.category === "recreation").length > 0 && (
        <div className="px-4 pt-7">
          <h2 className="font-display text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
            Logged Today
          </h2>
          <div className="space-y-2">
            {todayLogs
              .filter((l) => l.category === "recreation")
              .map((log, i) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-muted/40 border border-border"
                  data-ocid={`recreation.log.${i + 1}`}
                >
                  <span className="font-body text-sm text-foreground">
                    {log.activityName}
                  </span>
                  <span className="font-display text-xs font-bold text-[oklch(0.7_0.22_145)]">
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
