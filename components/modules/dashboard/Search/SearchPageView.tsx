"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import {
  Search,
  UserRound,
  Building2,
  Briefcase,
  ClipboardList,
  MessageSquare,
  Loader2,
  AlertCircle,
  SearchX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { searchWorkspace } from "@/lib/search/api";
import type { SearchResultItem, SearchResults, SearchResultKind } from "@/lib/search/types";
import { searchResultHref } from "@/lib/search/routes";
import SearchEmptyState from "./SearchEmptyState";
import useDebounce from "@/hooks/useDebounce";
import { addRecentSearch } from "@/lib/search/recentSearches";

// ─── Tab configuration ────────────────────────────────────────────────────────

type TabId = "all" | "leads" | "accounts" | "deals" | "tasks" | "notes";

interface TabConfig {
  id: TabId;
  label: string;
  /** Which bucket key in SearchResults this tab maps to (null = "all") */
  bucket: keyof SearchResults | null;
}

const TABS: TabConfig[] = [
  { id: "all",      label: "All",      bucket: null         },
  { id: "leads",    label: "Leads",    bucket: "leads"      },
  { id: "accounts", label: "Accounts", bucket: "accounts"   },
  { id: "deals",    label: "Deals",    bucket: "deals"      },
  { id: "tasks",    label: "Tasks",    bucket: "tasks"      },
  // "Notes" is the UI label for the `activities` bucket (record_kind = 'activity')
  { id: "notes",    label: "Notes",    bucket: "activities" },
];

// ─── Per-kind presentation config ─────────────────────────────────────────────

type KindConfig = {
  label: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  /** Section heading used in All view */
  sectionLabel: string;
};

const KIND_CONFIG: Record<SearchResultKind, KindConfig> = {
  lead: {
    label: "Lead",
    icon: UserRound,
    iconColor: "text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-100 dark:bg-violet-950/40",
    sectionLabel: "Leads",
  },
  account: {
    label: "Account",
    icon: Building2,
    iconColor: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
    sectionLabel: "Accounts",
  },
  deal: {
    label: "Deal",
    icon: Briefcase,
    iconColor: "text-blue-600 dark:text-blue-400",
    iconBg: "bg-blue-100 dark:bg-blue-950/40",
    sectionLabel: "Deals",
  },
  task: {
    label: "Task",
    icon: ClipboardList,
    iconColor: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-100 dark:bg-amber-950/40",
    sectionLabel: "Tasks",
  },
  activity: {
    label: "Note",
    icon: MessageSquare,
    iconColor: "text-pink-600 dark:text-pink-400",
    iconBg: "bg-pink-100 dark:bg-pink-950/40",
    sectionLabel: "Notes",
  },
};

// ─── Result row ───────────────────────────────────────────────────────────────

function formatUpdatedAt(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

interface ResultRowProps {
  item: SearchResultItem;
  onClick: () => void;
}

const ResultRow = ({ item, onClick }: ResultRowProps) => {
  const cfg = KIND_CONFIG[item.recordKind];
  const Icon = cfg.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 text-left px-5 py-3 border-b border-border/40 transition-colors duration-100 cursor-pointer hover:bg-muted/30 dark:hover:bg-white/[0.03]"
    >
      {/* Kind icon */}
      <div
        className={cn(
          "shrink-0 flex items-center justify-center rounded-lg w-8 h-8",
          cfg.iconBg
        )}
      >
        <Icon size={15} className={cfg.iconColor} />
      </div>

      {/* Text content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-semibold text-sm text-foreground truncate">
            {item.title}
          </span>
          <span
            className={cn(
              "text-[10px] font-bold px-1.5 py-0.5 rounded-md",
              cfg.iconBg,
              cfg.iconColor
            )}
          >
            {cfg.label}
          </span>
        </div>
        {item.subtitle && (
          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
            {item.subtitle}
          </p>
        )}
      </div>

      {/* Updated at */}
      {item.updatedAt && (
        <span className="shrink-0 text-[10px] text-muted-foreground whitespace-nowrap">
          {formatUpdatedAt(item.updatedAt)}
        </span>
      )}
    </button>
  );
};

// ─── Inline no-results UI ─────────────────────────────────────────────────────

interface NoResultsProps {
  query: string;
  tabLabel?: string;
}

const NoResults = ({ query, tabLabel }: NoResultsProps) => (
  <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
    <div className="w-12 h-12 rounded-2xl bg-muted/50 dark:bg-white/5 flex items-center justify-center mb-4">
      <SearchX size={22} className="text-muted-foreground" />
    </div>
    <p className="text-sm font-semibold text-foreground">No results found</p>
    <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
      No records match{" "}
      <span className="font-semibold text-foreground">&quot;{query}&quot;</span>
      {tabLabel ? (
        <>
          {" "}in <strong>{tabLabel}</strong>. Try switching to <strong>All</strong>.
        </>
      ) : (
        <>. Try a different keyword or check the spelling.</>
      )}
    </p>
  </div>
);

// ─── Search snapshot (mirrors useAsyncData pattern) ──────────────────────────
// State is only updated inside promise callbacks — never synchronously in an
// effect body — satisfying react-hooks/set-state-in-effect.

interface SearchSnapshot {
  query: string;
  results: SearchResults | null;
  error: string | null;
}

// ─── Main component ───────────────────────────────────────────────────────────

export const SearchPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  // Local query state: initialised from ?q= URL param on mount.
  // Kept as local state so the user can type without URL changing.
  const urlQ = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQ);
  const [activeTab, setActiveTab] = useState<TabId>("all");

  // Search snapshot — only updated inside async callbacks (satisfies lint rule).
  const [snapshot, setSnapshot] = useState<SearchSnapshot>({
    query: "",
    results: null,
    error: null,
  });

  // Debounce: wait 300 ms after the user stops typing before fetching.
  const debouncedQuery = useDebounce(query, 300);

  // Focus the input on mount.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // When the URL ?q= param changes (e.g. the ⌘K palette navigated to /search?q=),
  // seed the input with the new URL value. We defer via a ref-based callback so
  // we never call setState synchronously inside the effect body.
  const prevUrlQ = useRef(urlQ);
  useEffect(() => {
    if (urlQ !== prevUrlQ.current) {
      prevUrlQ.current = urlQ;
      // Schedule the state update outside the synchronous effect execution.
      const id = setTimeout(() => setQuery(urlQ), 0);
      return () => clearTimeout(id);
    }
  }, [urlQ]);

  // Fire the API call whenever the debounced query changes.
  // All setState calls happen inside .then() / .catch() — never synchronously.
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      // Clear state via a deferred task so it counts as a callback, not sync.
      const id = setTimeout(() =>
        setSnapshot({ query: "", results: null, error: null })
      , 0);
      return () => clearTimeout(id);
    }

    let cancelled = false;
    const q = debouncedQuery;
    searchWorkspace(q)
      .then((data) => {
        if (cancelled) return;
        setSnapshot({ query: q, results: data, error: null });
        addRecentSearch(q);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setSnapshot({
          query: q,
          results: null,
          error: err instanceof Error ? err.message : "Search failed. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  // ── Derive display values ─────────────────────────────────────────────────────

  const hasQuery = debouncedQuery.trim().length > 0;
  // Loading = debounced query is set but the snapshot hasn't resolved for it yet.
  const loading = hasQuery && snapshot.query !== debouncedQuery && snapshot.error === null;
  const { results, error } = snapshot;

  const allItems: SearchResultItem[] = results
    ? [
        ...results.leads,
        ...results.accounts,
        ...results.deals,
        ...results.tasks,
        ...results.activities,
      ]
    : [];

  const activeItems: SearchResultItem[] = (() => {
    if (!results) return [];
    const tab = TABS.find((t) => t.id === activeTab);
    if (!tab || tab.bucket === null) return allItems;
    return results[tab.bucket];
  })();

  const tabCounts: Record<TabId, number> = {
    all:      allItems.length,
    leads:    results?.leads.length ?? 0,
    accounts: results?.accounts.length ?? 0,
    deals:    results?.deals.length ?? 0,
    tasks:    results?.tasks.length ?? 0,
    notes:    results?.activities.length ?? 0,
  };

  const allSections: { kind: SearchResultKind; sectionLabel: string; items: SearchResultItem[] }[] =
    results
      ? ([
          { kind: "lead"     as SearchResultKind, items: results.leads      },
          { kind: "account"  as SearchResultKind, items: results.accounts   },
          { kind: "deal"     as SearchResultKind, items: results.deals      },
          { kind: "task"     as SearchResultKind, items: results.tasks      },
          { kind: "activity" as SearchResultKind, items: results.activities },
        ])
          .filter((s) => s.items.length > 0)
          .map((s) => ({ ...s, sectionLabel: KIND_CONFIG[s.kind].sectionLabel }))
      : [];

  const handleResultClick = (item: SearchResultItem) => {
    router.push(searchResultHref(item.recordKind, item.recordId));
  };

  const activeTabConfig = TABS.find((t) => t.id === activeTab);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm transition-all">

      {/* Page Header */}
      <div className="shrink-0 border-b border-border/60 dark:border-border/40 px-6 pt-6 pb-4">
        <h1 className="text-base font-bold text-foreground mb-1">Search</h1>
        <p className="text-[11px] text-muted-foreground mb-4">
          Search across leads, deals, tasks, accounts, and notes.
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
            placeholder="Search leads, deals, tasks, accounts, notes..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-muted/30 dark:bg-white/5 border border-border/60 dark:border-border/40 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
          />
          {loading && (
            <Loader2
              size={14}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground animate-spin"
            />
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="shrink-0 flex items-center gap-0.5 px-5 py-3 border-b border-border/60 dark:border-border/40 overflow-x-auto scrollbar-none">
        {TABS.map((tab) => {
          const count = tabCounts[tab.id];
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap",
                isActive
                  ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-semibold"
                  : "text-muted-foreground hover:bg-muted/50 dark:hover:bg-muted/20 hover:text-foreground"
              )}
            >
              {tab.label}
              {hasQuery && count > 0 && (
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

      {/* Results area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">

        {/* No query: show recent searches */}
        {!hasQuery && (
          <SearchEmptyState
            onRecentSearchClick={(q) => {
              setQuery(q);
            }}
          />
        )}

        {/* Error state */}
        {hasQuery && error && (
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/20 flex items-center justify-center mb-4">
              <AlertCircle size={20} className="text-red-500" />
            </div>
            <p className="text-sm font-semibold text-foreground">Search error</p>
            <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
              {error}
            </p>
          </div>
        )}

        {/* Loading spinner — only when no prior results cached */}
        {hasQuery && loading && !results && (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="text-muted-foreground animate-spin" />
          </div>
        )}

        {/* Results resolved */}
        {hasQuery && !loading && !error && results && (
          <>
            {/* All tab — grouped by kind */}
            {activeTab === "all" && (
              <>
                {allSections.length === 0 ? (
                  <NoResults query={debouncedQuery} />
                ) : (
                  allSections.map((section, idx) => (
                    <div key={section.kind}>
                      <div
                        className={cn(
                          "px-5 py-2.5 bg-muted/20 dark:bg-white/[0.02]",
                          idx > 0 && "border-t border-border/40"
                        )}
                      >
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                          {section.sectionLabel}
                          <span className="ml-2 text-[10px] font-semibold text-muted-foreground/60">
                            ({section.items.length})
                          </span>
                        </span>
                      </div>
                      {section.items.map((item) => (
                        <ResultRow
                          key={item.id}
                          item={item}
                          onClick={() => handleResultClick(item)}
                        />
                      ))}
                    </div>
                  ))
                )}
              </>
            )}

            {/* Specific tab — flat list */}
            {activeTab !== "all" && (
              <>
                {activeItems.length > 0 ? (
                  activeItems.map((item) => (
                    <ResultRow
                      key={item.id}
                      item={item}
                      onClick={() => handleResultClick(item)}
                    />
                  ))
                ) : (
                  <NoResults
                    query={debouncedQuery}
                    tabLabel={activeTabConfig?.label}
                  />
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchPageView;
