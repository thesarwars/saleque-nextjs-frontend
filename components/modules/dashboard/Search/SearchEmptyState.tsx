"use client";

import React, { useEffect, useState } from "react";
import { SearchX, Clock, X } from "lucide-react";
import { getRecentSearches, clearRecentSearches } from "@/lib/search/recentSearches";

interface SearchEmptyStateProps {
  /**
   * When set, renders a "no results" message for that query instead of the
   * recent-searches list. Kept for backward compatibility with SearchPageView.
   */
  query?: string;
  /** Called when the user clicks a recent search entry. Only used when `query` is absent. */
  onRecentSearchClick?: (q: string) => void;
}

export const SearchEmptyState = ({
  query,
  onRecentSearchClick,
}: SearchEmptyStateProps) => {
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Hydrate from localStorage on mount (SSR-safe: runs client-side only).
  useEffect(() => {
    if (!query) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRecentSearches(getRecentSearches());
    }
  }, [query]);

  // ── "No results for <query>" variant (used by SearchPageView) ─────────────
  if (query) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-muted/50 dark:bg-white/5 flex items-center justify-center mb-4">
          <SearchX size={22} className="text-muted-foreground" />
        </div>
        <p className="text-sm font-semibold text-foreground">No results found</p>
        <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
          No records match{" "}
          <span className="font-semibold text-foreground">&quot;{query}&quot;</span>.
          Try a different keyword or check the spelling.
        </p>
      </div>
    );
  }

  // ── Recent searches variant (used by SearchModalContent) ──────────────────

  const handleClearAll = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  if (recentSearches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-8 text-center">
        <div className="w-10 h-10 rounded-2xl bg-muted/50 dark:bg-white/5 flex items-center justify-center mb-3">
          <SearchX size={18} className="text-muted-foreground" />
        </div>
        <p className="text-sm font-semibold text-foreground">No recent searches</p>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs leading-relaxed">
          Your recent searches will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-4 pb-2">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
          Recent Searches
        </p>
        <button
          onClick={handleClearAll}
          className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <X size={10} />
          Clear all
        </button>
      </div>
      <div className="space-y-0.5">
        {recentSearches.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onRecentSearchClick?.(q)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs text-muted-foreground hover:text-foreground hover:bg-muted/40 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <Clock size={12} className="shrink-0 text-muted-foreground/60" />
            <span className="truncate">{q}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchEmptyState;
