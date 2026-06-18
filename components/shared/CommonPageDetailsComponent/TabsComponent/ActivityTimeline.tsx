"use client";

import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
} from "react";
import Plus from "@/public/assets/saleque-icons/Plus";
import type { Activity } from "../types";
import ActivityItem from "./ActivityItem";
import AddActivityModal from "../AddActivityModal";
import { listActivities } from "@/lib/activity/api";
import { listMembers } from "@/lib/workspace/api";
import { getActiveWorkspaceId, getUserProfile } from "@/lib/auth/userProfile";

interface ActivityTimelineProps {
  timeline?: Activity[];
  /** Record this timeline belongs to; enables saving from the Add Activity modal. */
  parentKind?: "lead" | "account" | "deal" | "task";
  parentId?: string;
  /** Called after an activity is saved so the parent can refetch. */
  onActivityAdded?: () => void;
}

// ---------------------------------------------------------------------------
// T8: Day-grouping helpers
// ---------------------------------------------------------------------------

/** Returns "YYYY-MM-DD" in UTC calendar space. */
function utcDateKey(isoString: string): string {
  const d = new Date(isoString);
  // toISOString always returns UTC: "2026-06-15T..."
  return d.toISOString().slice(0, 10);
}

/** Format a UTC date key ("YYYY-MM-DD") as a human-readable label. */
function formatGroupLabel(dateKey: string): string {
  const todayKey = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  if (dateKey === todayKey) return "Today";
  if (dateKey === yesterday) return "Yesterday";
  // e.g. "Jun 15, 2026"
  const [year, month, day] = dateKey.split("-").map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

interface DayGroup {
  key: string; // "YYYY-MM-DD" or "__undated__"
  label: string;
  items: Activity[];
}

function groupByUtcDay(items: Activity[]): DayGroup[] {
  // TODO: workspace-timezone grouping follow-up
  const buckets = new Map<string, Activity[]>();
  const undated: Activity[] = [];

  for (const item of items) {
    if (item.occurredAt) {
      const key = utcDateKey(item.occurredAt);
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.push(item);
      } else {
        buckets.set(key, [item]);
      }
    } else {
      undated.push(item);
    }
  }

  // Sort dated groups newest-first
  const sorted = Array.from(buckets.entries()).sort(([a], [b]) =>
    b.localeCompare(a)
  );

  const groups: DayGroup[] = sorted.map(([key, groupItems]) => ({
    key,
    label: formatGroupLabel(key),
    items: groupItems,
  }));

  // Items without occurredAt go in an "Earlier" bucket at the end
  if (undated.length > 0) {
    groups.push({ key: "__undated__", label: "Earlier", items: undated });
  }

  return groups;
}

// ---------------------------------------------------------------------------
// T11: Pagination — ActivityTimeline manages all fetching internally when
// parentKind + parentId are provided, falling back to the `timeline` prop
// only in legacy (no-context) usage so existing Lead/Account/Deal pages
// continue working.
// ---------------------------------------------------------------------------

const PAGE_SIZE = 20;

const ActivityTimelineInner = ({
  timeline = [],
  parentKind,
  parentId,
  onActivityAdded,
}: ActivityTimelineProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Workspace members → map of email local-part → { name, email }, so @mentions
  // in activity bodies render as names (email on hover) rather than the stored
  // @local-part text.
  const [mentionNames, setMentionNames] = useState<
    Record<string, { name: string; email: string }>
  >({});
  useEffect(() => {
    const workspaceId = getActiveWorkspaceId();
    if (!workspaceId) return;
    let cancelled = false;
    listMembers(workspaceId)
      .then((res) => {
        if (cancelled) return;
        const map: Record<string, { name: string; email: string }> = {};
        for (const m of res.members) {
          const localPart = m.email.split("@")[0];
          if (localPart && m.full_name) {
            map[localPart] = { name: m.full_name, email: m.email };
          }
        }
        setMentionNames(map);
      })
      .catch(() => {
        // Non-fatal — mentions just fall back to the @local-part text.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Current user id — used to show Edit/Delete only on the user's own activities.
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  useEffect(() => {
    // Read after mount (localStorage is client-only) so SSR markup matches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentUserId(getUserProfile()?.id);
  }, []);

  // When we have a parent context, we own pagination fully.
  const hasPaginationContext = Boolean(parentKind && parentId);

  const [internalItems, setInternalItems] = useState<Activity[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  // initialLoading starts true when we have a parent context so the first
  // render shows a spinner rather than the empty state.
  const [initialLoading, setInitialLoading] = useState(hasPaginationContext);

  // Fetch page 1 (and replace all) when parentId changes or onActivityAdded fires.
  // We key on a version number incremented by the parent's onActivityAdded callback
  // which re-triggers the useEffect via the onActivityAdded wrapper below.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!hasPaginationContext || !parentKind || !parentId) return;
    let cancelled = false;
    listActivities(parentKind, parentId, { limit: PAGE_SIZE })
      .then((res) => {
        if (cancelled) return;
        setInternalItems(res.items);
        setNextCursor(res.nextCursor);
        setInitialLoading(false);
      })
      .catch(() => {
        if (!cancelled) setInitialLoading(false);
      });
    return () => {
      cancelled = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentKind, parentId, version]);

  const handleActivityAdded = useCallback(() => {
    // Refetch page 1 to pick up the new item, then cascade to parent.
    setVersion((v) => v + 1);
    onActivityAdded?.();
  }, [onActivityAdded]);

  const handleLoadMore = useCallback(async () => {
    if (!parentKind || !parentId || !nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await listActivities(parentKind, parentId, {
        cursor: nextCursor,
        limit: PAGE_SIZE,
      });
      setInternalItems((prev) => [...prev, ...res.items]);
      setNextCursor(res.nextCursor);
    } catch {
      // surface nothing; user can retry
    } finally {
      setLoadingMore(false);
    }
  }, [parentKind, parentId, nextCursor, loadingMore]);

  // Optimistic removal after delete
  const handleDeleted = useCallback((id: string) => {
    setInternalItems((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // Refetch after inline edit
  const handleEdited = useCallback(() => {
    setVersion((v) => v + 1);
  }, []);

  const openModal = useCallback(() => setIsModalOpen(true), []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  // Decide which items to display
  const displayItems: Activity[] = hasPaginationContext ? internalItems : timeline;

  // T8: Group by UTC calendar day
  const groups = useMemo(() => groupByUtcDay(displayItems), [displayItems]);

  // T12: Roving tabindex implementation
  const allItemIds = useMemo(
    () => groups.flatMap((g) => g.items.map((i) => i.id)),
    [groups]
  );
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (allItemIds.length === 0) return;
      const currentIndex = focusedId ? allItemIds.indexOf(focusedId) : -1;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = allItemIds[Math.min(currentIndex + 1, allItemIds.length - 1)];
        setFocusedId(next);
        // Focus the wrapper div that carries the data attr and tabIndex=-1
        const wrapper = listRef.current?.querySelector<HTMLElement>(
          `[data-activity-id="${next}"]`
        );
        // The ActivityItem root div is the first child — focus it directly
        (wrapper?.firstElementChild as HTMLElement | null)?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev = allItemIds[Math.max(currentIndex - 1, 0)];
        setFocusedId(prev);
        const wrapper = listRef.current?.querySelector<HTMLElement>(
          `[data-activity-id="${prev}"]`
        );
        (wrapper?.firstElementChild as HTMLElement | null)?.focus();
      }
    },
    [allItemIds, focusedId]
  );

  const showEmpty = !initialLoading && displayItems.length === 0;

  return (
    <div className="flex flex-col gap-5 h-full">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight">
          Activity Timeline
        </h2>
        <button
          onClick={openModal}
          className="flex items-center gap-2 text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors p-1.5 rounded-lg hover:bg-blue-500/10 active:scale-95"
          aria-label="Add activity"
        >
          <Plus width={15} height={15} color="currentColor" />
          Add Activity
        </button>
      </div>

      {/* Timeline card */}
      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl p-8 relative overflow-hidden shadow-sm flex-1 h-full min-h-[600px]">
        {initialLoading ? (
          <div className="flex items-center justify-center py-10 text-muted-foreground text-sm">
            Loading activity…
          </div>
        ) : showEmpty ? (
          /* T12: Empty state */
          <div
            className="text-center py-10 text-muted-foreground font-medium italic"
            aria-live="polite"
          >
            No activity recorded yet
          </div>
        ) : (
          /* T12: ARIA list with roving tabindex + T8: day groups */
          <div
            ref={listRef}
            role="list"
            aria-label="Activity timeline"
            onKeyDown={handleKeyDown}
            className="flex flex-col gap-8"
          >
            {groups.map((group) => (
              <div key={group.key} className="flex flex-col gap-10">
                {/* T8: Day group header */}
                <div className="sticky top-0 z-10 -mx-2 px-2 py-1 bg-white/90 dark:bg-[#111111]/90 backdrop-blur-sm">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    {group.label}
                  </span>
                </div>

                {group.items.map((item, index) => {
                  const isLast = index === group.items.length - 1;
                  const isFocused = focusedId === item.id;
                  return (
                    <div
                      key={item.id}
                      data-activity-id={item.id}
                    >
                      <ActivityItem
                        item={item}
                        isLast={isLast}
                        mentionNames={mentionNames}
                        currentUserId={currentUserId}
                        tabIndex={
                          // roving tabindex: first item is 0 if none focused,
                          // else the focused item is 0
                          focusedId === null
                            ? index === 0 && group === groups[0]
                              ? 0
                              : -1
                            : isFocused
                            ? 0
                            : -1
                        }
                        onDeleted={handleDeleted}
                        onEdited={handleEdited}
                      />
                    </div>
                  );
                })}
              </div>
            ))}

            {/* T11: Show more button */}
            {nextCursor && hasPaginationContext && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  aria-label="Load more activities"
                  className="px-6 h-9 rounded-xl border border-border/50 dark:border-white/10 text-xs font-bold text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/5 transition-all active:scale-95 disabled:opacity-60"
                >
                  {loadingMore ? "Loading…" : "Show more"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Preserve exact AddActivityModal usage (do not change props shape) */}
      <AddActivityModal
        isOpen={isModalOpen}
        onClose={closeModal}
        parentKind={parentKind}
        parentId={parentId}
        onSuccess={() => handleActivityAdded()}
      />
    </div>
  );
};

export const ActivityTimeline = React.memo(ActivityTimelineInner);
