"use client";

import { useState } from "react";
import { SidebarContainer } from "@/components/modules/dashboard/sidebar/SidebarContainer";
import { MobileSidebar } from "@/components/modules/dashboard/sidebar/MobileSidebar";
import { TopbarContainer } from "@/components/modules/dashboard/topbar/TopbarContainer";
import { MobileTopbar } from "@/components/modules/dashboard/topbar/MobileTopbar";
import { BottomNavigation } from "@/components/modules/dashboard/bottomnav/BottomNavigation";
import { PermissionsLoader } from "@/components/shared/PermissionsLoader";
import { EmailVerificationBanner } from "@/components/shared/EmailVerificationBanner";
import { OnboardingGuard } from "@/components/shared/OnboardingGuard";
import { RealtimeProvider } from "@/providers/RealtimeProvider";

export const DashboardShell = ({ children }: { children: React.ReactNode }) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <PermissionsLoader />
      <OnboardingGuard />
      {/* Realtime WebSocket — live bell + record-update events (EPIC-26) */}
      <RealtimeProvider />
      {/* Desktop Sidebar — hidden on mobile/tablet */}
      <SidebarContainer />

      {/* Mobile Sidebar drawer — visible on mobile/tablet only */}
      <MobileSidebar
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Topbar — visible on mobile/tablet only */}
        <MobileTopbar onMenuClick={() => setIsMobileSidebarOpen(true)} />

        {/* Desktop Topbar — hidden on mobile/tablet */}
        <TopbarContainer />

        {/* Email verification banner */}
        <EmailVerificationBanner />

        {/* Content Area — extra bottom padding on mobile for the bottom nav */}
        <main className="flex-1 overflow-y-auto scrollbar-thin bg-[#fefeff] dark:bg-[#040404] transition-colors duration-300 pb-16 lg:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation — visible on mobile/tablet only */}
      <BottomNavigation />
    </div>
  );
};
