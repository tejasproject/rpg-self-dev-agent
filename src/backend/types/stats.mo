import Common "common";

module {
  public type DailyXPStat = {
    date : Text;
    xpEarned : Nat;
  };

  public type ActivityEntry = {
    activityType : Text;
    title : Text;
    xpEarned : Nat;
    timestamp : Common.Timestamp;
  };

  public type HabitStreakStat = {
    habitId : Common.ID;
    habitName : Text;
    currentStreak : Nat;
    longestStreak : Nat;
    lastCompleted : ?Common.Timestamp;
  };
};
