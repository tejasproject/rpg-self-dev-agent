import List "mo:core/List";
import ReminderTypes "../types/reminders";

module {
  public type Reminder = ReminderTypes.Reminder;

  /// Creates a new Reminder record.
  public func createReminder(
    title : Text,
    category : ReminderTypes.ReminderCategory,
    reminderTime : Int,
    timestamp : Int,
    idCounter : Nat,
  ) : Reminder {
    {
      id = "r-" # idCounter.toText();
      title;
      category;
      reminderTime;
      isEnabled = true;
      createdAt = timestamp;
    };
  };

  /// Updates a reminder's time and enabled flag; returns the updated reminder.
  public func updateReminder(
    reminders : List.List<Reminder>,
    id : Text,
    reminderTime : Int,
    isEnabled : Bool,
  ) : ?Reminder {
    var updated : ?Reminder = null;
    reminders.mapInPlace(func(r : Reminder) : Reminder {
      if (r.id == id) {
        let newR = { r with reminderTime; isEnabled };
        updated := ?newR;
        newR;
      } else r;
    });
    updated;
  };

  /// Removes the reminder with the given ID; returns true if found.
  public func remove(reminders : List.List<Reminder>, id : Text) : Bool {
    let found = reminders.find(func(r : Reminder) : Bool { r.id == id });
    switch (found) {
      case null false;
      case (?_) {
        let kept = reminders.filter(func(r : Reminder) : Bool { r.id != id });
        reminders.clear();
        reminders.append(kept);
        true;
      };
    };
  };
};
