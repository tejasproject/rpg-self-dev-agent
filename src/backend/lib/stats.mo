import List "mo:core/List";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Int "mo:core/Int";
import StatsTypes "../types/stats";
import WorkoutTypes "../types/workout";
import MATypes "../types/martialarts";
import HabitTypes "../types/habits";

module {
  public type DailyXPStat = StatsTypes.DailyXPStat;
  public type ActivityEntry = StatsTypes.ActivityEntry;
  public type HabitStreakStat = StatsTypes.HabitStreakStat;

  let NS_PER_DAY : Int = 86_400_000_000_000;
  let NS_PER_WEEK : Int = 604_800_000_000_000;

  /// Returns start-of-day timestamp for a given nanosecond timestamp.
  func startOfDay(nsTs : Int) : Int {
    (nsTs / NS_PER_DAY) * NS_PER_DAY;
  };

  /// Formats a day offset as "YYYY-MM-DD" approximation using days since epoch.
  func dayLabel(daysSinceEpoch : Int) : Text {
    // Simple epoch-based date: approximate using day count
    // Using fixed reference: 1970-01-01 = day 0
    let totalDays = daysSinceEpoch;
    // Approximate year/month/day using Gregorian calendar algorithm
    let z = totalDays + 719468;
    let era = (if (z >= 0) z else z - 146096) / 146097;
    let doe = z - era * 146097;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if (mp < 10) mp + 3 else mp - 9;
    let yr = if (m <= 2) y + 1 else y;

    let pad2 = func(n : Int) : Text {
      if (n < 10) "0" # n.toText() else n.toText()
    };
    yr.toText() # "-" # pad2(m) # "-" # pad2(d);
  };

  /// Aggregates XP earned per day over the last `days` days.
  public func getDailyXPStats(
    workouts : List.List<WorkoutTypes.WorkoutLog>,
    maLogs : List.List<MATypes.MartialArtsLog>,
    habitCompletions : List.List<HabitTypes.HabitCompletion>,
    days : Nat,
    nowNs : Int,
  ) : [DailyXPStat] {
    // Build a map: dayStart -> xpTotal
    let xpByDay = Map.empty<Int, Nat>();
    let cutoff = nowNs - (days.toInt() * NS_PER_DAY);

    workouts.forEach(func(w : WorkoutTypes.WorkoutLog) {
      if (w.timestamp >= cutoff) {
        let day = startOfDay(w.timestamp);
        let prev = switch (xpByDay.get(day)) { case (?v) v; case null 0 };
        xpByDay.add(day, prev + w.xpEarned);
      };
    });

    maLogs.forEach(func(m : MATypes.MartialArtsLog) {
      if (m.timestamp >= cutoff) {
        let day = startOfDay(m.timestamp);
        let prev = switch (xpByDay.get(day)) { case (?v) v; case null 0 };
        xpByDay.add(day, prev + m.xpEarned);
      };
    });

    habitCompletions.forEach(func(hc : HabitTypes.HabitCompletion) {
      if (hc.completedAt >= cutoff) {
        let day = startOfDay(hc.completedAt);
        let prev = switch (xpByDay.get(day)) { case (?v) v; case null 0 };
        xpByDay.add(day, prev + hc.xpEarned);
      };
    });

    // Convert to sorted array
    let entries = xpByDay.toArray();
    let sorted = entries.sort(func(a : (Int, Nat), b : (Int, Nat)) : { #less; #equal; #greater } {
      let (aDay, _) = a;
      let (bDay, _) = b;
      Int.compare(aDay, bDay)
    });
    sorted.map<(Int, Nat), DailyXPStat>(func(pair) {
      let (dayStart, xp) = pair;
      {
        date = dayLabel(dayStart / NS_PER_DAY);
        xpEarned = xp;
      }
    });
  };

  /// Returns recent activity entries across all types, sorted newest first.
  public func getActivityHistory(
    workouts : List.List<WorkoutTypes.WorkoutLog>,
    maLogs : List.List<MATypes.MartialArtsLog>,
    habitCompletions : List.List<HabitTypes.HabitCompletion>,
    habits : List.List<HabitTypes.Habit>,
    limit : Nat,
  ) : [ActivityEntry] {
    let entries = List.empty<ActivityEntry>();

    workouts.forEach(func(w : WorkoutTypes.WorkoutLog) {
      entries.add({
        activityType = "workout";
        title = w.workoutType;
        xpEarned = w.xpEarned;
        timestamp = w.timestamp;
      });
    });

    maLogs.forEach(func(m : MATypes.MartialArtsLog) {
      entries.add({
        activityType = "martialArts";
        title = m.style;
        xpEarned = m.xpEarned;
        timestamp = m.timestamp;
      });
    });

    habitCompletions.forEach(func(hc : HabitTypes.HabitCompletion) {
      // Look up habit name
      let habitName = switch (habits.find(func(h : HabitTypes.Habit) : Bool { h.id == hc.habitId })) {
        case (?h) h.name;
        case null "Habit";
      };
      entries.add({
        activityType = "habit";
        title = habitName;
        xpEarned = hc.xpEarned;
        timestamp = hc.completedAt;
      });
    });

    let sorted = entries.sort(func(a, b) = if (a.timestamp > b.timestamp) #less else if (a.timestamp < b.timestamp) #greater else #equal);
    sorted.toArray().sliceToArray(0, limit.toInt());
  };

  /// Computes current and longest streak for a habit's completions.
  func computeStreakStats(
    completions : List.List<HabitTypes.HabitCompletion>,
    frequency : HabitTypes.HabitFrequency,
    nowNs : Int,
  ) : { current : Nat; longest : Nat; lastCompleted : ?Int } {
    let windowNs : Int = switch (frequency) {
      case (#daily) NS_PER_DAY;
      case (#weekly) NS_PER_WEEK;
    };

    let getWindowStart : Int -> Int = switch (frequency) {
      case (#daily) func(t) { (t / NS_PER_DAY) * NS_PER_DAY };
      case (#weekly) func(t) {
        let totalDays = t / NS_PER_DAY;
        let dow = Int.rem(totalDays + 3, 7);
        (totalDays - dow) * NS_PER_DAY;
      };
    };

    let sorted = completions.sort(func(a, b) = if (a.completedAt > b.completedAt) #less else if (a.completedAt < b.completedAt) #greater else #equal);
    let arr = sorted.toArray();

    let lastComp : ?Int = if (arr.size() == 0) null else ?arr[0].completedAt;

    if (arr.size() == 0) return { current = 0; longest = 0; lastCompleted = null };

    let currentWindowStart = getWindowStart(nowNs);
    let latestWindowStart = getWindowStart(arr[0].completedAt);

    // Current streak: walk from latest window backwards
    var current = 0;
    if (currentWindowStart - latestWindowStart <= windowNs) {
      var expectedWindow = latestWindowStart;
      var i = 0;
      label walkLoop while (i < arr.size()) {
        let compWindow = getWindowStart(arr[i].completedAt);
        if (compWindow == expectedWindow) {
          current += 1;
          expectedWindow -= windowNs;
          i += 1;
          while (i < arr.size() and getWindowStart(arr[i].completedAt) == compWindow) {
            i += 1;
          };
        } else {
          i := arr.size();
        };
      };
    };

    // Longest streak: scan all
    var longest = 0;
    var runLen = 0;
    var prevWindow : ?Int = null;
    var i2 = 0;
    while (i2 < arr.size()) {
      let compWindow = getWindowStart(arr[i2].completedAt);
      var j = i2 + 1;
      while (j < arr.size() and getWindowStart(arr[j].completedAt) == compWindow) {
        j += 1;
      };
      switch (prevWindow) {
        case null { runLen := 1 };
        case (?prev) {
          if (prev - compWindow == windowNs) { runLen += 1 }
          else {
            if (runLen > longest) longest := runLen;
            runLen := 1;
          };
        };
      };
      prevWindow := ?compWindow;
      if (runLen > longest) longest := runLen;
      i2 := j;
    };

    { current; longest; lastCompleted = lastComp };
  };

  /// Returns streak statistics for a list of habits and their completions.
  public func getAllStreaks(
    habits : List.List<HabitTypes.Habit>,
    habitCompletions : Map.Map<Text, List.List<HabitTypes.HabitCompletion>>,
    nowNs : Int,
  ) : [HabitStreakStat] {
    let results = List.empty<HabitStreakStat>();
    habits.forEach(func(h : HabitTypes.Habit) {
      if (h.isActive) {
        let completions = switch (habitCompletions.get(h.id)) {
          case (?list) list;
          case null List.empty<HabitTypes.HabitCompletion>();
        };
        let stats = computeStreakStats(completions, h.frequency, nowNs);
        results.add({
          habitId = h.id;
          habitName = h.name;
          currentStreak = stats.current;
          longestStreak = stats.longest;
          lastCompleted = stats.lastCompleted;
        });
      };
    });
    results.toArray();
  };
};
