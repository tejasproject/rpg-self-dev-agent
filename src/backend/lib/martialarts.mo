import List "mo:core/List";
import MATypes "../types/martialarts";

module {
  public type MartialArtsLog = MATypes.MartialArtsLog;

  /// Creates a new MartialArtsLog record with a generated ID.
  public func createLog(
    style : Text,
    techniquesPracticed : Text,
    sparringRounds : Nat,
    durationMinutes : Nat,
    notes : ?Text,
    xpEarned : Nat,
    timestamp : Int,
    idCounter : Nat,
  ) : MartialArtsLog {
    {
      id = "ma-" # idCounter.toText();
      style;
      techniquesPracticed;
      sparringRounds;
      durationMinutes;
      notes;
      xpEarned;
      timestamp;
    };
  };

  /// Returns up to `limit` most-recent martial arts logs (newest first).
  public func getRecent(logs : List.List<MartialArtsLog>, limit : Nat) : [MartialArtsLog] {
    let sorted = logs.sort(func(a, b) = if (a.timestamp > b.timestamp) #less else if (a.timestamp < b.timestamp) #greater else #equal);
    sorted.toArray().sliceToArray(0, limit.toInt());
  };

  /// Removes the log with the given ID; returns true if found.
  public func remove(logs : List.List<MartialArtsLog>, id : Text) : Bool {
    let found = logs.find(func(log : MartialArtsLog) : Bool { log.id == id });
    switch (found) {
      case null false;
      case (?_) {
        let kept = logs.filter(func(log : MartialArtsLog) : Bool { log.id != id });
        logs.clear();
        logs.append(kept);
        true;
      };
    };
  };
};
