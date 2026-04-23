"use client";

import React from "react";
import { Search as SearchIcon } from "lucide-react";
import Refresh from "@/public/assets/saleque-icons/Refresh";
import { cn } from "@/lib/utils";

interface PageActionToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  filterTrigger?: React.ReactNode;
  filterTags?: React.ReactNode;
  searchPlaceholder?: string;
  className?: string;
}

const PageActionToolbarInner = ({
  searchQuery,
  onSearchChange,
  onRefresh,
  filterTrigger,
  filterTags,
  searchPlaceholder = "Search",
  className,
}: PageActionToolbarProps) => {
  const handleInputChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value),
    [onSearchChange]
  );

  return (
    <div className={cn("flex flex-col md:flex-row md:items-center justify-end gap-4", className)}>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3 pr-3 border-r border-border/50 dark:border-white/10">
          {/* Active filter tags */}
          <div className="flex items-center gap-2">
            {filterTags}
          </div>

          {/* Filter Dropdown Trigger */}
          <div className="relative">
            {filterTrigger}
          </div>

          {/* Search Input */}
          <div className="relative group">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={handleInputChange}
              className="pl-9 pr-4 py-2 bg-transparent border border-border/50 dark:border-white/10 rounded-lg text-sm focus:outline-none focus:border-foreground/30 dark:focus:border-white/20 transition-all w-full md:w-64 dark:text-white"
            />
          </div>
        </div>
        
        {/* Refresh Button */}
        <button 
          onClick={onRefresh}
          className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 dark:hover:bg-white/5 rounded-lg border border-border/50 dark:border-white/10 transition-all"
        >
           <Refresh className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const PageActionToolbar = React.memo(PageActionToolbarInner);
