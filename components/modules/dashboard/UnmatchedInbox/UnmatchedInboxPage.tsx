"use client";

import React, { useState, useCallback, useEffect } from "react";
import { listUnmatchedActivities, type UnmatchedActivityUI } from "@/lib/activity/api";
import { ActivityItem } from "@/components/shared/CommonPageDetailsComponent/TabsComponent/ActivityItem";

const PAGE_SIZE = 50;

export const UnmatchedInboxPage = () => {
  // Snapshot tracks a completed fetch for a given tick, mirroring the useAsyncData
  // pattern: state is only updated inside promise callbacks, never synchronously
  // in the effect body, which avoids cascading renders flagged by react-hooks/set-state-in-effect.
  const [snapshot, setSnapshot] = useState<{
    tick: number;
    items: UnmatchedActivityUI[];
    nextCursor: string | null;
    total: number;
    error: string | null;
  } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  // Incrementing this triggers a refetch (retry, workspace-switch, data-refresh).
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listUnmatchedActivities({ limit: PAGE_SIZE })
      .then((res) => {
        if (cancelled) return;
        setSnapshot({ tick, items: res.items, nextCursor: res.nextCursor, total: res.total, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setSnapshot({
          tick,
          items: [],
          nextCursor: null,
          total: 0,
          error: err instanceof Error ? err.message : "Failed to load unmatched emails.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  const isCurrent = snapshot !== null && snapshot.tick === tick;
  const loading = !isCurrent;
  const items = isCurrent ? snapshot.items : [];
  const total = isCurrent ? snapshot.total : 0;
  const nextCursor = isCurrent ? snapshot.nextCursor : null;
  const error = isCurrent ? snapshot.error : null;

  useEffect(() => {
    const onRefresh = () => setTick((t) => t + 1);
    window.addEventListener("workspace-switched", onRefresh);
    window.addEventListener("data-refresh", onRefresh);
    return () => {
      window.removeEventListener("workspace-switched", onRefresh);
      window.removeEventListener("data-refresh", onRefresh);
    };
  }, []);

  const handleLoadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await listUnmatchedActivities({ cursor: nextCursor, limit: PAGE_SIZE });
      setSnapshot((prev) =>
        prev
          ? {
              ...prev,
              items: [...prev.items, ...res.items],
              nextCursor: res.nextCursor,
              total: res.total,
            }
          : prev
      );
    } catch {
      // Surface nothing; the user can retry by clicking "Load more" again.
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore]);

  const handleDeleted = useCallback((id: string) => {
    setSnapshot((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.filter((a) => a.id !== id),
            total: Math.max(0, prev.total - 1),
          }
        : prev
    );
  }, []);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-foreground dark:text-white tracking-tight">
            Unmatched Emails
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Inbound emails that could not be linked to a lead, account, or deal.
          </p>
        </div>
        {!loading && !error && total > 0 && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {total} {total === 1 ? "item" : "items"}
          </span>
        )}
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
            Loading unmatched emails…
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium text-red-500 dark:text-red-400">{error}</p>
            <button
              type="button"
              onClick={() => setTick((t) => t + 1)}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-border dark:border-white/10 text-foreground dark:text-white hover:bg-muted dark:hover:bg-white/5 transition-all"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium">No unmatched emails</p>
            <p className="text-xs text-muted-foreground mt-1">
              All inbound emails have been linked to records.
            </p>
          </div>
        ) : (
          <>
            <div
              className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl p-6 shadow-sm"
              role="list"
              aria-label="Unmatched email triage queue"
            >
              <div className="flex flex-col gap-8">
                {items.map((item, index) => (
                  <div key={item.id} role="listitem">
                    {/* From address badge — shown above the ActivityItem when available */}
                    {item.from && (
                      <div className="mb-2 ml-[52px]">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                          <span className="uppercase tracking-widest text-[9px] font-bold">From</span>
                          <span className="text-foreground dark:text-white/80">{item.from}</span>
                        </span>
                      </div>
                    )}
                    <ActivityItem
                      item={item}
                      isLast={index === items.length - 1}
                      tabIndex={index === 0 ? 0 : -1}
                      onDeleted={handleDeleted}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination footer */}
            <div className="flex flex-col items-center gap-2 py-6">
              <p className="text-xs text-muted-foreground">
                Showing {items.length} of {total}
              </p>
              {nextCursor && (
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-border dark:border-white/10 text-foreground dark:text-white hover:bg-muted dark:hover:bg-white/5 transition-all disabled:opacity-50"
                >
                  {loadingMore ? "Loading…" : "Load more"}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UnmatchedInboxPage;
