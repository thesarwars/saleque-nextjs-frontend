"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  UserRound,
  Briefcase,
  ClipboardList,
  Building2,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { searchWorkspace } from "@/lib/search/api";
import type { SearchResultItem as SearchResultItemType, SearchResultKind, SearchResults } from "@/lib/search/types";
import { searchResultHref } from "@/lib/search/routes";
import { addRecentSearch } from "@/lib/search/recentSearches";
import SearchResultItem from "./SearchResultItem";
import SearchEmptyState from "./SearchEmptyState";

// ─── Section labels ───────────────────────────────────────────────────────────

const SECTION_LABELS: Record<SearchResultKind, string> = {
  lead:     "Leads",
  deal:     "Deals",
  task:     "Tasks",
  account:  "Accounts",
  activity: "Activities",
};

const SECTION_ORDER: SearchResultKind[] = ["lead", "account", "deal", "task", "activity"];

// Maps a SearchResultKind to its corresponding key in SearchResults.
const KIND_TO_BUCKET: Record<SearchResultKind, keyof SearchResults> = {
  lead:     "leads",
  account:  "accounts",
  deal:     "deals",
  task:     "tasks",
  activity: "activities",
};

// ─── Quick-navigate shortcuts (unchanged) ────────────────────────────────────

const QUICK_NAV = [
  { label: "Leads",    icon: UserRound,    href: "/leads/list"   },
  { label: "Deals",    icon: Briefcase,    href: "/deals/grid"   },
  { label: "Tasks",    icon: ClipboardList, href: "/tasks/grid"   },
  { label: "Accounts", icon: Building2,    href: "/accounts/list" },
];

// ─── Debounce hook ────────────────────────────────────────────────────────────

function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

// ─── Component ────────────────────────────────────────────────────────────────

interface SearchModalContentProps {
  onClose: () => void;
}

export const SearchModalContent = ({ onClose }: SearchModalContentProps) => {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery]         = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [results, setResults]     = useState<SearchResults | null>(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const debouncedQuery = useDebounce(query, 250);

  // Auto-focus input when modal opens.
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, []);

  // Fetch results whenever the debounced query changes.
  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!trimmed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    searchWorkspace(trimmed)
      .then((data) => {
        if (!cancelled) {
          setResults(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : "Search failed. Please try again.";
          setError(message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  // Reset active index when query changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setActiveIndex(-1), [query]);

  // Build grouped results: only non-empty buckets, in SECTION_ORDER.
  const groupedResults = useMemo(() => {
    if (!results) return [];
    return SECTION_ORDER.map((kind) => ({
      kind,
      items: (results[KIND_TO_BUCKET[kind]] ?? []) as SearchResultItemType[],
    })).filter((g) => g.items.length > 0);
  }, [results]);

  // Flat list for keyboard navigation.
  const flatResults = useMemo<SearchResultItemType[]>(
    () => groupedResults.flatMap((g) => g.items),
    [groupedResults]
  );

  const totalResults = flatResults.length;

  // Navigate to a result: record in recent searches, push route.
  const navigate = useCallback(
    (href: string) => {
      const trimmed = query.trim();
      if (trimmed) addRecentSearch(trimmed);
      onClose();
      router.push(href);
    },
    [onClose, router, query]
  );

  // Open result in a new tab (Cmd/Ctrl+Enter).
  const openInNewTab = useCallback(
    (href: string) => {
      const trimmed = query.trim();
      if (trimmed) addRecentSearch(trimmed);
      onClose();
      window.open(href, "_blank", "noopener,noreferrer");
    },
    [onClose, query]
  );

  // Keyboard navigation: Esc / Up / Down / Enter / Cmd+Enter.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, flatResults.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, -1));
        return;
      }
      if (e.key === "Enter" && activeIndex >= 0) {
        e.preventDefault();
        const result = flatResults[activeIndex];
        if (!result) return;
        const href = searchResultHref(result.recordKind, result.recordId);
        if (e.metaKey || e.ctrlKey) {
          openInNewTab(href);
        } else {
          navigate(href);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flatResults, activeIndex, navigate, openInNewTab, onClose]);

  // Global index offset per group (for active-highlight tracking).
  const getGlobalIndex = (groupIdx: number, itemIdx: number): number => {
    let offset = 0;
    for (let i = 0; i < groupIdx; i++) {
      offset += groupedResults[i].items.length;
    }
    return offset + itemIdx;
  };

  const hasQuery   = query.trim().length > 0;
  const hasResults = totalResults > 0;

  return (
    <div className="flex flex-col" style={{ maxHeight: "70vh" }}>
      {/* ── Search Input ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/60 dark:border-white/10">
        {loading ? (
          <Loader2
            size={16}
            className="text-muted-foreground shrink-0 animate-spin"
          />
        ) : (
          <Search size={16} className="text-muted-foreground shrink-0" />
        )}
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

      {/* ── Scrollable Results Area ───────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">

        {/* No query: show recent searches + quick nav */}
        {!hasQuery && (
          <>
            <SearchEmptyState
              onRecentSearchClick={(q) => {
                setQuery(q);
                setTimeout(() => inputRef.current?.focus(), 0);
              }}
            />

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

        {/* Has query: loading */}
        {hasQuery && loading && (
          <div className="flex items-center justify-center py-12 gap-2 text-muted-foreground">
            <Loader2 size={16} className="animate-spin" />
            <span className="text-xs">Searching…</span>
          </div>
        )}

        {/* Has query: error */}
        {hasQuery && !loading && error && (
          <div className="flex flex-col items-center justify-center py-10 px-6 gap-2 text-center">
            <AlertCircle size={20} className="text-destructive" />
            <p className="text-sm font-semibold text-foreground">Search failed</p>
            <p className="text-xs text-muted-foreground">{error}</p>
          </div>
        )}

        {/* Has query: grouped results */}
        {hasQuery && !loading && !error && hasResults && (
          <>
            {groupedResults.map((group, groupIdx) => (
              <div key={group.kind}>
                <div
                  className={cn(
                    "px-4 pb-1",
                    groupIdx === 0 ? "pt-4" : "pt-3 border-t border-border/40"
                  )}
                >
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    {SECTION_LABELS[group.kind]}
                  </p>
                </div>
                {group.items.map((result, itemIdx) => {
                  const globalIdx = getGlobalIndex(groupIdx, itemIdx);
                  const href = searchResultHref(result.recordKind, result.recordId);
                  return (
                    <SearchResultItem
                      key={result.id}
                      result={result}
                      variant="modal"
                      isActive={activeIndex === globalIdx}
                      onClick={() => navigate(href)}
                    />
                  );
                })}
              </div>
            ))}
          </>
        )}

        {/* Has query: no results (not loading, no error) */}
        {hasQuery && !loading && !error && !hasResults && results !== null && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-semibold text-foreground">No results found</p>
            <p className="text-xs text-muted-foreground mt-1">
              Nothing matched{" "}
              <span className="font-semibold">&quot;{query}&quot;</span>
            </p>
          </div>
        )}
      </div>

      {/* ── Footer — view all results ─────────────────────────────────────── */}
      {hasQuery && hasResults && (
        <div className="shrink-0 border-t border-border/60 dark:border-white/10">
          <Link
            href={`/search?q=${encodeURIComponent(query)}`}
            onClick={() => {
              const trimmed = query.trim();
              if (trimmed) addRecentSearch(trimmed);
              onClose();
            }}
            className="flex items-center justify-between px-4 py-3 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors"
          >
            <span>
              View all{" "}
              <span className="font-bold">{totalResults}</span> results for
              &quot;{query}&quot;
            </span>
            <ArrowRight size={13} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default SearchModalContent;
