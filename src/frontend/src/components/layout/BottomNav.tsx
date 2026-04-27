import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart2,
  BookOpen,
  Brain,
  Dumbbell,
  Home,
  Mic,
  Music2,
} from "lucide-react";

const NAV_ITEMS = [
  {
    to: "/",
    label: "Home",
    icon: Home,
    color: "text-[oklch(0.65_0.25_300)]",
    activeColor: "text-[oklch(0.7_0.27_300)]",
    ocid: "nav.home",
  },
  {
    to: "/physical",
    label: "Physical",
    icon: Dumbbell,
    color: "text-[oklch(0.6_0.22_220)]",
    activeColor: "text-[oklch(0.65_0.24_220)]",
    ocid: "nav.physical",
  },
  {
    to: "/mental",
    label: "Mental",
    icon: Brain,
    color: "text-[oklch(0.7_0.2_175)]",
    activeColor: "text-[oklch(0.75_0.22_175)]",
    ocid: "nav.mental",
  },
  {
    to: "/learning",
    label: "Learning",
    icon: BookOpen,
    color: "text-[oklch(0.7_0.2_65)]",
    activeColor: "text-[oklch(0.75_0.22_65)]",
    ocid: "nav.learning",
  },
  {
    to: "/recreation",
    label: "Recreation",
    icon: Music2,
    color: "text-[oklch(0.65_0.22_30)]",
    activeColor: "text-[oklch(0.7_0.24_30)]",
    ocid: "nav.recreation",
  },
  {
    to: "/stats",
    label: "Stats",
    icon: BarChart2,
    color: "text-muted-foreground",
    activeColor: "text-foreground",
    ocid: "nav.stats",
  },
  {
    to: "/voice",
    label: "Voice",
    icon: Mic,
    color: "text-muted-foreground",
    activeColor: "text-foreground",
    ocid: "nav.voice",
  },
] as const;

export function BottomNav() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-sm border-t border-border safe-area-inset-bottom">
      <div className="flex items-center justify-around px-1 py-2 max-w-lg mx-auto">
        {NAV_ITEMS.map(
          ({ to, label, icon: Icon, color, activeColor, ocid }) => {
            const isActive =
              to === "/" ? currentPath === "/" : currentPath.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className="relative flex flex-col items-center gap-0.5 px-1.5 py-1 min-w-[40px] min-h-[44px] justify-center rounded-lg transition-smooth"
                data-ocid={ocid}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-smooth",
                    isActive ? activeColor : color,
                  )}
                />
                <span
                  className={cn(
                    "text-[9px] font-body font-medium leading-none transition-smooth",
                    isActive ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {label}
                </span>
                {isActive && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />
                )}
              </Link>
            );
          },
        )}
      </div>
    </nav>
  );
}
