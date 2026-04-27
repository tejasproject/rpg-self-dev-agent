import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CharacterProfile } from "../types";

// ─── Level titles (legacy) ────────────────────────────────────────────────────

export const LEVEL_TITLES: Record<number, string> = {
  1: "Novice",
  2: "Apprentice",
  3: "Initiate",
  4: "Squire",
  5: "Warrior",
  6: "Knight",
  7: "Champion",
  8: "Veteran",
  9: "Elite",
  10: "Master",
  11: "Grandmaster",
  12: "Legend",
  13: "Mythic",
  14: "Shadowblade",
  15: "Archmage",
  16: "Warlord",
  17: "Demigod",
  18: "Titan",
  19: "Immortal",
  20: "Transcendent",
};

export function getLevelTitle(level: number): string {
  return LEVEL_TITLES[level] ?? LEVEL_TITLES[20] ?? "Transcendent";
}

/** XP needed to be at the start of this level (legacy formula, kept for compat) */
export function xpForLevel(level: number): number {
  return Math.floor(1000 * 1.25 ** (level - 1));
}

// ─── Rank system ──────────────────────────────────────────────────────────────

export interface RankThreshold {
  title: string;
  xp: number;
}

export const RANK_THRESHOLDS: RankThreshold[] = [
  { title: "Novice I", xp: 0 },
  { title: "Novice II", xp: 100 },
  { title: "Novice III", xp: 250 },
  { title: "Doer I", xp: 500 },
  { title: "Doer II", xp: 900 },
  { title: "Doer III", xp: 1400 },
  { title: "Hustler I", xp: 2200 },
  { title: "Hustler II", xp: 3200 },
  { title: "Hustler III", xp: 4500 },
  { title: "Hustler IV", xp: 6200 },
  { title: "Hustler V", xp: 8500 },
  { title: "Grinder I", xp: 11500 },
  { title: "Grinder II", xp: 15000 },
  { title: "Grinder III", xp: 19500 },
  { title: "Grinder IV", xp: 25000 },
  { title: "Grinder V", xp: 32000 },
  { title: "Samurai", xp: 50000 },
];

export function rankForXP(totalXP: number): RankThreshold {
  let rank = RANK_THRESHOLDS[0];
  for (const r of RANK_THRESHOLDS) {
    if (totalXP >= r.xp) rank = r;
    else break;
  }
  return rank;
}

export function xpProgressToNextRank(totalXP: number): {
  current: number;
  needed: number;
  percent: number;
  nextTitle: string | null;
} {
  const idx = RANK_THRESHOLDS.findLastIndex((r) => totalXP >= r.xp);
  const current = RANK_THRESHOLDS[idx];
  const next = RANK_THRESHOLDS[idx + 1];
  if (!next)
    return { current: totalXP, needed: 0, percent: 1, nextTitle: null };
  const earned = totalXP - current.xp;
  const range = next.xp - current.xp;
  return {
    current: earned,
    needed: range,
    percent: Math.min(1, earned / range),
    nextTitle: next.title,
  };
}

// ─── Health calculators ───────────────────────────────────────────────────────

export function calcBMI(weightKg: number, heightCm: number): number {
  if (heightCm <= 0) return 0;
  const hm = heightCm / 100;
  return Math.round((weightKg / (hm * hm)) * 10) / 10;
}

/**
 * Daily kcal estimate using a simplified Harris-Benedict formula.
 * Assumes average activity multiplier (1.55) and male defaults (age 30).
 * Formula: 10 * weight + 6.25 * height - 5 * 30 + 5 → then × 1.55
 */
export function calcDailyKcal(weightKg: number, heightCm: number): number {
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * 30 + 5;
  return Math.round(bmr * 1.55);
}

// ─── Zustand store ────────────────────────────────────────────────────────────

interface LevelUpEvent {
  newLevel: number;
  newTitle: string;
}

interface CharacterState {
  character: CharacterProfile;
  levelUpEvent: LevelUpEvent | null;
  setCharacter: (profile: CharacterProfile) => void;
  addXPLocally: (xp: number) => LevelUpEvent | null;
  clearLevelUpEvent: () => void;
  triggerLevelUp: (event: LevelUpEvent) => void;
}

const DEFAULT_CHARACTER: CharacterProfile = {
  currentLevel: 1,
  currentXP: 0,
  totalXPEarned: 0,
  levelTitle: "Novice",
  rankTitle: "Novice I",
  xpForNextRank: BigInt(100),
  rankProgress: 0,
  levelUpHistory: [],
};

export const useCharacterStore = create<CharacterState>()(
  persist(
    (set, get) => ({
      character: DEFAULT_CHARACTER,
      levelUpEvent: null,

      setCharacter: (profile) => set({ character: profile }),

      addXPLocally: (xp) => {
        const { character } = get();
        const newTotalXP = character.totalXPEarned + xp;
        let newLevel = character.currentLevel;
        let newXP = character.currentXP + xp;
        let leveledUp = false;

        while (newXP >= xpForLevel(newLevel)) {
          newXP -= xpForLevel(newLevel);
          newLevel++;
          leveledUp = true;
        }

        const newTitle = getLevelTitle(newLevel);
        const rank = rankForXP(newTotalXP);
        const progress = xpProgressToNextRank(newTotalXP);

        const updated: CharacterProfile = {
          ...character,
          currentXP: newXP,
          currentLevel: newLevel,
          totalXPEarned: newTotalXP,
          levelTitle: newTitle,
          rankTitle: rank.title,
          xpForNextRank: BigInt(progress.needed),
          rankProgress: progress.percent,
        };
        const event = leveledUp ? { newLevel, newTitle } : null;
        set({ character: updated, levelUpEvent: event });
        return event;
      },

      clearLevelUpEvent: () => set({ levelUpEvent: null }),

      triggerLevelUp: (event) => set({ levelUpEvent: event }),
    }),
    { name: "rpg-character-v1" },
  ),
);
