"use client";

import React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface MailHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: "all" | "read" | "unread";
  onStatusFilterChange: (filter: "all" | "read" | "unread") => void;
}

export const MailHeader = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: MailHeaderProps) => {
  return (
    <div className="flex flex-col gap-4 p-4 border-b border-border/60 dark:border-border/40 bg-white dark:bg-[#111111] transition-colors duration-200">
      {/* Search Row */}
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-muted-foreground" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search mail..."
          className="block w-full pl-10 pr-4 py-2 text-sm bg-muted/40 dark:bg-muted/10 border border-border/60 dark:border-border/40 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all"
        />
      </div>

      {/* Filter Row */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mr-2">
          Filter:
        </span>
        {(["all", "read", "unread"] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => onStatusFilterChange(filter)}
            className={cn(
              "px-3.5 py-1.5 text-xs font-medium rounded-full border transition-all duration-150 cursor-pointer capitalize",
              statusFilter === filter
                ? "bg-blue-600 border-blue-600 text-white shadow-sm font-semibold"
                : "border-border/60 dark:border-border/40 text-muted-foreground hover:bg-muted/50 dark:hover:bg-muted/20 hover:text-foreground"
            )}
          >
            {filter}
          </button>
        ))}
      </div>
    </div>
  );
};
export default MailHeader;
