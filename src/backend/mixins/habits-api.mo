import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import HabitLib "../lib/habits";
import CharacterLib "../lib/character";
import HabitTypes "../types/habits";
import CharacterTypes "../types/character";

mixin (
  habits : List.List<HabitTypes.Habit>,
  habitCompletions : Map.Map<Text, List.List<HabitTypes.HabitCompletion>>,
  characterState : CharacterTypes.CharacterState,
  levelUpHistory : List.List<CharacterTypes.LevelUpRecord>,
  habitIdCounter : { var value : Nat },
  completionIdCounter : { var value : Nat },
) {
  /// Creates and persists a new habit.
  public func createHabit(
    name : Text,
    frequency : HabitTypes.HabitFrequency,
    xpReward : Nat,
  ) : async HabitTypes.Habit {
    habitIdCounter.value += 1;
    let habit = HabitLib.createHabit(name, frequency, xpReward, Time.now(), habitIdCounter.value);
    habits.add(habit);
    habit;
  };

  /// Marks a habit as completed, awards XP, and updates streak.
  public func completeHabit(habitId : Text) : async HabitTypes.CompleteHabitResult {
    let habit = switch (habits.find(func(h : HabitTypes.Habit) : Bool { h.id == habitId and h.isActive })) {
      case (?h) h;
      case null Runtime.trap("Habit not found: " # habitId);
    };

    let completionsList = switch (habitCompletions.get(habitId)) {
      case (?list) list;
      case null {
        let newList = List.empty<HabitTypes.HabitCompletion>();
        habitCompletions.add(habitId, newList);
        newList;
      };
    };

    let now = Time.now();
    let newStreak = HabitLib.computeStreak(completionsList, habit.frequency, now) + 1;

    completionIdCounter.value += 1;
    let completion = HabitLib.createCompletion(
      habitId,
      habit.xpReward,
      newStreak,
      now,
      completionIdCounter.value,
    );
    completionsList.add(completion);

    let xpResult = CharacterLib.applyXP(characterState, levelUpHistory, habit.xpReward);

    {
      completion;
      newStreak;
      xpEarned = habit.xpReward;
      leveledUp = xpResult.leveledUp;
    };
  };

  /// Returns all active habits with their current stats.
  public query func getHabits() : async [HabitTypes.HabitWithStats] {
    let now = Time.now();
    let result = List.empty<HabitTypes.HabitWithStats>();
    habits.forEach(func(h : HabitTypes.Habit) {
      if (h.isActive) {
        let completionsList = switch (habitCompletions.get(h.id)) {
          case (?list) list;
          case null List.empty<HabitTypes.HabitCompletion>();
        };
        result.add(HabitLib.toHabitWithStats(h, completionsList, now));
      };
    });
    result.toArray();
  };

  /// Returns recent completions for a specific habit.
  public query func getHabitCompletions(
    habitId : Text,
    limit : Nat,
  ) : async [HabitTypes.HabitCompletion] {
    let completionsList = switch (habitCompletions.get(habitId)) {
      case (?list) list;
      case null List.empty<HabitTypes.HabitCompletion>();
    };
    HabitLib.getRecentCompletions(completionsList, limit);
  };

  /// Deactivates (soft-deletes) a habit by ID; returns true if found.
  public func deleteHabit(habitId : Text) : async Bool {
    var found = false;
    habits.mapInPlace(func(h : HabitTypes.Habit) : HabitTypes.Habit {
      if (h.id == habitId) {
        found := true;
        { h with isActive = false };
      } else h;
    });
    found;
  };
};
