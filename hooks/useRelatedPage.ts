"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * Numbered-page pagination for detail-page related lists (contacts, deals,
 * tasks, notes, emails, attachments, timeline) — the project list standard.
 *
 * Same contract as the list-view page hooks (useLeadsPage etc.), but generic
 * over the fetcher, since each related list calls a different endpoint. Fetches
 * one page by `offset` and REPLACES the rows rather than accumulating them.
 *
 * `depsKey` identifies the record/filters being listed; when it changes the
 * hook resets to page 1. Pass a stable string (e.g. the parent id).
 */
export function useRelatedPage<T>(
  fetchPage: (offset: number, limit: number) => Promise<{ items: T[]; total: number }>,
  pageSize: number,
  depsKey: string,
  errorMessage = "Failed to load"
) {
  const [items, setItems] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadTick, setReloadTick] = useState(0);

  // Call sites define the fetcher inline, so its identity changes every render.
  // Hold it in a ref so it can't retrigger the effect.
  const fetchRef = useRef(fetchPage);
  fetchRef.current = fetchPage;

  const [prevKey, setPrevKey] = useState(depsKey);
  if (depsKey !== prevKey) {
    setPrevKey(depsKey);
    setPage(1);
  }

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchRef
      .current((page - 1) * pageSize, pageSize)
      .then((res) => {
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        toast.error(err instanceof Error ? err.message : errorMessage);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, pageSize, depsKey, reloadTick, errorMessage]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const refetch = useCallback(() => setReloadTick((t) => t + 1), []);

  return { items, total, page, totalPages, loading, setPage, refetch };
}
