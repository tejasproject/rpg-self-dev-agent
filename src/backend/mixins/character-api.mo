import List "mo:core/List";
import Time "mo:core/Time";
import CharacterLib "../lib/character";
import CharacterTypes "../types/character";

mixin (
  characterState : CharacterTypes.CharacterState,
  levelUpHistory : List.List<CharacterTypes.LevelUpRecord>,
) {
  /// Returns the current character profile.
  public query func getCharacter() : async CharacterTypes.CharacterProfile {
    CharacterLib.toProfile(characterState, levelUpHistory);
  };

  /// Awards XP to the character; returns the updated state and level-up flag.
  public func addXP(amount : Nat) : async CharacterTypes.AddXPResult {
    CharacterLib.applyXP(characterState, levelUpHistory, amount);
  };
};
