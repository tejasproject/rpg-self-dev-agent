import { Toaster } from "@/components/ui/sonner";
import type { ReactNode } from "react";
import { LevelUpModal } from "../LevelUpModal";
import { BottomNav } from "./BottomNav";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Main scrollable area with bottom nav padding */}
      <main className="flex-1 pb-24 overflow-y-auto">{children}</main>

      {/* Attribution footer */}
      <footer className="fixed bottom-[72px] left-0 right-0 z-30 flex items-center justify-center py-1 pointer-events-none">
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto text-[10px] font-body text-muted-foreground/50 hover:text-muted-foreground transition-colors"
        >
          Powered by Caffeine
        </a>
      </footer>

      <BottomNav />
      <LevelUpModal />
      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          classNames: {
            toast: "bg-card border-border text-foreground font-body",
            description: "text-muted-foreground",
          },
        }}
      />
    </div>
  );
}
