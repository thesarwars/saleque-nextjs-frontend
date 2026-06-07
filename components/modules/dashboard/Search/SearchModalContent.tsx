"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, UserRound, Briefcase, ClipboardList, Building2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  ALL_SEARCH_RESULTS,
  RECENT_SEARCH_RESULTS,
  SearchResult,
  SearchResultType,
  SEARCH_RESULT_TYPES,
} from "./searchMockData";
import SearchResultItem from "./SearchResultItem";

const SECTION_LABELS: Record<SearchResultType, string> = {
  lead:    "Leads",
  deal:    "Deals",
  task:    "Tasks",
  account: "Accounts",
};

const QUICK_NAV = [
  { label: "Leads",    icon: UserRound,    href: "/leads/list"   },
  { label: "Deals",    icon: Briefcase,    href: "/deals/grid"   },
  { label: "Tasks",    icon: ClipboardList, href: "/tasks/grid"   },
  { label: "Accounts", icon: Building2,    href: "/accounts/list" },
];

const MAX_PER_SECTION = 4;

interface SearchModalContentProps {
  onClose: () => void;
}

export const SearchModalContent = ({ onClose }: SearchModalContentProps) => {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  // Auto-focus input when modal opens
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, []);

  // Build flat list of matching results (grouped order: lead → deal → task → account)
  const groupedResults = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.toLowerCase();

    return SEARCH_RESULT_TYPES.map((type) => ({
      type,
      items: ALL_SEARCH_RESULTS.filter(
        (r) =>
          r.type === type &&
          (r.title.toLowerCase().includes(q) ||
            r.subtitle.toLowerCase().includes(q) ||
            r.badge.toLowerCase().includes(q))
      ).slice(0, MAX_PER_SECTION),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  // Flat list for keyboard navigation
  const flatResults = useMemo<SearchResult[]>(
    () => groupedResults?.flatMap((g) => g.items) ?? [],
    [groupedResults]
  );

  const totalResults = useMemo(
    () =>
      !query.trim()
        ? 0
        : ALL_SEARCH_RESULTS.filter((r) => {
            const q = query.toLowerCase();
            return (
              r.title.toLowerCase().includes(q) ||
              r.subtitle.toLowerCase().includes(q) ||
              r.badge.toLowerCase().includes(q)
            );
          }).length,
    [query]
  );

  const navigate = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [onClose, router]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, flatResults.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, -1));
      } else if (e.key === "Enter" && activeIndex >= 0) {
        e.preventDefault();
        const result = flatResults[activeIndex];
        if (result) navigate(result.href);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flatResults, activeIndex, navigate]);

  // Reset active index on query change
  useEffect(() => setActiveIndex(-1), [query]);

  // Compute global index offset per group for keyboard tracking
  const getGlobalIndex = (groupIdx: number, itemIdx: number) => {
    let offset = 0;
    for (let i = 0; i < groupIdx; i++) {
      offset += groupedResults![i].items.length;
    }
    return offset + itemIdx;
  };

  return (
    <div className="flex flex-col" style={{ maxHeight: "70vh" }}>
      {/* Search Input */}
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/60 dark:border-white/10">
        <Search size={16} className="text-muted-foreground shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search leads, deals, tasks, accounts..."
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="text-[10px] text-muted-foreground bg-muted/50 dark:bg-white/5 border border-border/60 px-1.5 py-0.5 rounded font-mono hover:text-foreground transition-colors cursor-pointer"
          >
            Clear
          </button>
        )}
        <button
          onClick={onClose}
          className="shrink-0 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Scrollable Results Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {/* Empty query: show recents + quick nav */}
        {!query.trim() && (
          <>
            <div className="px-4 pt-4 pb-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Recently Viewed
              </p>
            </div>
            {RECENT_SEARCH_RESULTS.map((result) => (
              <SearchResultItem
                key={result.id}
                result={result}
                variant="modal"
                onClick={() => navigate(result.href)}
              />
            ))}

            <div className="px-4 pt-4 pb-1 mt-1 border-t border-border/40">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Quick Navigate
              </p>
            </div>
            <div className="flex flex-wrap gap-2 px-4 py-3">
              {QUICK_NAV.map(({ label, icon: Icon, href }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={onClose}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground bg-muted/40 dark:bg-white/5 border border-border/60 dark:border-white/10 rounded-lg hover:text-foreground hover:bg-muted/70 dark:hover:bg-white/10 transition-colors"
                >
                  <Icon size={12} />
                  {label}
                </Link>
              ))}
            </div>
          </>
        )}

        {/* Has query: show grouped results */}
        {query.trim() && groupedResults && groupedResults.length > 0 && (
          <>
            {groupedResults.map((group, groupIdx) => (
              <div key={group.type}>
                <div className={cn("px-4 pb-1", groupIdx === 0 ? "pt-4" : "pt-3 border-t border-border/40")}>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    {SECTION_LABELS[group.type]}
                  </p>
                </div>
                {group.items.map((result, itemIdx) => {
                  const globalIdx = getGlobalIndex(groupIdx, itemIdx);
                  return (
                    <SearchResultItem
                      key={result.id}
                      result={result}
                      variant="modal"
                      isActive={activeIndex === globalIdx}
                      onClick={() => navigate(result.href)}
                    />
                  );
                })}
              </div>
            ))}
          </>
        )}

        {/* Has query: no results */}
        {query.trim() && (!groupedResults || groupedResults.length === 0) && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-semibold text-foreground">No results found</p>
            <p className="text-xs text-muted-foreground mt-1">
              Nothing matched <span className="font-semibold">&quot;{query}&quot;</span>
            </p>
          </div>
        )}
      </div>

      {/* Footer — view all results */}
      {query.trim() && totalResults > 0 && (
        <div className="shrink-0 border-t border-border/60 dark:border-white/10">
          <Link
            href={`/search?q=${encodeURIComponent(query)}`}
            onClick={onClose}
            className="flex items-center justify-between px-4 py-3 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors"
          >
            <span>
              View all <span className="font-bold">{totalResults}</span> results for &quot;{query}&quot;
            </span>
            <ArrowRight size={13} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default SearchModalContent;
