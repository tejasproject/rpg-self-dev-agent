import Common "common";

module {
  public type HabitFrequency = { #daily; #weekly };

  public type Habit = {
    id : Common.ID;
    name : Text;
    frequency : HabitFrequency;
    xpReward : Nat;
    createdAt : Common.Timestamp;
    isActive : Bool;
  };

  public type HabitCompletion = {
    id : Common.ID;
    habitId : Common.ID;
    completedAt : Common.Timestamp;
    xpEarned : Nat;
    streakAtCompletion : Nat;
  };

  public type CompleteHabitResult = {
    completion : HabitCompletion;
    newStreak : Nat;
    xpEarned : Nat;
    leveledUp : Bool;
  };

  public type HabitWithStats = {
    habit : Habit;
    currentStreak : Nat;
    lastCompleted : ?Common.Timestamp;
    completedToday : Bool;
  };
};
