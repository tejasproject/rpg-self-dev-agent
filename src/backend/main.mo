import List "mo:core/List";
import Map "mo:core/Map";

import CharacterTypes "types/character";
import WorkoutTypes "types/workout";
import MATypes "types/martialarts";
import HabitTypes "types/habits";
import ReminderTypes "types/reminders";
import ProfileTypes "types/profile";
import ActivityTypes "types/activityconfig";

import CharacterAPI "mixins/character-api";
import WorkoutAPI "mixins/workout-api";
import MartialArtsAPI "mixins/martialarts-api";
import HabitsAPI "mixins/habits-api";
import RemindersAPI "mixins/reminders-api";
import StatsAPI "mixins/stats-api";
import ProfileAPI "mixins/profile-api";
import ActivityConfigAPI "mixins/activityconfig-api";

actor {
  // --- Character state ---
  let characterState : CharacterTypes.CharacterState = {
    var currentLevel = 0;
    var currentXP = 0;
    var totalXPEarned = 0;
  };
  let levelUpHistory = List.empty<CharacterTypes.LevelUpRecord>();

  // --- Workout state ---
  let workoutLogs = List.empty<WorkoutTypes.WorkoutLog>();
  let workoutIdCounter = { var value : Nat = 0 };

  // --- Martial Arts state ---
  let maLogs = List.empty<MATypes.MartialArtsLog>();
  let maIdCounter = { var value : Nat = 0 };

  // --- Habits state ---
  let habits = List.empty<HabitTypes.Habit>();
  let habitCompletions = Map.empty<Text, List.List<HabitTypes.HabitCompletion>>();
  let habitIdCounter = { var value : Nat = 0 };
  let completionIdCounter = { var value : Nat = 0 };

  // --- Reminders state ---
  let reminders = List.empty<ReminderTypes.Reminder>();
  let reminderIdCounter = { var value : Nat = 0 };

  // --- Profile state ---
  let userProfileHolder = { var value : ?ProfileTypes.UserProfile = null };

  // --- Activity config / log state ---
  let activityConfigs = List.empty<ActivityTypes.ActivityConfig>();
  let activityLogs = List.empty<ActivityTypes.ActivityLog>();
  let activityConfigIdCounter = { var value : Nat = 0 };
  let activityLogIdCounter = { var value : Nat = 0 };

  // --- Mixin composition ---
  include CharacterAPI(characterState, levelUpHistory);
  include WorkoutAPI(workoutLogs, characterState, levelUpHistory, workoutIdCounter);
  include MartialArtsAPI(maLogs, characterState, levelUpHistory, maIdCounter);
  include HabitsAPI(habits, habitCompletions, characterState, levelUpHistory, habitIdCounter, completionIdCounter);
  include RemindersAPI(reminders, reminderIdCounter);
  include StatsAPI(workoutLogs, maLogs, habits, habitCompletions);
  include ProfileAPI(userProfileHolder);
  include ActivityConfigAPI(activityConfigs, activityLogs, characterState, levelUpHistory, activityConfigIdCounter, activityLogIdCounter);
};
