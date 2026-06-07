"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ALL_SEARCH_RESULTS,
  SearchResult,
  SearchResultType,
  SEARCH_RESULT_TYPES,
} from "./searchMockData";
import SearchResultItem from "./SearchResultItem";
import SearchEmptyState from "./SearchEmptyState";
import { useRouter } from "next/navigation";

type FilterType = "all" | SearchResultType;

const FILTER_TABS: { id: FilterType; label: string }[] = [
  { id: "all",     label: "All"      },
  { id: "lead",    label: "Leads"    },
  { id: "deal",    label: "Deals"    },
  { id: "task",    label: "Tasks"    },
  { id: "account", label: "Accounts" },
];

const TYPE_LABELS: Record<SearchResultType, string> = {
  lead:    "Leads",
  deal:    "Deals",
  task:    "Tasks",
  account: "Accounts",
};

export const SearchPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  // Sync URL param → input on mount
  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setQuery(q);
    inputRef.current?.focus();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredResults = useMemo<SearchResult[]>(() => {
    return ALL_SEARCH_RESULTS.filter((r) => {
      if (activeFilter !== "all" && r.type !== activeFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        r.badge.toLowerCase().includes(q)
      );
    });
  }, [query, activeFilter]);

  const counts = useMemo<Record<FilterType, number>>(() => {
    const base = ALL_SEARCH_RESULTS.filter((r) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        r.badge.toLowerCase().includes(q)
      );
    });
    return {
      all: base.length,
      ...Object.fromEntries(
        SEARCH_RESULT_TYPES.map((t) => [t, base.filter((r) => r.type === t).length])
      ),
    } as Record<FilterType, number>;
  }, [query]);

  const groupedResults = useMemo(() => {
    if (activeFilter !== "all") return null;
    if (!query.trim() || filteredResults.length === 0) return null;
    return SEARCH_RESULT_TYPES.map((type) => ({
      type,
      items: filteredResults.filter((r) => r.type === type),
    })).filter((g) => g.items.length > 0);
  }, [activeFilter, query, filteredResults]);

  const handleResultClick = (href: string) => router.push(href);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm transition-all">

      {/* Page Header */}
      <div className="shrink-0 border-b border-border/60 dark:border-border/40 px-6 pt-6 pb-4">
        <h1 className="text-base font-bold text-foreground mb-1">Search</h1>
        <p className="text-[11px] text-muted-foreground mb-4">
          Search across leads, deals, tasks, and accounts.
        </p>

        {/* Search Input */}
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads, deals, tasks, accounts..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-muted/30 dark:bg-white/5 border border-border/60 dark:border-border/40 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="shrink-0 flex items-center gap-0.5 px-5 py-3 border-b border-border/60 dark:border-border/40 overflow-x-auto scrollbar-none">
        {FILTER_TABS.map((tab) => {
          const count = counts[tab.id] ?? 0;
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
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

      {/* Results */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">

        {/* No query — prompt */}
        {!query.trim() && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-2xl bg-muted/50 dark:bg-white/5 flex items-center justify-center mb-4">
              <Search size={20} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-semibold text-foreground">Start typing to search</p>
            <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
              Search across all your leads, deals, tasks, and accounts in one place.
            </p>
          </div>
        )}

        {/* Filtered by type — flat list */}
        {query.trim() && activeFilter !== "all" && (
          <>
            {filteredResults.length > 0 ? (
              filteredResults.map((result) => (
                <SearchResultItem
                  key={result.id}
                  result={result}
                  variant="page"
                  onClick={() => handleResultClick(result.href)}
                />
              ))
            ) : (
              <SearchEmptyState query={query} />
            )}
          </>
        )}

        {/* All — grouped by type */}
        {query.trim() && activeFilter === "all" && (
          <>
            {!groupedResults || filteredResults.length === 0 ? (
              <SearchEmptyState query={query} />
            ) : (
              groupedResults.map((group, idx) => (
                <div key={group.type}>
                  {/* Section header */}
                  <div className={cn("px-5 py-2.5 bg-muted/20 dark:bg-white/[0.02]", idx > 0 && "border-t border-border/40")}>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      {TYPE_LABELS[group.type]}
                      <span className="ml-2 text-[10px] font-semibold text-muted-foreground/60">
                        ({group.items.length})
                      </span>
                    </span>
                  </div>
                  {group.items.map((result) => (
                    <SearchResultItem
                      key={result.id}
                      result={result}
                      variant="page"
                      onClick={() => handleResultClick(result.href)}
                    />
                  ))}
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchPageView;
