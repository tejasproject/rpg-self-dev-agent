import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyXPStat } from "../types";

interface XPChartProps {
  data: DailyXPStat[];
}

const PURPLE = "var(--color-primary)";
const PURPLE_DIM = "color-mix(in oklch, var(--color-primary) 60%, transparent)";

function formatDateLabel(dateStr: string): string {
  const [, month, day] = dateStr.split("-");
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const m = Number.parseInt(month, 10) - 1;
  return `${monthNames[m]} ${Number.parseInt(day, 10)}`;
}

interface TooltipPayloadItem {
  value: number;
  name: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-body shadow-lg">
      <p className="text-muted-foreground mb-0.5">
        {label ? formatDateLabel(label) : ""}
      </p>
      <p className="font-bold text-primary">
        {payload[0].value.toLocaleString()} XP
      </p>
    </div>
  );
}

export function XPChart({ data }: XPChartProps) {
  if (data.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-12 text-muted-foreground"
        data-ocid="xp_chart.empty_state"
      >
        <div className="text-3xl mb-2">📊</div>
        <p className="font-body text-sm">
          Complete activities to see your XP chart!
        </p>
      </div>
    );
  }

  const maxXP = Math.max(...data.map((d) => d.xpEarned));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      data-ocid="xp_chart.chart"
    >
      <ResponsiveContainer width="100%" height={200}>
        <BarChart
          data={data}
          margin={{ top: 4, right: 4, left: -18, bottom: 0 }}
          barCategoryGap="20%"
        >
          <XAxis
            dataKey="date"
            tick={{ fill: "var(--color-muted-foreground)", fontSize: 9 }}
            tickFormatter={(v: string) => {
              const parts = v.split("-");
              const m = Number.parseInt(parts[1], 10) - 1;
              const d = Number.parseInt(parts[2], 10);
              const months = [
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec",
              ];
              return `${months[m]} ${d}`;
            }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) =>
              v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
            }
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "var(--color-muted)" }}
          />
          <Bar dataKey="xpEarned" radius={[6, 6, 0, 0]} name="XP">
            {data.map((entry, i) => (
              <Cell
                key={entry.date}
                fill={entry.xpEarned === maxXP ? PURPLE : PURPLE_DIM}
                opacity={0.7 + 0.3 * (i / data.length)}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
