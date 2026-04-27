import { createRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { CharacterCard } from "../components/CharacterCard";
import { ProfileSetupModal } from "../components/ProfileSetupModal";
import { QuickActions } from "../components/QuickActions";
import { RecentActivity } from "../components/RecentActivity";
import { StreakBadges } from "../components/StreakBadge";
import { useGetProfile, useGetTodayActivityLogs } from "../hooks/useBackend";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: DashboardPage,
});

function DashboardPage() {
  const { data: profile, isLoading: profileLoading } = useGetProfile();
  const { data: todayLogs = [] } = useGetTodayActivityLogs();
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Show modal if profile is not set (once loading is done)
  const showSetup = !profileLoading && !profile;

  return (
    <div className="min-h-screen bg-background pb-6" data-ocid="dashboard.page">
      {/* Profile setup modal */}
      <ProfileSetupModal
        open={showSetup || showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />

      {/* Character card header zone */}
      <div className="bg-card border-b border-border px-4 pt-6 pb-5 shadow-lg">
        <CharacterCard profile={profile} />

        {/* Today's summary pill */}
        {todayLogs.length > 0 && (
          <motion.div
            className="mt-3 flex items-center justify-between rounded-xl bg-muted/50 border border-border/60 px-4 py-2"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            data-ocid="dashboard.today_summary"
          >
            <span className="font-body text-xs text-muted-foreground">
              Activities today
            </span>
            <span className="font-display text-sm font-black text-foreground">
              {todayLogs.length}{" "}
              <span className="font-body text-xs font-normal text-muted-foreground">
                completed
              </span>
            </span>
          </motion.div>
        )}

        {/* Edit profile link */}
        {profile && (
          <motion.button
            className="mt-2 w-full text-center font-body text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors"
            onClick={() => setShowProfileModal(true)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            data-ocid="dashboard.edit_profile_button"
          >
            Edit profile
          </motion.button>
        )}
      </div>

      {/* Streak badges */}
      <motion.div
        className="px-4 pt-5"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.35 }}
      >
        <StreakBadges />
      </motion.div>

      {/* Quick action buttons */}
      <motion.div
        className="px-4 pt-5"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.35 }}
      >
        <QuickActions />
      </motion.div>

      {/* Recent activity feed */}
      <motion.div
        className="px-4 pt-6"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.26, duration: 0.35 }}
      >
        <RecentActivity />
      </motion.div>
    </div>
  );
}
