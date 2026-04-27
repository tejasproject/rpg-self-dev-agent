import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Clock, Shield, Swords, Trash2, Zap } from "lucide-react";
import { motion } from "motion/react";
import {
  useDeleteMartialArtsLog,
  useGetMartialArtsLogs,
} from "../hooks/useBackend";

const STYLE_COLORS: Record<string, string> = {
  Karate: "oklch(0.65 0.22 145)",
  Boxing: "oklch(0.62 0.22 140)",
  "Muay Thai": "oklch(0.68 0.2 148)",
  "Jiu-Jitsu": "oklch(0.6 0.22 150)",
  Taekwondo: "oklch(0.66 0.21 143)",
  Other: "oklch(0.55 0.12 145)",
};

function getStyleColor(style: string): string {
  return STYLE_COLORS[style] ?? STYLE_COLORS.Other;
}

export function MartialArtsList() {
  const { data: logs = [], isLoading } = useGetMartialArtsLogs();
  const deleteLog = useDeleteMartialArtsLog();

  if (isLoading) {
    return (
      <div
        className="px-4 pt-4 space-y-3"
        data-ocid="martial_arts.loading_state"
      >
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <motion.div
        className="mx-4 mt-8 rounded-2xl border border-border bg-card p-10 text-center"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        data-ocid="martial_arts.empty_state"
      >
        <div className="h-16 w-16 rounded-full bg-[oklch(0.65_0.22_145)]/15 flex items-center justify-center mx-auto mb-4">
          <Shield className="h-8 w-8 text-[oklch(0.65_0.22_145)]" />
        </div>
        <p className="font-display font-bold text-foreground text-lg">
          No sessions yet
        </p>
        <p className="text-sm text-muted-foreground font-body mt-1">
          Log your first martial arts training session to earn XP!
        </p>
      </motion.div>
    );
  }

  return (
    <div
      className="px-4 pt-4 pb-6 space-y-3"
      data-ocid="martial_arts.history_list"
    >
      {logs.map((log, i) => {
        const styleColor = getStyleColor(log.style);
        return (
          <motion.div
            key={log.id}
            className="rounded-2xl border border-border bg-card p-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            data-ocid={`martial_arts.item.${i + 1}`}
          >
            {/* Top row: icon + style badge + delete */}
            <div className="flex items-start gap-3">
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: `color-mix(in oklch, ${styleColor} 20%, transparent)`,
                }}
              >
                <Shield className="h-5 w-5" style={{ color: styleColor }} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display font-bold text-foreground">
                    {log.style}
                  </span>
                  <Badge
                    className="text-xs font-body px-2 py-0.5 rounded-full border-0"
                    style={{
                      background: `color-mix(in oklch, ${styleColor} 25%, transparent)`,
                      color: styleColor,
                    }}
                  >
                    {log.style}
                  </Badge>
                </div>

                <p className="text-xs text-muted-foreground font-body truncate mt-0.5">
                  {log.techniquesPracticed}
                </p>

                {/* Stats row */}
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground font-body">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {log.durationMinutes}min
                  </span>
                  {log.sparringRounds > 0 && (
                    <span className="flex items-center gap-1">
                      <Swords className="h-3 w-3 text-[oklch(0.65_0.22_145)]" />
                      <span className="text-[oklch(0.65_0.22_145)] font-semibold">
                        {log.sparringRounds}
                      </span>{" "}
                      round{log.sparringRounds !== 1 ? "s" : ""}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-[oklch(0.7_0.2_65)] font-semibold">
                    <Zap className="h-3 w-3" />+{log.xpEarned} XP
                  </span>
                </div>

                {log.notes && (
                  <p className="text-xs text-muted-foreground mt-1.5 font-body line-clamp-2 italic">
                    "{log.notes}"
                  </p>
                )}

                <p className="text-xs text-muted-foreground mt-1.5 font-body">
                  {formatDistanceToNow(log.timestamp, { addSuffix: true })}
                </p>
              </div>

              <button
                type="button"
                onClick={() => deleteLog.mutate(log.id)}
                className="p-2 rounded-lg text-muted-foreground hover:text-destructive transition-smooth shrink-0"
                aria-label={`Delete ${log.style} session`}
                data-ocid={`martial_arts.delete_button.${i + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
