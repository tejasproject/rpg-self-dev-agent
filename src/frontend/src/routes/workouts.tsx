import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createRoute } from "@tanstack/react-router";
import { ClipboardList, Dumbbell } from "lucide-react";
import { WorkoutForm } from "../components/WorkoutForm";
import { WorkoutList } from "../components/WorkoutList";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/workouts",
  component: WorkoutsPage,
});

function WorkoutsPage() {
  return (
    <div className="min-h-screen bg-background" data-ocid="workouts.page">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 pt-10 pb-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[oklch(0.6_0.22_220)]/20 flex items-center justify-center">
            <Dumbbell className="h-5 w-5 text-[oklch(0.6_0.22_220)]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-black text-foreground leading-tight">
              Workouts
            </h1>
            <p className="text-sm text-muted-foreground font-body">
              Train hard. Earn XP. Level up.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        defaultValue="log"
        className="flex flex-col"
        data-ocid="workouts.tab"
      >
        <div className="bg-card border-b border-border px-4 pb-0 sticky top-0 z-10">
          <TabsList className="w-full bg-transparent h-12 p-0 gap-0 border-0 rounded-none">
            <TabsTrigger
              value="log"
              className="flex-1 h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-[oklch(0.6_0.22_220)] data-[state=active]:text-[oklch(0.6_0.22_220)] text-muted-foreground font-body font-semibold gap-2 bg-transparent"
              data-ocid="workouts.log_tab"
            >
              <Dumbbell className="h-4 w-4" />
              Log Workout
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="flex-1 h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-[oklch(0.6_0.22_220)] data-[state=active]:text-[oklch(0.6_0.22_220)] text-muted-foreground font-body font-semibold gap-2 bg-transparent"
              data-ocid="workouts.history_tab"
            >
              <ClipboardList className="h-4 w-4" />
              History
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Log Workout Tab */}
        <TabsContent
          value="log"
          className="flex-1 px-4 py-6 space-y-4 mt-0"
          data-ocid="workouts.log_panel"
        >
          <div className="rounded-2xl border border-border bg-card p-5">
            <WorkoutForm />
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent
          value="history"
          className="flex-1 px-4 py-6 mt-0"
          data-ocid="workouts.history_panel"
        >
          <WorkoutList />
        </TabsContent>
      </Tabs>
    </div>
  );
}
