import React from "react";
import Settings from "@/public/assets/saleque-icons/Settings";
import SettingsSidebar from "@/components/modules/dashboard/SettingsComponent/SettingsSidebar";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen  bg-white dark:bg-[#000000] text-foreground dark:text-white transition-colors duration-300 p-8">
      {/* Header */}
      <div className="flex items-center gap-4 ">
        <div className="p-2 space-x-3 bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10 rounded-xl shadow-sm">
          <Settings width={24} height={24} color="currentColor" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Setting</h1>
      </div>

      {/* Content Grid */}
      <div className="flex flex-col md:flex-row gap-8 mt-8 flex-1">
        {/* Sidebar */}
        <SettingsSidebar />

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 bg-[#f9fafb] dark:bg-[#10100f] p-4 rounded-md ">
          {children}
        </main>
      </div>
    </div>
  );
}
