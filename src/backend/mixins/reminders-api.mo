import List "mo:core/List";
import Time "mo:core/Time";
import ReminderLib "../lib/reminders";
import ReminderTypes "../types/reminders";

mixin (
  reminders : List.List<ReminderTypes.Reminder>,
  reminderIdCounter : { var value : Nat },
) {
  /// Creates and persists a new reminder.
  public func createReminder(
    title : Text,
    category : ReminderTypes.ReminderCategory,
    reminderTime : Int,
  ) : async ReminderTypes.Reminder {
    reminderIdCounter.value += 1;
    let reminder = ReminderLib.createReminder(
      title,
      category,
      reminderTime,
      Time.now(),
      reminderIdCounter.value,
    );
    reminders.add(reminder);
    reminder;
  };

  /// Returns all reminders.
  public query func getReminders() : async [ReminderTypes.Reminder] {
    reminders.toArray();
  };

  /// Updates a reminder's time and enabled flag.
  public func updateReminder(
    id : Text,
    reminderTime : Int,
    isEnabled : Bool,
  ) : async ?ReminderTypes.Reminder {
    ReminderLib.updateReminder(reminders, id, reminderTime, isEnabled);
  };

  /// Deletes a reminder by ID; returns true if deleted.
  public func deleteReminder(id : Text) : async Bool {
    ReminderLib.remove(reminders, id);
  };
};
