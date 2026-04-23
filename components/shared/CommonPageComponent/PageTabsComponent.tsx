"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon: React.ReactNode;
}

interface PageTabsComponentProps<T extends string> {
  tabs: TabOption<T>[];
  activeTab: T;
  onTabChange: (tab: T) => void;
  className?: string;
  tabClassName?: string;
}

interface IconProps {
  color?: string;
  width?: number;
  height?: number;
  className?: string;
}

const TabItem = React.memo(({ 
  tab, 
  isActive, 
  onClick, 
  tabClassName 
}: { 
  tab: TabOption<string>; 
  isActive: boolean; 
  onClick: (id: string) => void;
  tabClassName?: string;
}) => (
  <button
    onClick={() => onClick(tab.id)}
    className={cn(
      "p-2 rounded-md transition-all flex items-center justify-center",
      isActive
        ? "bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white shadow-sm"
        : "text-muted-foreground hover:bg-white/50 dark:hover:bg-white/5",
      tabClassName
    )}
  >
    {React.cloneElement(tab.icon as React.ReactElement<IconProps>, {
      color: isActive ? "currentColor" : "#636360",
      width: 18,
      height: 18
    })}
  </button>
));

TabItem.displayName = "TabItem";

const PageTabsComponentInner = <T extends string>({
  tabs,
  activeTab,
  onTabChange,
  className,
  tabClassName,
}: PageTabsComponentProps<T>) => {
  return (
    <div className={cn(
      "flex items-center gap-2 p-1 bg-muted/50 dark:bg-white/5 border border-border/50 dark:border-white/10 rounded-lg w-fit",
      className
    )}>
      {tabs.map((tab) => (
        <TabItem
          key={tab.id}
          tab={tab}
          isActive={activeTab === tab.id}
          onClick={onTabChange as (id: string) => void}
          tabClassName={tabClassName}
        />
      ))}
    </div>
  );
};

export const PageTabsComponent = React.memo(PageTabsComponentInner) as <T extends string>(props: PageTabsComponentProps<T>) => React.ReactElement;
