import List "mo:core/List";
import Time "mo:core/Time";
import MALib "../lib/martialarts";
import CharacterLib "../lib/character";
import MATypes "../types/martialarts";
import CharacterTypes "../types/character";

mixin (
  maLogs : List.List<MATypes.MartialArtsLog>,
  characterState : CharacterTypes.CharacterState,
  levelUpHistory : List.List<CharacterTypes.LevelUpRecord>,
  maIdCounter : { var value : Nat },
) {
  /// Persists a martial arts session and awards XP.
  public func logMartialArts(
    style : Text,
    techniquesPracticed : Text,
    sparringRounds : Nat,
    durationMinutes : Nat,
    notes : ?Text,
    xpEarned : Nat,
  ) : async MATypes.MartialArtsLog {
    maIdCounter.value += 1;
    let log = MALib.createLog(
      style,
      techniquesPracticed,
      sparringRounds,
      durationMinutes,
      notes,
      xpEarned,
      Time.now(),
      maIdCounter.value,
    );
    maLogs.add(log);
    ignore CharacterLib.applyXP(characterState, levelUpHistory, xpEarned);
    log;
  };

  /// Returns the most recent martial arts logs up to `limit`.
  public query func getMartialArtsLogs(limit : Nat) : async [MATypes.MartialArtsLog] {
    MALib.getRecent(maLogs, limit);
  };

  /// Deletes a martial arts log by ID; returns true if deleted.
  public func deleteMartialArtsLog(id : Text) : async Bool {
    MALib.remove(maLogs, id);
  };
};
