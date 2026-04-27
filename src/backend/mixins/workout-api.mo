import List "mo:core/List";
import Time "mo:core/Time";
import WorkoutLib "../lib/workout";
import CharacterLib "../lib/character";
import WorkoutTypes "../types/workout";
import CharacterTypes "../types/character";

mixin (
  workoutLogs : List.List<WorkoutTypes.WorkoutLog>,
  characterState : CharacterTypes.CharacterState,
  levelUpHistory : List.List<CharacterTypes.LevelUpRecord>,
  workoutIdCounter : { var value : Nat },
) {
  /// Persists a workout log and awards XP.
  public func logWorkout(
    workoutType : Text,
    durationMinutes : Nat,
    setsReps : ?Text,
    notes : ?Text,
    xpEarned : Nat,
  ) : async WorkoutTypes.WorkoutLog {
    workoutIdCounter.value += 1;
    let log = WorkoutLib.createLog(
      workoutType,
      durationMinutes,
      setsReps,
      notes,
      xpEarned,
      Time.now(),
      workoutIdCounter.value,
    );
    workoutLogs.add(log);
    ignore CharacterLib.applyXP(characterState, levelUpHistory, xpEarned);
    log;
  };

  /// Returns the most recent workout logs up to `limit`.
  public query func getWorkouts(limit : Nat) : async [WorkoutTypes.WorkoutLog] {
    WorkoutLib.getRecent(workoutLogs, limit);
  };

  /// Deletes a workout log by ID; returns true if deleted.
  public func deleteWorkout(id : Text) : async Bool {
    WorkoutLib.remove(workoutLogs, id);
  };
};
