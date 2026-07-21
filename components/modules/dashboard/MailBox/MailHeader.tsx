"use client";

import React from "react";
import { Loader2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface MailHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  /** Enter — searches immediately instead of waiting out the debounce. */
  onSearchSubmit?: () => void;
  statusFilter: "all" | "read" | "unread";
  onStatusFilterChange: (filter: "all" | "read" | "unread") => void;
  /** True while the list is fetching — swaps the search icon for a spinner. */
  loading?: boolean;
  /**
   * The query the list was actually fetched with (not the live input) plus its
   * match count — so the feedback line never shows a count from a different
   * query while the debounce is still pending.
   */
  appliedQuery?: string;
  resultCount?: number;
}

export const MailHeader = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  statusFilter,
  onStatusFilterChange,
  loading = false,
  appliedQuery = "",
  resultCount,
}: MailHeaderProps) => {

  return (
    <div className="flex flex-col gap-2 p-4 border-b border-border/60 dark:border-border/40 bg-white dark:bg-[#111111] transition-colors duration-200">
      {/* Search + filters share one row on desktop; the filters wrap under it on mobile. */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {loading ? (
              <Loader2 size={18} className="text-muted-foreground animate-spin" />
            ) : (
              <Search size={18} className="text-muted-foreground" />
            )}
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSearchSubmit?.();
              if (e.key === "Escape" && searchQuery) onSearchChange("");
            }}
            placeholder="Search by subject, sender, recipient or message text…"
            className="block w-full pl-10 pr-9 py-2 text-sm bg-muted/40 dark:bg-muted/10 border border-border/60 dark:border-border/40 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden lg:inline text-xs font-semibold text-muted-foreground uppercase tracking-wider mr-1">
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

      {/* Search feedback — proof the query ran, and that it's folder-scoped. */}
      {appliedQuery && !loading && resultCount !== undefined && (
        <p className="text-[11px] text-muted-foreground">
          {resultCount === 0
            ? `No matches for “${appliedQuery}” in this folder`
            : `${resultCount} result${resultCount === 1 ? "" : "s"} for “${appliedQuery}” in this folder`}
        </p>
      )}
    </div>
  );
};
export default MailHeader;
