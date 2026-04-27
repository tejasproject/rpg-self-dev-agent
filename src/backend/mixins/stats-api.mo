import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import StatsLib "../lib/stats";
import StatsTypes "../types/stats";
import WorkoutTypes "../types/workout";
import MATypes "../types/martialarts";
import HabitTypes "../types/habits";

mixin (
  workoutLogs : List.List<WorkoutTypes.WorkoutLog>,
  maLogs : List.List<MATypes.MartialArtsLog>,
  habits : List.List<HabitTypes.Habit>,
  habitCompletions : Map.Map<Text, List.List<HabitTypes.HabitCompletion>>,
) {
  /// Returns daily XP earned over the last `days` days.
  public query func getDailyXPStats(days : Nat) : async [StatsTypes.DailyXPStat] {
    // Flatten all habit completions into a single list
    let allCompletions = List.empty<HabitTypes.HabitCompletion>();
    for ((_, completionList) in habitCompletions.entries()) {
      allCompletions.append(completionList);
    };
    StatsLib.getDailyXPStats(workoutLogs, maLogs, allCompletions, days, Time.now());
  };

  /// Returns a unified activity history across all types.
  public query func getActivityHistory(limit : Nat) : async [StatsTypes.ActivityEntry] {
    let allCompletions = List.empty<HabitTypes.HabitCompletion>();
    for ((_, completionList) in habitCompletions.entries()) {
      allCompletions.append(completionList);
    };
    StatsLib.getActivityHistory(workoutLogs, maLogs, allCompletions, habits, limit);
  };

  /// Returns streak statistics for all active habits.
  public query func getAllStreaks() : async [StatsTypes.HabitStreakStat] {
    StatsLib.getAllStreaks(habits, habitCompletions, Time.now());
  };
};
