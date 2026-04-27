import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createRoute } from "@tanstack/react-router";
import { ClipboardList, Shield, Swords } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { MartialArtsForm } from "../components/MartialArtsForm";
import { MartialArtsList } from "../components/MartialArtsList";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/martial-arts",
  component: MartialArtsPage,
});

function MartialArtsPage() {
  const [activeTab, setActiveTab] = useState("log");

  return (
    <div
      className="flex flex-col min-h-screen bg-background"
      data-ocid="martial_arts.page"
    >
      {/* Page header */}
      <div className="bg-card border-b border-border px-4 pt-8 pb-4">
        <div className="flex items-center gap-3">
          <motion.div
            className="h-11 w-11 rounded-2xl bg-[oklch(0.65_0.22_145)]/20 flex items-center justify-center"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Shield className="h-6 w-6 text-[oklch(0.65_0.22_145)]" />
          </motion.div>
          <div>
            <h1 className="font-display text-2xl font-black text-foreground leading-tight">
              Martial Arts
            </h1>
            <p className="text-sm text-muted-foreground font-body">
              Track your training, earn XP
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex flex-col flex-1"
      >
        <TabsList
          className="mx-4 mt-4 mb-1 grid grid-cols-2 bg-muted rounded-xl h-11 p-1"
          data-ocid="martial_arts.tabs"
        >
          <TabsTrigger
            value="log"
            className="rounded-lg font-body font-semibold text-sm flex items-center gap-1.5
              data-[state=active]:bg-[oklch(0.65_0.22_145)] data-[state=active]:text-[oklch(0.14_0.01_145)]
              data-[state=active]:shadow-md transition-smooth"
            data-ocid="martial_arts.log_tab"
          >
            <Swords className="h-4 w-4" />
            Log Session
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="rounded-lg font-body font-semibold text-sm flex items-center gap-1.5
              data-[state=active]:bg-[oklch(0.65_0.22_145)] data-[state=active]:text-[oklch(0.14_0.01_145)]
              data-[state=active]:shadow-md transition-smooth"
            data-ocid="martial_arts.history_tab"
          >
            <ClipboardList className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        {/* Log Session tab */}
        <TabsContent value="log" className="flex-1 mt-0">
          <ScrollArea className="h-full">
            <MartialArtsForm onSuccess={() => setActiveTab("history")} />
          </ScrollArea>
        </TabsContent>

        {/* History tab */}
        <TabsContent value="history" className="flex-1 mt-0">
          <ScrollArea className="h-full">
            <MartialArtsList />
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
