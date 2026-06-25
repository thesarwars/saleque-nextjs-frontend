"use client";

import React, { useState } from "react";
import { Search, RotateCcw, Trash2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrashItemType } from "@/lib/trash/types";

type FilterType = "all" | TrashItemType;

interface TrashHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeFilter: FilterType;
  onFilterChange: (f: FilterType) => void;
  counts: Record<FilterType, number>;
  selectedCount: number;
  totalCount: number;
  onRestoreSelected: () => void;
  onEmptyTrash: () => void;
}

const FILTER_TABS: { id: FilterType; label: string }[] = [
  { id: "all", label: "All" },
  { id: "lead", label: "Leads" },
  { id: "deal", label: "Deals" },
  { id: "task", label: "Tasks" },
  { id: "account", label: "Accounts" },
  { id: "activity", label: "Activities" },
];

export const TrashHeader = ({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  counts,
  selectedCount,
  totalCount,
  onRestoreSelected,
  onEmptyTrash,
}: TrashHeaderProps) => {
  const [confirming, setConfirming] = useState(false);

  const handleEmptyClick = () => {
    if (!confirming) { setConfirming(true); return; }
    setConfirming(false);
    onEmptyTrash();
  };

  return (
    <div className="shrink-0 border-b border-border/60 dark:border-border/40">
      {/* Top Row */}
      <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
        <div>
          <h1 className="text-base font-bold text-foreground">Trash</h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Items are permanently deleted after 30 days.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Search */}
          <div className="relative">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search trash..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-7 pr-3 py-1.5 text-xs rounded-lg bg-muted/40 dark:bg-white/5 border border-border/60 dark:border-border/40 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-44 transition-all"
            />
          </div>

          {/* Empty Trash */}
          {totalCount > 0 && (
            <button
              onClick={handleEmptyClick}
              onBlur={() => setTimeout(() => setConfirming(false), 200)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap border",
                confirming
                  ? "bg-red-600 dark:bg-red-700 text-white border-red-600 dark:border-red-700"
                  : "text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/20"
              )}
            >
              {confirming ? <AlertTriangle size={13} /> : <Trash2 size={13} />}
              <span className="hidden sm:inline">
                {confirming ? "Click again to confirm" : "Empty Trash"}
              </span>
            </button>
          )}

        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-0.5 px-4 pb-3 overflow-x-auto scrollbar-none">
        {FILTER_TABS.map((tab) => {
          const count = counts[tab.id] ?? 0;
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onFilterChange(tab.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap",
                isActive
                  ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-semibold"
                  : "text-muted-foreground hover:bg-muted/50 dark:hover:bg-muted/20 hover:text-foreground"
              )}
            >
              {tab.label}
              {count > 0 && (
                <span
                  className={cn(
                    "text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none",
                    isActive
                      ? "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300"
                      : "bg-muted dark:bg-white/10 text-muted-foreground"
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bulk Action Bar */}
      {selectedCount > 0 && (
        <div className="flex items-center gap-3 px-5 py-2.5 bg-blue-50/80 dark:bg-blue-950/20 border-t border-blue-100 dark:border-blue-900/30">
          <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
            {selectedCount} item{selectedCount > 1 ? "s" : ""} selected
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onRestoreSelected}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors cursor-pointer"
            >
              <RotateCcw size={12} />
              Restore
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrashHeader;
