import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createRoute } from "@tanstack/react-router";
import { Bell, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertBanner } from "../components/AlertBanner";
import { ReminderForm } from "../components/ReminderForm";
import { ReminderList } from "../components/ReminderList";
import {
  useCreateReminder,
  useDeleteReminder,
  useGetReminders,
  useToggleReminder,
} from "../hooks/useBackend";
import { useBrowserNotifications } from "../hooks/useReminders";
import type { Reminder } from "../types";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reminders",
  component: RemindersPage,
});

function RemindersPage() {
  const { data: reminders = [] } = useGetReminders();
  const createReminder = useCreateReminder();
  const deleteReminder = useDeleteReminder();
  const toggleReminder = useToggleReminder();
  const [open, setOpen] = useState(false);

  // Triggered in-app alerts: reminders whose time has passed
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(
    new Set(),
  );

  // Schedule browser notifications
  useBrowserNotifications(reminders);

  // Periodically re-evaluate which reminders have triggered
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(interval);
  }, []);

  const triggeredAlerts = reminders.filter(
    (r) => r.isEnabled && r.reminderTime <= now && !dismissedAlerts.has(r.id),
  );

  const handleCreate = async (data: Omit<Reminder, "id" | "createdAt">) => {
    try {
      await createReminder.mutateAsync(data);

      // Schedule browser notification
      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const delay = data.reminderTime - Date.now();
        if (delay > 0) {
          const CATEGORY_LABELS: Record<Reminder["category"], string> = {
            workout: "Workout",
            martialArts: "Martial Arts",
            habit: "Habit",
          };
          setTimeout(() => {
            new Notification(`⏰ ${data.title}`, {
              body: `${CATEGORY_LABELS[data.category]} reminder`,
              icon: "/favicon.ico",
            });
          }, delay);
        }
      }

      toast.success("Reminder set!", {
        description: `"${data.title}" scheduled.`,
      });
      setOpen(false);
    } catch {
      toast.error("Failed to set reminder");
    }
  };

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Browser notifications not supported");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      toast.success("Browser notifications enabled!");
    } else {
      toast.error("Notification permission denied");
    }
  };

  const activeCount = reminders.filter((r) => r.isEnabled).length;

  return (
    <div className="min-h-screen bg-background" data-ocid="reminders.page">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 pt-8 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[oklch(0.75_0.18_80)]" />
              <h1 className="font-display text-2xl font-black text-foreground">
                Reminders
              </h1>
            </div>
            <p className="text-sm text-muted-foreground font-body mt-0.5">
              {activeCount} active · {reminders.length} total
            </p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                className="btn-purple rounded-xl gap-2 font-body font-semibold"
                data-ocid="reminders.add_button"
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </DialogTrigger>
            <DialogContent
              className="bg-card border-border mx-4 rounded-2xl"
              data-ocid="reminders.dialog"
            >
              <DialogHeader>
                <DialogTitle className="font-display text-xl font-black text-foreground">
                  New Reminder
                </DialogTitle>
              </DialogHeader>
              <ReminderForm
                onSubmit={handleCreate}
                onCancel={() => setOpen(false)}
                isPending={createReminder.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 pt-5 space-y-4 pb-24">
        {/* In-app alert banners (triggered reminders) */}
        {triggeredAlerts.length > 0 && (
          <div className="space-y-2" data-ocid="reminders.alert_area">
            {triggeredAlerts.map((r) => {
              const CATEGORY_LABELS: Record<Reminder["category"], string> = {
                workout: "Workout",
                martialArts: "Martial Arts",
                habit: "Habit",
              };
              return (
                <AlertBanner
                  key={r.id}
                  message={`⏰ Reminder: ${r.title}`}
                  subMessage={`${CATEGORY_LABELS[r.category]} — time to go!`}
                  onDismiss={() =>
                    setDismissedAlerts((prev) => new Set([...prev, r.id]))
                  }
                />
              );
            })}
          </div>
        )}

        {/* Notification permission banner */}
        {typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "default" && (
            <motion.div
              className="rounded-2xl border border-primary/30 bg-primary/10 p-4 flex items-center justify-between gap-3"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              data-ocid="reminders.notification_banner"
            >
              <div>
                <p className="font-display font-bold text-sm text-foreground">
                  Enable Notifications
                </p>
                <p className="text-xs text-muted-foreground font-body">
                  Get browser alerts when reminders fire
                </p>
              </div>
              <Button
                type="button"
                onClick={requestNotificationPermission}
                size="sm"
                className="btn-purple shrink-0 font-body text-xs rounded-lg"
                data-ocid="reminders.enable_notifications_button"
              >
                Enable
              </Button>
            </motion.div>
          )}

        {/* Reminder list */}
        <ReminderList
          reminders={reminders}
          onToggle={(id) => toggleReminder.mutate(id)}
          onDelete={(id) => deleteReminder.mutate(id)}
        />
      </div>
    </div>
  );
}
