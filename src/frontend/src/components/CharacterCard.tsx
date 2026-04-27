import { Flame, Star, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useGetTodayActivityLogs } from "../hooks/useBackend";
import { useCharacter } from "../hooks/useCharacter";
import {
  calcBMI,
  calcDailyKcal,
  xpProgressToNextRank,
} from "../store/characterStore";
import type { UserProfile } from "../types";

interface CharacterCardProps {
  profile?: UserProfile | null;
}

function BMIBar({ bmi }: { bmi: number }) {
  // BMI ranges: <18.5 underweight, 18.5–24.9 healthy, 25–29.9 overweight, 30+ obese
  const pct = Math.min(100, Math.max(0, ((bmi - 10) / 30) * 100));
  const colorClass =
    bmi < 18.5
      ? "bg-[oklch(0.6_0.22_220)]"
      : bmi <= 24.9
        ? "bg-[oklch(0.65_0.22_145)]"
        : bmi <= 29.9
          ? "bg-[oklch(0.7_0.2_65)]"
          : "bg-destructive";
  const label =
    bmi < 18.5
      ? "Low"
      : bmi <= 24.9
        ? "Healthy"
        : bmi <= 29.9
          ? "High"
          : "Obese";

  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between mb-1">
        <span className="font-body text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          BMI
        </span>
        <span className="font-display text-xs font-black text-foreground tabular-nums">
          {bmi}{" "}
          <span className="font-body text-[10px] text-muted-foreground font-normal">
            {label}
          </span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/60">
        <div
          className={`h-full rounded-full transition-all duration-700 ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function KcalBar({ kcal }: { kcal: number }) {
  // Typical range 1200–3500 kcal
  const pct = Math.min(100, Math.max(0, ((kcal - 1200) / 2300) * 100));
  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between mb-1">
        <span className="font-body text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          kcal/day
        </span>
        <span className="font-display text-xs font-black text-foreground tabular-nums">
          {kcal.toLocaleString()}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/60">
        <div
          className="h-full rounded-full bg-[oklch(0.7_0.2_65)] transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function CharacterCard({ profile }: CharacterCardProps) {
  const { character } = useCharacter();
  const { data: todayLogs = [] } = useGetTodayActivityLogs();

  const displayName = profile?.name || "Warrior";
  const rankProgress = xpProgressToNextRank(character.totalXPEarned);
  const rankPct = Math.round(rankProgress.percent * 100);
  const xpToNext = rankProgress.needed - rankProgress.current;

  // Health stats
  const hasBiometrics = profile && profile.weightKg > 0 && profile.heightCm > 0;
  const bmi = hasBiometrics ? calcBMI(profile.weightKg, profile.heightCm) : 0;
  const kcal = hasBiometrics
    ? calcDailyKcal(profile.weightKg, profile.heightCm)
    : 0;

  // Today's XP from activity logs hook
  const todayXP = todayLogs.reduce((sum, log) => sum + Number(log.xpEarned), 0);

  return (
    <motion.div
      className="relative overflow-hidden rounded-2xl border border-primary/30 bg-card/80 backdrop-blur-sm p-5"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      data-ocid="character.card"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-8 -right-8 h-48 w-48 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-6 -left-6 h-32 w-32 rounded-full bg-[oklch(0.6_0.22_220)]/10 blur-2xl" />

      <div className="relative flex items-start gap-4">
        {/* Avatar + level badge */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div className="relative h-16 w-16 rounded-2xl border-2 border-primary/60 bg-gradient-to-br from-primary/20 to-[oklch(0.6_0.22_220)]/20 flex items-center justify-center shadow-lg shadow-primary/20 text-3xl">
            ⚔️
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 min-w-[1.5rem] rounded-full bg-primary px-1.5 py-0.5 text-center text-[10px] font-black leading-none text-primary-foreground shadow-md">
              {character.currentLevel}
            </div>
          </div>
          <span className="mt-1 font-display text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Level
          </span>
        </div>

        {/* Stats */}
        <div className="flex-1 min-w-0">
          {/* Name + rank title */}
          <p
            className="font-display text-2xl font-black leading-none text-foreground truncate"
            data-ocid="character.name"
          >
            {displayName}
          </p>
          <p
            className="mt-0.5 font-body text-xs font-bold uppercase tracking-wider text-primary/80"
            data-ocid="character.rank_title"
          >
            {character.rankTitle}
          </p>

          {/* Rank progress bar */}
          <div className="mt-2.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-xs font-body font-semibold text-muted-foreground">
                <Zap className="h-3.5 w-3.5 text-primary" />
                <span className="text-foreground font-bold">
                  {rankProgress.current.toLocaleString()}
                </span>
                <span className="text-muted-foreground">
                  / {rankProgress.needed.toLocaleString()} XP to next rank
                </span>
              </span>
              <span className="text-xs font-body font-bold text-primary">
                {rankPct}%
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-muted/60">
              <motion.div
                className="h-full rounded-full xp-gradient shadow-sm"
                initial={{ width: 0 }}
                animate={{ width: `${rankPct}%` }}
                transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
              />
            </div>
            {rankProgress.nextTitle && (
              <p className="font-body text-[10px] text-muted-foreground text-right">
                Next:{" "}
                <span className="font-semibold text-foreground">
                  {rankProgress.nextTitle}
                </span>{" "}
                (
                {xpToNext > 0
                  ? `${xpToNext.toLocaleString()} XP away`
                  : "Almost there!"}
                )
              </p>
            )}
          </div>

          {/* Total XP */}
          <div className="mt-2 flex items-center gap-1 text-xs font-body text-muted-foreground">
            <Star className="h-3.5 w-3.5 text-[oklch(0.7_0.2_65)]" />
            <span className="text-foreground font-bold">
              {character.totalXPEarned.toLocaleString()}
            </span>
            <span>total XP</span>
          </div>
        </div>
      </div>

      {/* Biometrics row */}
      {hasBiometrics && (
        <motion.div
          className="mt-4 flex gap-4 rounded-xl border border-border/60 bg-muted/30 px-3 py-2.5"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.35 }}
          data-ocid="character.biometrics"
        >
          <BMIBar bmi={bmi} />
          <div className="w-px bg-border/60 shrink-0" />
          <KcalBar kcal={kcal} />
        </motion.div>
      )}

      {/* Today's XP counter */}
      <motion.div
        className="mt-3 flex items-center justify-between rounded-xl border border-accent/40 bg-accent/10 px-4 py-2.5 shadow-inner shadow-accent/10"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, duration: 0.3 }}
        data-ocid="character.today_xp"
      >
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-accent" />
          <span className="font-body text-sm text-muted-foreground">
            Today's XP
          </span>
        </div>
        <span className="font-display text-xl font-black text-accent">
          +{todayXP.toLocaleString()}
        </span>
      </motion.div>
    </motion.div>
  );
}
