"use client";

import React, { useCallback } from "react";
import { cn } from "@/lib/utils";

interface TabButtonProps {
  tab: string;
  active: boolean;
  onTabClick: (tab: string) => void;
}

const TabButtonInner = ({ tab, active, onTabClick }: TabButtonProps) => {
  const handleClick = useCallback(() => {
    onTabClick(tab);
  }, [tab, onTabClick]);

  return (
    <button
      onClick={handleClick}
      className={cn(
        "shrink-0 whitespace-nowrap px-5 py-2.5 text-xs font-bold rounded-xl transition-all duration-300",
        active
          ? "bg-[#2a2a29] dark:bg-[#1a1a1a] text-white shadow-lg shadow-black/40 ring-1 ring-white/10 scale-105"
          : "text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-white/5"
      )}
    >
      {tab}
    </button>
  );
};

const TabButton = React.memo(TabButtonInner);

interface DetailsTabsProps {
  tabs: string[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  className?: string;
  /** Optional content pinned to the right of the tab strip (e.g. a mobile drawer trigger). */
  rightSlot?: React.ReactNode;
}

const DetailsTabsInner = ({ tabs, activeTab, onTabChange, className, rightSlot }: DetailsTabsProps) => {
  return (
    <div className={cn("flex items-center gap-3 mt-8 mx-8", className)}>
      {/* Scrollable pill strip — never clips, hugs content on lg+ */}
      <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-[#10100f] border border-border/50 dark:border-white/10 rounded-2xl shadow-inner shadow-black/10 transition-colors duration-300 overflow-x-auto scrollbar-hide min-w-0 lg:w-fit">
        {tabs.map((tab) => (
          <TabButton
            key={tab}
            tab={tab}
            active={activeTab === tab}
            onTabClick={onTabChange}
          />
        ))}
      </div>

      {rightSlot && <div className="shrink-0 lg:hidden">{rightSlot}</div>}
    </div>
  );
};

export const DetailsTabs = React.memo(DetailsTabsInner);
