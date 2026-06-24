"use client";

import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAsyncData } from "@/hooks/useAsyncData";
import {
  listTrash,
  restoreTrashItem,
  hardDeleteTrashItem,
} from "@/lib/trash/api";
import type { TrashKind } from "@/lib/trash/types";
import type { TrashedItem, TrashItemType } from "@/lib/trash/types";
import TrashHeader from "./TrashHeader";
import TrashItemCard from "./TrashItemCard";
import TrashEmptyState from "./TrashEmptyState";

type FilterType = "all" | TrashItemType;

// ---- Skeleton loading state ----

function TrashSkeleton() {
  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin" aria-busy="true" aria-label="Loading trash items">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 px-4 py-3 border-b border-border/40 animate-pulse"
        >
          <div className="w-4 h-4 rounded bg-muted/60 shrink-0" />
          <div className="w-8 h-8 rounded-lg bg-muted/60 shrink-0" />
          <div className="flex-1 space-y-2 min-w-0">
            <div className="h-3 bg-muted/60 rounded w-2/5" />
            <div className="h-2.5 bg-muted/40 rounded w-1/3" />
          </div>
          <div className="hidden sm:block space-y-1.5">
            <div className="h-2.5 bg-muted/60 rounded w-16" />
            <div className="h-2 bg-muted/40 rounded w-12" />
          </div>
          <div className="flex gap-1">
            <div className="w-8 h-8 rounded-lg bg-muted/40" />
            <div className="w-8 h-8 rounded-lg bg-muted/40" />
          </div>
        </div>
      ))}
    </div>
  );
}

export const TrashView = () => {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  // Build the fetch query from the active filter tab.
  const query = useMemo(
    () => ({
      kind: activeFilter === "all" ? undefined : (activeFilter as TrashKind),
      limit: 100,
      offset: 0,
    }),
    [activeFilter]
  );

  const { data, loading, refetch } = useAsyncData(
    () => listTrash(query),
    JSON.stringify(query),
    (err) => {
      const msg = err instanceof Error ? err.message : "Failed to load trash";
      toast.error(msg);
    }
  );

  const items: TrashedItem[] = useMemo(() => data?.items ?? [], [data]);

  // Counts for filter tabs — computed from all items returned for the current filter.
  // When "all" is active the backend returns everything; individual kind counts are
  // computed client-side from the flat list. When a specific kind is active the
  // backend already filters, so only that count is relevant.
  const counts = useMemo<Record<FilterType, number>>(() => {
    const base = items;
    return {
      all: base.length,
      lead: base.filter((i) => i.type === "lead").length,
      deal: base.filter((i) => i.type === "deal").length,
      task: base.filter((i) => i.type === "task").length,
      account: base.filter((i) => i.type === "account").length,
      activity: base.filter((i) => i.type === "activity").length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.deletedBy.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const handleSelect = (id: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleRestore = async (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    try {
      await restoreTrashItem(item.type as TrashKind, id);
      toast.success(`${item.name} restored successfully`);
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      refetch();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Restore failed";
      toast.error(msg);
    }
  };

  const handleDelete = async (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    try {
      await hardDeleteTrashItem(item.type as TrashKind, id);
      toast.success(`${item.name} permanently deleted`);
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      refetch();
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 403) {
        toast.error("Only admins can permanently delete");
      } else {
        const msg = err instanceof Error ? err.message : "Delete failed";
        toast.error(msg);
      }
    }
  };

  const handleRestoreSelected = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const itemMap = new Map(items.map((i) => [i.id, i]));
    const results = await Promise.allSettled(
      ids.map((id) => {
        const item = itemMap.get(id);
        return item ? restoreTrashItem(item.type as TrashKind, id) : Promise.reject(new Error("Not found"));
      })
    );
    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;
    if (succeeded > 0) toast.success(`${succeeded} item${succeeded > 1 ? "s" : ""} restored`);
    if (failed > 0) toast.error(`${failed} item${failed > 1 ? "s" : ""} failed to restore`);
    setSelected(new Set());
    refetch();
  };

  const handleDeleteSelected = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const itemMap = new Map(items.map((i) => [i.id, i]));
    const results = await Promise.allSettled(
      ids.map((id) => {
        const item = itemMap.get(id);
        return item ? hardDeleteTrashItem(item.type as TrashKind, id) : Promise.reject(new Error("Not found"));
      })
    );
    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected");
    if (succeeded > 0) toast.success(`${succeeded} item${succeeded > 1 ? "s" : ""} permanently deleted`);
    const hasPermissionError = failed.some(
      (r) => r.status === "rejected" && (r.reason as { status?: number })?.status === 403
    );
    if (hasPermissionError) {
      toast.error("Only admins can permanently delete");
    } else if (failed.length > 0) {
      toast.error(`${failed.length} item${failed.length > 1 ? "s" : ""} failed to delete`);
    }
    setSelected(new Set());
    refetch();
  };

  const handleEmptyTrash = async () => {
    const all = filteredItems;
    if (all.length === 0) return;
    const results = await Promise.allSettled(
      all.map((item) => hardDeleteTrashItem(item.type as TrashKind, item.id))
    );
    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected");
    if (succeeded > 0) toast.success(`${succeeded} item${succeeded > 1 ? "s" : ""} permanently deleted`);
    const hasPermissionError = failed.some(
      (r) => r.status === "rejected" && (r.reason as { status?: number })?.status === 403
    );
    if (hasPermissionError) {
      toast.error("Only admins can permanently delete");
    } else if (failed.length > 0) {
      toast.error(`${failed.length} item${failed.length > 1 ? "s" : ""} failed to delete`);
    }
    setSelected(new Set());
    refetch();
  };

  const isFiltered = activeFilter !== "all" || searchQuery.trim() !== "";

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm transition-all">
      <TrashHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        counts={counts}
        selectedCount={selected.size}
        totalCount={items.length}
        onRestoreSelected={handleRestoreSelected}
        onDeleteSelected={handleDeleteSelected}
        onEmptyTrash={handleEmptyTrash}
      />

      {loading ? (
        <TrashSkeleton />
      ) : (
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {filteredItems.length === 0 ? (
            <TrashEmptyState isFiltered={isFiltered} />
          ) : (
            filteredItems.map((item) => (
              <TrashItemCard
                key={item.id}
                item={item}
                isSelected={selected.has(item.id)}
                onSelect={handleSelect}
                onRestore={handleRestore}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default TrashView;
