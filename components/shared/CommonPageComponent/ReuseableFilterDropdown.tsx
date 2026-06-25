"use client";

import React from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import FilterIcon from "@/public/assets/saleque-icons/FilterIcon";
import { cn } from "@/lib/utils";

interface ReuseableFilterDropdownProps {
  children: React.ReactNode;
  isActive: boolean;
  triggerLabel?: string;
  align?: "start" | "end" | "center";
}

export const ReuseableFilterDropdown = ({
  children,
  isActive,
  triggerLabel = "Filter",
  align = "end",
}: ReuseableFilterDropdownProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          suppressHydrationWarning
          className={cn(
            "flex items-center gap-2 px-4 py-2 border border-border/50 dark:border-white/10 rounded-lg text-sm font-semibold transition-all outline-none leading-none h-[38px]",
            isActive
            ? "text-foreground dark:text-white bg-muted/50 dark:bg-white/10" 
            : "text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-muted/50 dark:hover:bg-white/5"
          )}
        >
          <FilterIcon 
            width={16} 
            height={16} 
            color="currentColor" 
          />
          <span className="leading-none">{triggerLabel}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align={align} 
        className="w-52 bg-white dark:bg-[#121212] border-border/50 dark:border-white/10 p-1.5 shadow-xl rounded-xl z-50 transition-colors"
        sideOffset={8}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
