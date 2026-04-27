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
import { BookOpen, Plus, Star, Trash2, TrendingUp, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useAddXP,
  useDeleteActivityConfig,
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
  path: "/learning",
  component: LearningPage,
});

// ─── Constants ────────────────────────────────────────────────────────────────

const LEARNING_ICONS: Record<string, string> = {
  chess: "♟️",
  knowledge: "💡",
  "public-speaking": "🎤",
};

const ORANGE = "oklch(0.72 0.19 55)";
const ORANGE_BG = "oklch(0.72 0.19 55 / 0.12)";
const ORANGE_BORDER = "oklch(0.72 0.19 55 / 0.35)";

function getIcon(id: string) {
  return LEARNING_ICONS[id] ?? "📚";
}

function dayKey(d: Date) {
  return d.toLocaleDateString("en-CA"); // YYYY-MM-DD
}

function todayKey() {
  return dayKey(new Date());
}

/** Compute consecutive-day streak for a given activityId from all logs */
function computeStreak(
  activityId: string,
  logs: { activityId: string; timestamp: bigint }[],
) {
  const mine = logs
    .filter((l) => l.activityId === activityId)
    .map((l) => dayKey(new Date(Number(l.timestamp))));

  const unique = [...new Set(mine)].sort((a, b) => (a > b ? -1 : 1)); // desc
  if (unique.length === 0) return 0;

  const today = todayKey();
  const yesterday = dayKey(new Date(Date.now() - 86_400_000));

  // streak must start from today or yesterday
  if (unique[0] !== today && unique[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < unique.length; i++) {
    const prev = new Date(unique[i - 1]);
    const curr = new Date(unique[i]);
    const diff = Math.round((prev.getTime() - curr.getTime()) / 86_400_000);
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

/** Last 7 calendar days (oldest → newest) */
function last7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return dayKey(d);
  });
}

// ─── XP Setup Modal ───────────────────────────────────────────────────────────

function XPSetupModal({
  config,
  open,
  onClose,
}: {
  config: ActivityConfig;
  open: boolean;
  onClose: (confirmed: boolean) => void;
}) {
  const updateXP = useUpdateActivityXP();
  const [xp, setXp] = useState(String(Number(config.xpReward)));

  async function handleConfirm() {
    const val = Math.max(
      1,
      Math.min(500, Number.parseInt(xp) || Number(config.xpReward)),
    );
    await updateXP.mutateAsync({ id: config.id, xpReward: BigInt(val) });
    onClose(true);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose(false)}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="learning.xp_setup_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <span>{getIcon(config.id)}</span> Set XP for {config.name}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <p className="text-sm text-muted-foreground">
            How much XP should each{" "}
            <strong className="text-foreground">{config.name}</strong> session
            be worth?
          </p>
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">
              XP per session
            </Label>
            <Input
              type="number"
              min="1"
              max="500"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              className="bg-background"
              data-ocid="learning.xp_setup_input"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onClose(false)}
              data-ocid="learning.xp_setup_cancel"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleConfirm}
              disabled={updateXP.isPending}
              data-ocid="learning.xp_setup_confirm"
            >
              <Zap className="h-4 w-4 mr-1" /> Save & Log
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Activity Log Modal ───────────────────────────────────────────────────────

function ActivityLogDialog({
  config,
  open,
  onClose,
}: {
  config: ActivityConfig;
  open: boolean;
  onClose: () => void;
}) {
  const logActivity = useLogActivity();
  const addXP = useAddXP();
  const [note, setNote] = useState("");

  async function handleLog() {
    await logActivity.mutateAsync({
      activityId: config.id,
      value: note || undefined,
    });
    await addXP.mutateAsync(Number(config.xpReward));
    toast.success(`+${Number(config.xpReward)} XP — ${config.name} logged! 📚`);
    setNote("");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="learning.log_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <span>{getIcon(config.id)}</span> Log {config.name}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <p className="text-sm text-muted-foreground">
            Earn{" "}
            <span className="font-bold" style={{ color: ORANGE }}>
              +{Number(config.xpReward)} XP
            </span>{" "}
            for this session.
          </p>
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">
              Notes (optional)
            </Label>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What did you learn or practice?"
              className="bg-background"
              data-ocid="learning.note_input"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="learning.log_cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleLog}
              disabled={logActivity.isPending || addXP.isPending}
              data-ocid="learning.log_confirm_button"
            >
              <TrendingUp className="h-4 w-4 mr-1" /> Log Session
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Custom Modal ─────────────────────────────────────────────────────────

function AddCustomDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const save = useSaveActivityConfig();
  const [name, setName] = useState("");
  const [xp, setXp] = useState("35");

  async function handleSave() {
    if (!name.trim()) {
      toast.error("Enter a skill name");
      return;
    }
    await save.mutateAsync({
      name: name.trim(),
      category: "learning",
      xpReward: BigInt(Math.max(1, Number.parseInt(xp) || 35)),
      isCustom: true,
    });
    toast.success(`✨ ${name.trim()} added to Learning!`);
    setName("");
    setXp("35");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="learning.add_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Add Learning Skill
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">
              Skill / Habit Name
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Piano, Coding, Language"
              className="bg-background"
              data-ocid="learning.add_name_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm text-muted-foreground">
              XP Reward per Session
            </Label>
            <Input
              type="number"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              placeholder="35"
              min="1"
              max="500"
              className="bg-background"
              data-ocid="learning.add_xp_input"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="learning.add_cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={save.isPending}
              data-ocid="learning.add_save_button"
            >
              Add Skill
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── 7-Day Dots ───────────────────────────────────────────────────────────────

function WeekDots({
  activityId,
  logDays,
}: { activityId: string; logDays: Set<string> }) {
  const days = last7Days();
  const labels = ["S", "M", "T", "W", "T", "F", "S"];
  const today = todayKey();

  return (
    <div className="flex items-center gap-1.5 mt-2.5">
      {days.map((d) => {
        const logged = logDays.has(`${activityId}|${d}`);
        const isToday = d === today;
        return (
          <div
            key={d}
            className="flex flex-col items-center gap-1"
            style={{ minWidth: 24 }}
          >
            <div
              className="h-5 w-5 rounded-full flex items-center justify-center transition-all"
              style={{
                background: logged ? ORANGE_BG : "transparent",
                border: logged
                  ? `1.5px solid ${ORANGE}`
                  : isToday
                    ? "1.5px dashed oklch(0.55 0.01 260)"
                    : "1.5px solid oklch(0.28 0.016 260)",
              }}
            >
              {logged && (
                <div
                  className="h-2 w-2 rounded-full"
                  style={{ background: ORANGE }}
                />
              )}
            </div>
            <span
              className="text-[10px] font-body leading-none"
              style={{ color: isToday ? ORANGE : "oklch(0.45 0.01 260)" }}
            >
              {labels[new Date(`${d}T12:00:00`).getDay()]}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ─── Activity Card ────────────────────────────────────────────────────────────

function ActivityCard({
  config,
  streak,
  loggedToday,
  logDays,
  index,
  onLog,
  onDelete,
}: {
  config: ActivityConfig;
  streak: number;
  loggedToday: boolean;
  logDays: Set<string>;
  index: number;
  onLog: () => void;
  onDelete?: () => void;
}) {
  return (
    <div
      className="rounded-2xl border bg-card p-4 space-y-1 transition-smooth"
      style={{
        borderColor: streak > 0 ? ORANGE_BORDER : "oklch(0.28 0.016 260)",
      }}
      data-ocid={`learning.item.${index}`}
    >
      {/* Top row */}
      <div className="flex items-start gap-3">
        <div
          className="h-11 w-11 rounded-xl flex items-center justify-center text-2xl shrink-0"
          style={{ background: ORANGE_BG }}
        >
          {getIcon(config.id)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-body font-semibold text-foreground text-base leading-tight">
              {config.name}
            </p>
            {streak > 0 && (
              <span
                className="text-sm font-display font-bold"
                style={{ color: ORANGE }}
                data-ocid={`learning.streak.${index}`}
              >
                🔥 {streak} day{streak !== 1 ? "s" : ""}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <Star className="h-3.5 w-3.5 shrink-0" style={{ color: ORANGE }} />
            <span
              className="text-xs font-display font-bold"
              style={{ color: ORANGE }}
            >
              +{Number(config.xpReward)} XP
            </span>
            {loggedToday && (
              <Badge
                variant="secondary"
                className="text-[10px] px-1.5 py-0 h-4"
              >
                ✓ Done today
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {config.isCustom && onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth"
              aria-label={`Delete ${config.name}`}
              data-ocid={`learning.delete_button.${index}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          <Button
            size="sm"
            onClick={onLog}
            disabled={loggedToday}
            className="text-xs h-8 px-3 font-display font-bold"
            style={
              loggedToday
                ? {}
                : {
                    background: ORANGE_BG,
                    color: ORANGE,
                    border: `1px solid ${ORANGE_BORDER}`,
                  }
            }
            variant={loggedToday ? "secondary" : "outline"}
            data-ocid={`learning.log_button.${index}`}
          >
            {loggedToday ? "Logged" : "Log Today"}
          </Button>
        </div>
      </div>

      {/* 7-day dots */}
      <WeekDots activityId={config.id} logDays={logDays} />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

function LearningPage() {
  const { data: configs = [] } = useGetActivityConfigs();
  const { data: allLogs = [] } = useGetActivityLogs();
  const { data: todayLogs = [] } = useGetTodayActivityLogs();
  const deleteConfig = useDeleteActivityConfig();

  const [selectedForLog, setSelectedForLog] = useState<ActivityConfig | null>(
    null,
  );
  const [selectedForXPSetup, setSelectedForXPSetup] =
    useState<ActivityConfig | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const learning = configs.filter((c) => c.category === "learning");
  const todayLearning = todayLogs.filter((l) => l.category === "learning");

  // Pre-compute a set of "activityId|YYYY-MM-DD" for fast 7-day lookup
  const logDays = useMemo<Set<string>>(() => {
    const s = new Set<string>();
    const cutoff = Date.now() - 8 * 86_400_000;
    for (const log of allLogs) {
      if (Number(log.timestamp) >= cutoff) {
        s.add(`${log.activityId}|${dayKey(new Date(Number(log.timestamp)))}`);
      }
    }
    return s;
  }, [allLogs]);

  // Per-activity streaks
  const streaks = useMemo<Record<string, number>>(() => {
    const r: Record<string, number> = {};
    for (const c of learning) {
      r[c.id] = computeStreak(c.id, allLogs);
    }
    return r;
  }, [learning, allLogs]);

  // Total active streaks count
  const activeStreaks = Object.values(streaks).filter((s) => s > 0).length;

  function handleLogClick(config: ActivityConfig) {
    // First time: user hasn't set custom XP & xpReward is the default seed value — skip forced setup
    // (setup modal only shows if this activity has never been logged before AND it's a custom activity)
    const everLogged = allLogs.some((l) => l.activityId === config.id);
    if (config.isCustom && !everLogged) {
      setSelectedForXPSetup(config);
    } else {
      setSelectedForLog(config);
    }
  }

  function handleXPSetupClose(confirmed: boolean) {
    const cfg = selectedForXPSetup;
    setSelectedForXPSetup(null);
    if (confirmed && cfg) setSelectedForLog(cfg);
  }

  async function handleDelete(id: string) {
    await deleteConfig.mutateAsync(id);
    toast.success("Skill removed");
  }

  const hasAnyLearning = learning.length > 0;

  return (
    <div className="min-h-screen bg-background pb-28" data-ocid="learning.page">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 pt-10 pb-5">
        <div className="flex items-center gap-3">
          <div
            className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: ORANGE_BG }}
          >
            <BookOpen className="h-5 w-5" style={{ color: ORANGE }} />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-2xl font-black text-foreground leading-tight">
              📚 Learning
            </h1>
            <p className="text-sm text-muted-foreground font-body">
              Track your growth
            </p>
          </div>
          {activeStreaks > 0 && (
            <div
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 shrink-0"
              style={{
                background: ORANGE_BG,
                border: `1px solid ${ORANGE_BORDER}`,
              }}
              data-ocid="learning.streak_summary"
            >
              <span className="text-base">🔥</span>
              <span
                className="font-display text-sm font-bold"
                style={{ color: ORANGE }}
              >
                {activeStreaks} streak{activeStreaks !== 1 ? "s" : ""}
              </span>
            </div>
          )}
        </div>

        {/* Today's summary bar */}
        {todayLearning.length > 0 && (
          <div
            className="mt-4 flex items-center gap-2 rounded-xl px-3 py-2"
            style={{
              background: ORANGE_BG,
              border: `1px solid ${ORANGE_BORDER}`,
            }}
          >
            <TrendingUp
              className="h-4 w-4 shrink-0"
              style={{ color: ORANGE }}
            />
            <span className="font-body text-sm" style={{ color: ORANGE }}>
              <strong>{todayLearning.length}</strong> session
              {todayLearning.length !== 1 ? "s" : ""} logged today
              {" · "}+
              {todayLearning.reduce((s, l) => s + Number(l.xpEarned), 0)} XP
            </span>
          </div>
        )}
      </div>

      <div className="px-4 pt-5 space-y-3">
        {/* Empty state */}
        {!hasAnyLearning && (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="learning.empty_state"
          >
            <span className="text-5xl mb-4">📚</span>
            <p className="font-display text-lg font-bold text-foreground mb-1">
              Start your learning journey today!
            </p>
            <p className="text-sm text-muted-foreground max-w-xs">
              Add your first learning skill below and start earning XP every
              time you practice.
            </p>
          </div>
        )}

        {/* Activity cards */}
        {learning.map((config, i) => {
          const loggedToday = todayLogs.some((l) => l.activityId === config.id);
          return (
            <ActivityCard
              key={config.id}
              config={config}
              streak={streaks[config.id] ?? 0}
              loggedToday={loggedToday}
              logDays={logDays}
              index={i + 1}
              onLog={() => handleLogClick(config)}
              onDelete={
                config.isCustom ? () => handleDelete(config.id) : undefined
              }
            />
          );
        })}

        {/* Add new */}
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="w-full flex items-center gap-4 p-4 rounded-2xl border border-dashed border-border bg-transparent hover:border-[oklch(0.72_0.19_55)/40] hover:bg-[oklch(0.72_0.19_55)/5] transition-smooth"
          data-ocid="learning.add_button"
        >
          <div className="h-10 w-10 rounded-xl border border-dashed border-muted-foreground/40 flex items-center justify-center shrink-0">
            <Plus className="h-5 w-5 text-muted-foreground" />
          </div>
          <span className="font-body font-medium text-muted-foreground">
            + Add new learning skill
          </span>
        </button>
      </div>

      {/* Today's sessions */}
      {todayLearning.length > 0 && (
        <div className="px-4 pt-8">
          <h2 className="font-display text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
            Today's Sessions
          </h2>
          <div className="space-y-2">
            {todayLearning.map((log, i) => (
              <div
                key={log.id}
                className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-muted/40 border border-border"
                data-ocid={`learning.log.${i + 1}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-base">{getIcon(log.activityId)}</span>
                  <div className="min-w-0">
                    <span className="font-body text-sm text-foreground block truncate">
                      {log.activityName}
                    </span>
                    {log.value[0] && (
                      <p className="text-xs text-muted-foreground truncate">
                        {log.value[0]}
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className="font-display text-xs font-bold shrink-0 ml-2"
                  style={{ color: ORANGE }}
                >
                  +{Number(log.xpEarned)} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Motivational footer tip */}
      {learning.length > 0 && (
        <div className="px-4 pt-8">
          <div
            className="rounded-2xl p-4 flex items-start gap-3"
            style={{
              background: ORANGE_BG,
              border: `1px solid ${ORANGE_BORDER}`,
            }}
          >
            <span className="text-xl shrink-0 mt-0.5">💡</span>
            <div>
              <p
                className="font-display text-sm font-bold"
                style={{ color: ORANGE }}
              >
                Consistency beats intensity
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Log even 10 minutes a day to keep your streak alive. Small
                habits compound into mastery.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedForXPSetup && (
        <XPSetupModal
          config={selectedForXPSetup}
          open={true}
          onClose={handleXPSetupClose}
        />
      )}
      {selectedForLog && (
        <ActivityLogDialog
          config={selectedForLog}
          open={true}
          onClose={() => setSelectedForLog(null)}
        />
      )}
      <AddCustomDialog open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  );
}
