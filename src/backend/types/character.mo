import Common "common";

module {
  public type LevelUpRecord = {
    level : Nat;
    xp : Nat;
    timestamp : Common.Timestamp;
  };

  public type CharacterProfile = {
    currentLevel : Nat;
    currentXP : Nat;
    totalXPEarned : Nat;
    levelTitle : Text;
    levelUpHistory : [LevelUpRecord];
    rankTitle : Text;
    xpForNextRank : Nat;
    rankProgress : Float;
  };

  public type AddXPResult = {
    newXP : Nat;
    newLevel : Nat;
    leveledUp : Bool;
    levelTitle : Text;
    rankTitle : Text;
  };

  // Internal mutable character state
  public type CharacterState = {
    var currentLevel : Nat;
    var currentXP : Nat;
    var totalXPEarned : Nat;
  };
};
