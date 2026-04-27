import Common "common";

module {
  public type MartialArtsLog = {
    id : Common.ID;
    style : Text;
    techniquesPracticed : Text;
    sparringRounds : Nat;
    durationMinutes : Nat;
    notes : ?Text;
    xpEarned : Nat;
    timestamp : Common.Timestamp;
  };
};
