import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect } from "react";
import { useCharacterStore, xpForLevel } from "../store/characterStore";
import { useAddXP, useGetCharacter } from "./useBackend";

export function useCharacter() {
  const {
    character,
    levelUpEvent,
    setCharacter,
    clearLevelUpEvent,
    triggerLevelUp,
  } = useCharacterStore();
  const { data: backendChar } = useGetCharacter();
  const addXPMutation = useAddXP();
  const qc = useQueryClient();

  useEffect(() => {
    if (backendChar) {
      setCharacter(backendChar);
    }
  }, [backendChar, setCharacter]);

  const addXP = useCallback(
    async (xp: number) => {
      const result = await addXPMutation.mutateAsync(xp);
      if (result.leveledUp) {
        triggerLevelUp({
          newLevel: result.newLevel,
          newTitle: result.levelTitle,
        });
      }
      qc.invalidateQueries({ queryKey: ["character"] });
      return result;
    },
    [addXPMutation, triggerLevelUp, qc],
  );

  const xpNeeded = xpForLevel(character.currentLevel);
  const xpProgress = Math.min((character.currentXP / xpNeeded) * 100, 100);

  return {
    character,
    xpNeeded,
    xpProgress,
    levelUpEvent,
    clearLevelUpEvent,
    addXP,
    isAddingXP: addXPMutation.isPending,
  };
}
