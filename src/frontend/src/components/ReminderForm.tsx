import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import type { Reminder } from "../types";

interface ReminderFormProps {
  onSubmit: (data: Omit<Reminder, "id" | "createdAt">) => void;
  onCancel: () => void;
  isPending?: boolean;
}

function toLocalISOString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ReminderForm({
  onSubmit,
  onCancel,
  isPending,
}: ReminderFormProps) {
  const defaultDt = (() => {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return toLocalISOString(d);
  })();

  const [form, setForm] = useState({
    title: "",
    category: "workout" as Reminder["category"],
    datetimeLocal: defaultDt,
    isEnabled: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const reminderTime = new Date(form.datetimeLocal).getTime();
    onSubmit({
      title: form.title.trim(),
      category: form.category,
      reminderTime,
      isEnabled: form.isEnabled,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label className="text-foreground font-body font-semibold">Title</Label>
        <Input
          placeholder="e.g. Morning workout"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className="bg-background border-border"
          data-ocid="reminders.title_input"
          required
        />
      </div>

      <div className="space-y-2">
        <Label className="text-foreground font-body font-semibold">
          Category
        </Label>
        <Select
          value={form.category}
          onValueChange={(v) =>
            setForm((f) => ({ ...f, category: v as Reminder["category"] }))
          }
        >
          <SelectTrigger
            className="bg-background border-border"
            data-ocid="reminders.category_select"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="workout">💪 Workout</SelectItem>
            <SelectItem value="martialArts">🥋 Martial Arts</SelectItem>
            <SelectItem value="habit">🌱 Habit</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-foreground font-body font-semibold">
          Date &amp; Time
        </Label>
        <Input
          type="datetime-local"
          value={form.datetimeLocal}
          onChange={(e) =>
            setForm((f) => ({ ...f, datetimeLocal: e.target.value }))
          }
          className="bg-background border-border"
          data-ocid="reminders.datetime_input"
        />
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3">
        <div>
          <p className="font-body font-semibold text-sm text-foreground">
            Enable reminder
          </p>
          <p className="text-xs text-muted-foreground font-body">
            Alert will fire at scheduled time
          </p>
        </div>
        <Switch
          checked={form.isEnabled}
          onCheckedChange={(v) => setForm((f) => ({ ...f, isEnabled: v }))}
          data-ocid="reminders.enabled_toggle"
        />
      </div>

      <div className="flex gap-3 pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 border-border"
          data-ocid="reminders.cancel_button"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isPending || !form.title.trim()}
          className="flex-1 btn-purple font-body font-semibold"
          data-ocid="reminders.submit_button"
        >
          {isPending ? "Saving…" : "Set Reminder"}
        </Button>
      </div>
    </form>
  );
}
