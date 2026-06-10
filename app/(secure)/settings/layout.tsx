"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import Settings from "@/public/assets/saleque-icons/Settings";
import SettingsSidebar from "@/components/modules/dashboard/SettingsComponent/SettingsSidebar";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // On small screens, /settings shows only the menu (master); a detail route
  // shows only its content. On lg+ both are always visible side-by-side.
  const isIndex = pathname === "/settings";

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#000000] text-foreground dark:text-white transition-colors duration-300 p-4 sm:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Back to menu — mobile only, on detail pages */}
        {!isIndex && (
          <Link
            href="/settings"
            aria-label="Back to settings menu"
            className="lg:hidden shrink-0 p-2 -ml-1 rounded-xl hover:bg-muted dark:hover:bg-white/5 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </Link>
        )}
        <div className="p-2 bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10 rounded-xl shadow-sm">
          <Settings width={24} height={24} color="currentColor" />
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Settings</h1>
      </div>

      {/* Content Grid */}
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 mt-6 sm:mt-8 flex-1">
        {/* Sidebar (master) */}
        <SettingsSidebar className={cn(isIndex ? "flex" : "hidden", "lg:flex")} />

        {/* Main Content (detail) */}
        <main
          className={cn(
            "flex-1 min-w-0 bg-[#f9fafb] dark:bg-[#10100f] p-4 rounded-md",
            isIndex ? "hidden lg:block" : "block"
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
