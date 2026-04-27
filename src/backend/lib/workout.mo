import List "mo:core/List";
import WorkoutTypes "../types/workout";

module {
  public type WorkoutLog = WorkoutTypes.WorkoutLog;

  /// Creates a new WorkoutLog record with a generated ID.
  public func createLog(
    workoutType : Text,
    durationMinutes : Nat,
    setsReps : ?Text,
    notes : ?Text,
    xpEarned : Nat,
    timestamp : Int,
    idCounter : Nat,
  ) : WorkoutLog {
    {
      id = "w-" # idCounter.toText();
      workoutType;
      durationMinutes;
      setsReps;
      notes;
      xpEarned;
      timestamp;
    };
  };

  /// Returns up to `limit` most-recent workout logs (newest first).
  public func getRecent(logs : List.List<WorkoutLog>, limit : Nat) : [WorkoutLog] {
    let sorted = logs.sort(func(a, b) = if (a.timestamp > b.timestamp) #less else if (a.timestamp < b.timestamp) #greater else #equal);
    sorted.toArray().sliceToArray(0, limit.toInt());
  };

  /// Removes the log with the given ID; returns true if found.
  public func remove(logs : List.List<WorkoutLog>, id : Text) : Bool {
    let found = logs.find(func(log : WorkoutLog) : Bool { log.id == id });
    switch (found) {
      case null false;
      case (?_) {
        let kept = logs.filter(func(log : WorkoutLog) : Bool { log.id != id });
        logs.clear();
        logs.append(kept);
        true;
      };
    };
  };
};
