import List "mo:core/List";
import Int "mo:core/Int";
import Order "mo:core/Order";
import HabitTypes "../types/habits";

module {
  public type Habit = HabitTypes.Habit;
  public type HabitCompletion = HabitTypes.HabitCompletion;
  public type HabitWithStats = HabitTypes.HabitWithStats;

  let NS_PER_DAY : Int = 86_400_000_000_000;
  let NS_PER_WEEK : Int = 604_800_000_000_000;

  /// Creates a new Habit record.
  public func createHabit(
    name : Text,
    frequency : HabitTypes.HabitFrequency,
    xpReward : Nat,
    timestamp : Int,
    idCounter : Nat,
  ) : Habit {
    {
      id = "h-" # idCounter.toText();
      name;
      frequency;
      xpReward;
      createdAt = timestamp;
      isActive = true;
    };
  };

  /// Creates a new HabitCompletion record.
  public func createCompletion(
    habitId : Text,
    xpEarned : Nat,
    streak : Nat,
    timestamp : Int,
    idCounter : Nat,
  ) : HabitCompletion {
    {
      id = "hc-" # idCounter.toText();
      habitId;
      completedAt = timestamp;
      xpEarned;
      streakAtCompletion = streak;
    };
  };

  /// Returns the start-of-day timestamp (midnight) for a given nanosecond timestamp.
  func startOfDay(nsTimestamp : Int) : Int {
    let dayNs = nsTimestamp / NS_PER_DAY;
    dayNs * NS_PER_DAY;
  };

  /// Returns the start-of-week timestamp (Monday midnight) for a given nanosecond timestamp.
  func startOfWeek(nsTimestamp : Int) : Int {
    // Days since Unix epoch — epoch (Jan 1 1970) was a Thursday = day 3 (0=Mon)
    let totalDays = nsTimestamp / NS_PER_DAY;
    let dayOfWeek = Int.rem(totalDays + 3, 7); // 0=Mon, 6=Sun
    let monday = totalDays - dayOfWeek;
    monday * NS_PER_DAY;
  };

  /// Computes the current streak for a habit given its completions.
  public func computeStreak(
    completions : List.List<HabitCompletion>,
    frequency : HabitTypes.HabitFrequency,
    nowNs : Int,
  ) : Nat {
    // Sort completions newest-first
    let sorted = completions.sort(func(a, b) = if (a.completedAt > b.completedAt) #less else if (a.completedAt < b.completedAt) #greater else #equal);
    let arr = sorted.toArray();
    if (arr.size() == 0) return 0;

    // Determine window size
    let windowNs : Int = switch (frequency) {
      case (#daily) NS_PER_DAY;
      case (#weekly) NS_PER_WEEK;
    };

    let getWindowStart : Int -> Int = switch (frequency) {
      case (#daily) startOfDay;
      case (#weekly) startOfWeek;
    };

    // Check if latest completion is within the current or previous window
    // (allowing grace: streak is still active if completed in previous window)
    let currentWindow = getWindowStart(nowNs);
    let latestWindow = getWindowStart(arr[0].completedAt);

    // If latest completion is older than 2 windows ago, streak is 0
    if (currentWindow - latestWindow > windowNs) return 0;

    // Walk backwards counting consecutive windows with a completion
    var streak = 0;
    var expectedWindow = latestWindow;

    var i = 0;
    while (i < arr.size()) {
      let compWindow = getWindowStart(arr[i].completedAt);
      if (compWindow == expectedWindow) {
        // Count this window, skip other completions in same window
        streak += 1;
        expectedWindow := expectedWindow - windowNs;
        i += 1;
        // Skip remaining completions in the same window
        while (i < arr.size() and getWindowStart(arr[i].completedAt) == compWindow) {
          i += 1;
        };
      } else {
        // Gap found — streak ends
        i := arr.size(); // exit loop
      };
    };

    streak;
  };

  /// Returns true if the habit was completed today (or this week for weekly).
  public func completedToday(
    completions : List.List<HabitCompletion>,
    nowNs : Int,
  ) : Bool {
    let todayStart = startOfDay(nowNs);
    completions.any(func(c : HabitCompletion) : Bool {
      startOfDay(c.completedAt) == todayStart
    });
  };

  /// Returns the timestamp of the last completion, if any.
  public func lastCompleted(completions : List.List<HabitCompletion>) : ?Int {
    let maxOpt = completions.max(func(a : HabitCompletion, b : HabitCompletion) : Order.Order { if (a.completedAt > b.completedAt) #greater else if (a.completedAt < b.completedAt) #less else #equal });
    switch (maxOpt) {
      case null null;
      case (?c) ?c.completedAt;
    };
  };

  /// Builds a HabitWithStats record.
  public func toHabitWithStats(
    habit : Habit,
    completions : List.List<HabitCompletion>,
    nowNs : Int,
  ) : HabitWithStats {
    {
      habit;
      currentStreak = computeStreak(completions, habit.frequency, nowNs);
      lastCompleted = lastCompleted(completions);
      completedToday = completedToday(completions, nowNs);
    };
  };

  /// Returns up to `limit` most-recent completions for a habit (newest first).
  public func getRecentCompletions(
    completions : List.List<HabitCompletion>,
    limit : Nat,
  ) : [HabitCompletion] {
    let sorted = completions.sort(func(a, b) = if (a.completedAt > b.completedAt) #less else if (a.completedAt < b.completedAt) #greater else #equal);
    sorted.toArray().sliceToArray(0, limit.toInt());
  };

  /// Computes the longest streak ever for a habit.
  public func longestStreak(
    completions : List.List<HabitCompletion>,
    frequency : HabitTypes.HabitFrequency,
  ) : Nat {
    let sorted = completions.sort(func(a, b) = if (a.completedAt > b.completedAt) #less else if (a.completedAt < b.completedAt) #greater else #equal);
    let arr = sorted.toArray();
    if (arr.size() == 0) return 0;

    let windowNs : Int = switch (frequency) {
      case (#daily) NS_PER_DAY;
      case (#weekly) NS_PER_WEEK;
    };

    let getWindowStart : Int -> Int = switch (frequency) {
      case (#daily) startOfDay;
      case (#weekly) startOfWeek;
    };

    var longest = 0;
    var currentStreak = 0;
    var prevWindow : ?Int = null;

    var i = 0;
    while (i < arr.size()) {
      let compWindow = getWindowStart(arr[i].completedAt);
      // Skip duplicates in same window
      var j = i + 1;
      while (j < arr.size() and getWindowStart(arr[j].completedAt) == compWindow) {
        j += 1;
      };

      switch (prevWindow) {
        case null {
          currentStreak := 1;
        };
        case (?prev) {
          // arr is sorted newest-first, so prev is more recent
          if (prev - compWindow == windowNs) {
            currentStreak += 1;
          } else {
            if (currentStreak > longest) longest := currentStreak;
            currentStreak := 1;
          };
        };
      };
      prevWindow := ?compWindow;
      if (currentStreak > longest) longest := currentStreak;
      i := j;
    };

    longest;
  };
};
