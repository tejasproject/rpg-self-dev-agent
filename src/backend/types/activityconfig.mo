module {
  public type ActivityCategory = {
    #physical;
    #mental;
    #learning;
    #recreation;
  };

  public type ActivityConfig = {
    id : Text;
    name : Text;
    category : Text;
    xpReward : Nat;
    isCustom : Bool;
    createdAt : Int;
  };

  public type ActivityLog = {
    id : Text;
    activityId : Text;
    activityName : Text;
    category : Text;
    value : ?Text;
    xpEarned : Nat;
    timestamp : Int;
  };

  public type ActivityLogResult = {
    #ok : ActivityLog;
  };
};
