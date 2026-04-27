import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

interface AlertBannerProps {
  message: string;
  subMessage?: string;
  onDismiss: () => void;
  autoDismissMs?: number;
}

export function AlertBanner({
  message,
  subMessage,
  onDismiss,
  autoDismissMs = 5000,
}: AlertBannerProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300);
    }, autoDismissMs);
    return () => clearTimeout(t);
  }, [autoDismissMs, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="flex items-start gap-3 rounded-xl border border-[oklch(0.75_0.18_80)] bg-[oklch(0.28_0.06_80)] px-4 py-3"
          initial={{ opacity: 0, y: -12, scaleY: 0.95 }}
          animate={{ opacity: 1, y: 0, scaleY: 1 }}
          exit={{ opacity: 0, y: -8, scaleY: 0.95 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          role="alert"
          data-ocid="reminders.toast"
        >
          <span className="text-xl leading-none mt-0.5" aria-hidden>
            ⏰
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-sm text-[oklch(0.95_0.08_80)]">
              {message}
            </p>
            {subMessage && (
              <p className="text-xs text-[oklch(0.75_0.1_80)] font-body mt-0.5">
                {subMessage}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setVisible(false);
              setTimeout(onDismiss, 300);
            }}
            className="p-1 rounded-lg text-[oklch(0.75_0.1_80)] hover:text-[oklch(0.95_0.08_80)] transition-smooth shrink-0"
            aria-label="Dismiss alert"
            data-ocid="reminders.close_button"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface MultiAlertBannerProps {
  alerts: Array<{ id: string; title: string; category: string }>;
  onDismiss: (id: string) => void;
}

export function MultiAlertBanner({ alerts, onDismiss }: MultiAlertBannerProps) {
  return (
    <div className="space-y-2" data-ocid="reminders.alert_area">
      <AnimatePresence>
        {alerts.map((alert) => (
          <AlertBanner
            key={alert.id}
            message={`Reminder: ${alert.title}`}
            subMessage={`${alert.category} — time to go!`}
            onDismiss={() => onDismiss(alert.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
