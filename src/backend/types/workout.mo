import Common "common";

module {
  public type WorkoutLog = {
    id : Common.ID;
    workoutType : Text;
    durationMinutes : Nat;
    setsReps : ?Text;
    notes : ?Text;
    xpEarned : Nat;
    timestamp : Common.Timestamp;
  };
};
