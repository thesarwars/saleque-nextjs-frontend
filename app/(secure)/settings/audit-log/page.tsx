"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import { toast } from "sonner";
import { Can } from "@/components/shared/Can";
import { useAsyncData } from "@/hooks/useAsyncData";
import { listAuditLog, exportAuditLogCsv } from "@/lib/audit-log/api";
import type { AuditLogEntry, ListAuditLogParams } from "@/lib/audit-log/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DownloadIcon from "@/public/assets/saleque-icons/Download";
import SearchIcon from "@/public/assets/saleque-icons/Search";

// ── helpers ────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function shortId(id: string | null): string {
  if (!id) return "system";
  // show first 8 chars so the table stays readable
  return id.length > 8 ? `${id.slice(0, 8)}…` : id;
}

// ── skeleton ───────────────────────────────────────────────────────────────

function TableSkeleton() {
  return (
    <div className="flex flex-col gap-2 mt-4" aria-busy="true" aria-label="Loading audit log">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="h-12 rounded-xl bg-muted/40 dark:bg-white/5 animate-pulse"
        />
      ))}
    </div>
  );
}

// ── empty state ────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground dark:text-gray-500">
      <span className="text-4xl select-none">📋</span>
      <p className="text-sm font-medium">No audit log entries found</p>
      <p className="text-xs">Try adjusting your filters or date range.</p>
    </div>
  );
}

// ── table ──────────────────────────────────────────────────────────────────

const HEADERS = ["Time", "Event", "Target", "Actor", "IP"];

function AuditTable({ entries }: { entries: AuditLogEntry[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/50 dark:border-white/10">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border/50 dark:border-white/10 bg-muted/30 dark:bg-white/5">
            {HEADERS.map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left font-semibold text-xs text-muted-foreground dark:text-gray-400 uppercase tracking-wider whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, idx) => (
            <tr
              key={entry.id}
              className={
                idx % 2 === 0
                  ? "bg-white dark:bg-transparent"
                  : "bg-muted/20 dark:bg-white/[0.02]"
              }
            >
              <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground dark:text-gray-400 font-mono">
                {formatDate(entry.createdAt)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 px-2 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300">
                  {entry.eventKind}
                </span>
              </td>
              <td className="px-4 py-3 text-xs text-foreground dark:text-gray-300">
                {entry.targetKind ? (
                  <span>
                    <span className="font-medium">{entry.targetKind}</span>
                    {entry.targetId && (
                      <span className="text-muted-foreground dark:text-gray-500 font-mono ml-1">
                        {shortId(entry.targetId)}
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-muted-foreground dark:text-gray-500">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-xs font-mono text-foreground dark:text-gray-300 whitespace-nowrap">
                {shortId(entry.actorUserId)}
              </td>
              <td className="px-4 py-3 text-xs font-mono text-muted-foreground dark:text-gray-500 whitespace-nowrap">
                {entry.actorIp ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── main page ──────────────────────────────────────────────────────────────

function AuditLogContent() {
  const [filters, setFilters] = useState<Omit<ListAuditLogParams, "cursor" | "limit">>({});
  const [pendingFilters, setPendingFilters] = useState({
    eventKind: "",
    dateFrom: "",
    dateTo: "",
    actorUserId: "",
  });

  // Extra pages appended via "Load more"
  const [extraEntries, setExtraEntries] = useState<AuditLogEntry[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Key encodes all active filter values so useAsyncData refetches on change
  const filterKey = useMemo(() => JSON.stringify(filters), [filters]);

  const { data, loading } = useAsyncData(
    () => listAuditLog({ ...filters, limit: 50 }),
    filterKey,
    (err) => toast.error(String(err))
  );

  // Reset extra entries whenever filters change
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setExtraEntries([]);
    setNextCursor(null);
  }

  // useAsyncData refetches the first page on workspace switch (same filters), but
  // the appended "Load more" pages belong to the previous workspace. Reset them so
  // the first-page cursor re-syncs against the new workspace's data.
  useEffect(() => {
    const reset = () => {
      setExtraEntries([]);
      setNextCursor(null);
      setSyncedCursor(null);
    };
    window.addEventListener("workspace-switched", reset);
    window.addEventListener("data-refresh", reset);
    return () => {
      window.removeEventListener("workspace-switched", reset);
      window.removeEventListener("data-refresh", reset);
    };
  }, []);

  // Sync nextCursor from the first page result
  const firstPageCursor = data?.nextCursor ?? null;
  const [syncedCursor, setSyncedCursor] = useState<string | null>(null);
  if (firstPageCursor !== syncedCursor && extraEntries.length === 0) {
    setSyncedCursor(firstPageCursor);
    setNextCursor(firstPageCursor);
  }

  const allEntries = useMemo(
    () => [...(data?.items ?? []), ...extraEntries],
    [data?.items, extraEntries]
  );

  const handleApplyFilters = useCallback(() => {
    setFilters({
      eventKind: pendingFilters.eventKind.trim() || undefined,
      dateFrom: pendingFilters.dateFrom || undefined,
      dateTo: pendingFilters.dateTo || undefined,
      actorUserId: pendingFilters.actorUserId.trim() || undefined,
    });
  }, [pendingFilters]);

  const handleClearFilters = useCallback(() => {
    setPendingFilters({ eventKind: "", dateFrom: "", dateTo: "", actorUserId: "" });
    setFilters({});
  }, []);

  const handleLoadMore = useCallback(async () => {
    if (!nextCursor) return;
    setLoadingMore(true);
    try {
      const result = await listAuditLog({ ...filters, cursor: nextCursor, limit: 50 });
      setExtraEntries((prev) => [...prev, ...result.items]);
      setNextCursor(result.nextCursor);
      setSyncedCursor(result.nextCursor);
    } catch (err) {
      toast.error(String(err));
    } finally {
      setLoadingMore(false);
    }
  }, [filters, nextCursor]);

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      await exportAuditLogCsv(filters);
    } catch (err) {
      toast.error(String(err));
    } finally {
      setExporting(false);
    }
  }, [filters]);

  const total = data?.total ?? 0;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Page heading */}
      <div className="flex flex-col gap-1">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white tracking-tight">
          Audit Log
        </h2>
        <p className="text-sm text-muted-foreground dark:text-gray-400">
          Track all administrative actions performed in this organization.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 p-4 rounded-xl bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Event kind */}
          <div className="relative">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground dark:text-gray-500">
              <SearchIcon width={15} height={15} color="currentColor" />
            </div>
            <Input
              placeholder="Event kind (e.g. deal.created)"
              value={pendingFilters.eventKind}
              onChange={(e) =>
                setPendingFilters((p) => ({ ...p, eventKind: e.target.value }))
              }
              className="pl-9 h-10 bg-transparent border-border/50 dark:border-white/10 text-sm rounded-xl"
            />
          </div>

          {/* Actor user ID */}
          <Input
            placeholder="Actor user ID"
            value={pendingFilters.actorUserId}
            onChange={(e) =>
              setPendingFilters((p) => ({ ...p, actorUserId: e.target.value }))
            }
            className="h-10 bg-transparent border-border/50 dark:border-white/10 text-sm rounded-xl"
          />

          {/* Date from */}
          <Input
            type="date"
            placeholder="From date"
            value={pendingFilters.dateFrom}
            onChange={(e) =>
              setPendingFilters((p) => ({ ...p, dateFrom: e.target.value }))
            }
            className="h-10 bg-transparent border-border/50 dark:border-white/10 text-sm rounded-xl"
          />

          {/* Date to */}
          <Input
            type="date"
            placeholder="To date"
            value={pendingFilters.dateTo}
            onChange={(e) =>
              setPendingFilters((p) => ({ ...p, dateTo: e.target.value }))
            }
            className="h-10 bg-transparent border-border/50 dark:border-white/10 text-sm rounded-xl"
          />
        </div>

        {/* Filter action buttons */}
        <div className="flex items-center gap-2 justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearFilters}
            className="h-9 px-4 rounded-xl border-border/50 dark:border-white/10 text-sm text-muted-foreground hover:text-foreground dark:hover:text-white"
          >
            Clear
          </Button>
          <Button
            size="sm"
            onClick={handleApplyFilters}
            className="h-9 px-5 rounded-xl bg-[#f8a982] hover:bg-[#f8a982]/90 text-black font-semibold shadow-md shadow-[#f8a982]/20"
          >
            Apply
          </Button>
        </div>
      </div>

      {/* Toolbar: total count + export */}
      <div className="flex items-center justify-between gap-4">
        {!loading && (
          <p className="text-xs text-muted-foreground dark:text-gray-500">
            {total > 0 ? `${total.toLocaleString()} total entries` : "No entries"}
          </p>
        )}

        <div className="ml-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={exporting}
            className="group h-9 px-4 rounded-xl border-border/50 dark:border-white/10 bg-white dark:bg-[#111111] hover:bg-muted/50 text-sm text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-white gap-2 transition-all font-medium"
          >
            <DownloadIcon width={16} height={16} color="currentColor" />
            {exporting ? "Exporting…" : "Export CSV"}
          </Button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <TableSkeleton />
      ) : allEntries.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <AuditTable entries={allEntries} />

          {/* Load more */}
          {nextCursor && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="h-9 px-6 rounded-xl border-border/50 dark:border-white/10 bg-white dark:bg-[#111111] text-sm text-muted-foreground hover:text-foreground dark:hover:text-white transition-all"
              >
                {loadingMore ? "Loading…" : "Load more"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── page export ────────────────────────────────────────────────────────────

export default function AuditLogPage() {
  return (
    <Can
      perm="read:audit_log:org"
      fallback={
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="p-3 rounded-xl bg-muted/40 dark:bg-white/5 border border-border/50 dark:border-white/10">
            <span className="text-3xl select-none">🔒</span>
          </div>
          <div>
            <p className="font-semibold text-foreground dark:text-white">
              Access restricted
            </p>
            <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
              You need administrator or owner permissions to view the audit log.
            </p>
          </div>
        </div>
      }
    >
      <AuditLogContent />
    </Can>
  );
}
