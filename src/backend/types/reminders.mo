import Common "common";

module {
  public type ReminderCategory = { #workout; #martialArts; #habit };

  public type Reminder = {
    id : Common.ID;
    title : Text;
    category : ReminderCategory;
    reminderTime : Common.Timestamp;
    isEnabled : Bool;
    createdAt : Common.Timestamp;
  };
};
