import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";
import ActivityTypes "../types/activityconfig";
import CharacterLib "../lib/character";
import CharacterTypes "../types/character";

mixin (
  activityConfigs : List.List<ActivityTypes.ActivityConfig>,
  activityLogs : List.List<ActivityTypes.ActivityLog>,
  characterState : CharacterTypes.CharacterState,
  levelUpHistory : List.List<CharacterTypes.LevelUpRecord>,
  activityConfigIdCounter : { var value : Nat },
  activityLogIdCounter : { var value : Nat },
) {

  // ── Default seed data ───────────────────────────────────────────────────────
  let defaultConfigs : [ActivityTypes.ActivityConfig] = [
    { id = "workout";        name = "Workout";         category = "Physical";   xpReward = 30; isCustom = false; createdAt = 0 },
    { id = "martial-arts";   name = "Martial Arts";    category = "Physical";   xpReward = 30; isCustom = false; createdAt = 0 },
    { id = "running";        name = "Running";         category = "Physical";   xpReward = 25; isCustom = false; createdAt = 0 },
    { id = "sports";         name = "Sports";          category = "Physical";   xpReward = 20; isCustom = false; createdAt = 0 },
    { id = "reading";        name = "Reading";         category = "Mental";     xpReward = 20; isCustom = false; createdAt = 0 },
    { id = "meditation";     name = "Meditation";      category = "Mental";     xpReward = 20; isCustom = false; createdAt = 0 },
    { id = "no-distraction"; name = "No Distraction";  category = "Mental";     xpReward = 25; isCustom = false; createdAt = 0 },
    { id = "diary";          name = "Diary Entry";     category = "Mental";     xpReward = 15; isCustom = false; createdAt = 0 },
    { id = "chess";          name = "Chess";           category = "Learning";   xpReward = 20; isCustom = false; createdAt = 0 },
    { id = "knowledge";      name = "Knowledge";       category = "Learning";   xpReward = 20; isCustom = false; createdAt = 0 },
    { id = "public-speaking"; name = "Public Speaking"; category = "Learning";  xpReward = 25; isCustom = false; createdAt = 0 },
    { id = "guitar";         name = "Guitar";          category = "Recreation"; xpReward = 20; isCustom = false; createdAt = 0 },
    { id = "drawing";        name = "Drawing";         category = "Recreation"; xpReward = 20; isCustom = false; createdAt = 0 },
  ];

  /// Seeds default configs into the list if it is currently empty.
  func seedIfEmpty() {
    if (activityConfigs.isEmpty()) {
      for (cfg in defaultConfigs.values()) {
        activityConfigs.add(cfg);
      };
    };
  };

  /// Returns all activity configs, seeding defaults on first call.
  public func getActivityConfigs() : async [ActivityTypes.ActivityConfig] {
    seedIfEmpty();
    activityConfigs.toArray();
  };

  /// Creates and persists a new activity config.
  public func saveActivityConfig(
    name : Text,
    category : Text,
    xpReward : Nat,
    isCustom : Bool,
  ) : async ActivityTypes.ActivityConfig {
    seedIfEmpty();
    activityConfigIdCounter.value += 1;
    let cfg : ActivityTypes.ActivityConfig = {
      id = "custom-" # activityConfigIdCounter.value.toText();
      name;
      category;
      xpReward;
      isCustom;
      createdAt = Time.now();
    };
    activityConfigs.add(cfg);
    cfg;
  };

  /// Updates the XP reward for an existing activity config. Returns null if not found.
  public func updateActivityXP(id : Text, xpReward : Nat) : async ?ActivityTypes.ActivityConfig {
    var updated : ?ActivityTypes.ActivityConfig = null;
    activityConfigs.mapInPlace(func(cfg) {
      if (cfg.id == id) {
        let newCfg = { cfg with xpReward };
        updated := ?newCfg;
        newCfg;
      } else {
        cfg;
      };
    });
    updated;
  };

  /// Deletes a custom activity config by ID. Returns false if not found or not custom.
  public func deleteActivityConfig(id : Text) : async Bool {
    let sizeBefore = activityConfigs.size();
    let remaining = activityConfigs.filter(func(cfg) {
      not (cfg.id == id and cfg.isCustom)
    });
    let sizeAfter = remaining.size();
    if (sizeAfter < sizeBefore) {
      activityConfigs.clear();
      activityConfigs.append(remaining);
      true;
    } else {
      false;
    };
  };

  /// Logs an activity, awards XP, and returns the created log entry. Returns null if activity not found.
  public func logActivity(activityId : Text, value : ?Text) : async ?ActivityTypes.ActivityLog {
    seedIfEmpty();
    switch (activityConfigs.find(func(cfg) { cfg.id == activityId })) {
      case null null;
      case (?cfg) {
        activityLogIdCounter.value += 1;
        let entry : ActivityTypes.ActivityLog = {
          id = "log-" # activityLogIdCounter.value.toText();
          activityId = cfg.id;
          activityName = cfg.name;
          category = cfg.category;
          value;
          xpEarned = cfg.xpReward;
          timestamp = Time.now();
        };
        activityLogs.add(entry);
        ignore CharacterLib.applyXP(characterState, levelUpHistory, cfg.xpReward);
        ?entry;
      };
    };
  };

  /// Returns all activity logs sorted by timestamp descending.
  public query func getActivityLogs() : async [ActivityTypes.ActivityLog] {
    activityLogs.sort(func(a, b) { Int.compare(b.timestamp, a.timestamp) }).toArray();
  };

  /// Returns logs created today (same calendar day based on nanosecond timestamps).
  public query func getTodayActivityLogs() : async [ActivityTypes.ActivityLog] {
    let now = Time.now();
    let nanosPerDay : Int = 86_400_000_000_000;
    let todayStart = (now / nanosPerDay) * nanosPerDay;
    activityLogs.filter(func(entry) { entry.timestamp >= todayStart }).toArray();
  };
};
