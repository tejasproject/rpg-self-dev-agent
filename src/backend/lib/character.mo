import List "mo:core/List";
import Time "mo:core/Time";
import CharacterTypes "../types/character";

module {
  public type CharacterState = CharacterTypes.CharacterState;
  public type CharacterProfile = CharacterTypes.CharacterProfile;
  public type LevelUpRecord = CharacterTypes.LevelUpRecord;
  public type AddXPResult = CharacterTypes.AddXPResult;

  // ── Rank thresholds (totalXP → rank title) ─────────────────────────────────
  let rankThresholds : [(Nat, Text)] = [
    (50000, "Samurai"),
    (32000, "Grinder V"),
    (25000, "Grinder IV"),
    (19500, "Grinder III"),
    (15000, "Grinder II"),
    (11500, "Grinder I"),
    (8500,  "Hustler V"),
    (6200,  "Hustler IV"),
    (4500,  "Hustler III"),
    (3200,  "Hustler II"),
    (2200,  "Hustler I"),
    (1400,  "Doer III"),
    (900,   "Doer II"),
    (500,   "Doer I"),
    (250,   "Novice III"),
    (100,   "Novice II"),
    (0,     "Novice I"),
  ];

  /// Returns the rank title for the given total XP.
  public func rankForXP(totalXP : Nat) : Text {
    for ((threshold, title) in rankThresholds.vals()) {
      if (totalXP >= threshold) return title;
    };
    "Novice I";
  };

  /// Returns the XP needed for the next rank threshold, or 0 if already Samurai.
  public func xpForNextRank(totalXP : Nat) : Nat {
    // rankThresholds is sorted descending; walk backwards to find the next tier
    var prevThreshold : ?Nat = null;
    for ((threshold, _title) in rankThresholds.vals()) {
      if (totalXP < threshold) {
        prevThreshold := ?threshold;
      };
    };
    switch (prevThreshold) {
      case (?t) t;
      case null 0; // Samurai — no next rank
    };
  };

  /// Returns Float percentage progress toward the next rank (0.0–100.0).
  public func progressPercent(totalXP : Nat) : Float {
    let nextThreshold = xpForNextRank(totalXP);
    if (nextThreshold == 0) return 100.0; // Samurai

    // Find the threshold of the current rank
    var currentThreshold : Nat = 0;
    var foundCurrent = false;
    // Walk thresholds descending: find the first one <= totalXP
    for ((threshold, _title) in rankThresholds.vals()) {
      if (not foundCurrent and totalXP >= threshold) {
        currentThreshold := threshold;
        foundCurrent := true;
      };
    };

    let span = nextThreshold - currentThreshold;
    if (span == 0) return 100.0;
    let progress = totalXP - currentThreshold;
    (progress.toFloat() / span.toFloat()) * 100.0;
  };

  /// Returns the XP required to reach the next level from the given level.
  public func xpRequiredForLevel(level : Nat) : Nat {
    level * 100 + 100;
  };

  /// Returns the level title string for the given level number (legacy, kept for compatibility).
  public func titleForLevel(level : Nat) : Text {
    if (level >= 20) "Legend"
    else if (level >= 12) "Champion"
    else if (level >= 7) "Veteran"
    else if (level >= 3) "Warrior"
    else if (level >= 1) "Apprentice"
    else "Novice";
  };

  /// Computes the new level after adding XP, potentially leveling up multiple times.
  public func computeLevelUp(
    currentLevel : Nat,
    currentXP : Nat,
    addedXP : Nat,
  ) : { newLevel : Nat; newXP : Nat; leveledUp : Bool } {
    var level = currentLevel;
    var xp = currentXP + addedXP;
    var didLevelUp = false;
    var required = xpRequiredForLevel(level);
    while (xp >= required) {
      xp -= required;
      level += 1;
      didLevelUp := true;
      required := xpRequiredForLevel(level);
    };
    { newLevel = level; newXP = xp; leveledUp = didLevelUp };
  };

  /// Builds a public CharacterProfile from mutable state and history list.
  public func toProfile(
    state : CharacterState,
    history : List.List<LevelUpRecord>,
  ) : CharacterProfile {
    let totalXP = state.totalXPEarned;
    {
      currentLevel = state.currentLevel;
      currentXP = state.currentXP;
      totalXPEarned = totalXP;
      levelTitle = titleForLevel(state.currentLevel);
      levelUpHistory = history.toArray();
      rankTitle = rankForXP(totalXP);
      xpForNextRank = xpForNextRank(totalXP);
      rankProgress = progressPercent(totalXP);
    };
  };

  /// Applies XP to character state, records level-up if needed, returns result.
  public func applyXP(
    state : CharacterState,
    history : List.List<LevelUpRecord>,
    amount : Nat,
  ) : AddXPResult {
    let result = computeLevelUp(state.currentLevel, state.currentXP, amount);
    state.currentXP := result.newXP;
    state.totalXPEarned := state.totalXPEarned + amount;
    if (result.leveledUp) {
      state.currentLevel := result.newLevel;
      history.add({
        level = result.newLevel;
        xp = state.totalXPEarned;
        timestamp = Time.now();
      });
    };
    {
      newXP = state.currentXP;
      newLevel = state.currentLevel;
      leveledUp = result.leveledUp;
      levelTitle = titleForLevel(state.currentLevel);
      rankTitle = rankForXP(state.totalXPEarned);
    };
  };
};
