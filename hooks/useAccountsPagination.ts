"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { listAccounts } from "@/lib/account/api";
import type { Account } from "@/lib/account/types";

interface Filters {
  status?: string;
  industry?: string;
  segment?: string;
  q?: string;
  sort?: "updated_at" | "name" | "last_activity";
}

/**
 * Cursor-based "load more" pagination for the accounts list/grid, mirroring
 * useLeadsPagination.ts. Also refreshes page 1 when an account is
 * created/imported elsewhere (the layout's "Add Account" modal dispatches
 * `data-refresh`) or the workspace switches — matching the refresh behaviour
 * the previous useAsyncData-based list relied on.
 */
export function useAccountsPagination(filters: Filters, pageSize: number) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [total, setTotal] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const filtersKey = JSON.stringify(filters);

  const fetchFirst = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listAccounts({ ...filters, limit: pageSize });
      setAccounts(res.items);
      setTotal(res.total);
      setNextCursor(res.nextCursor);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load accounts");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, pageSize]);

  useEffect(() => {
    // fetchFirst is async; setState is called only inside its await continuation,
    // never synchronously in the effect body.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchFirst();
  }, [fetchFirst]);

  useEffect(() => {
    const onRefresh = () => fetchFirst();
    window.addEventListener("data-refresh", onRefresh);
    window.addEventListener("workspace-switched", onRefresh);
    return () => {
      window.removeEventListener("data-refresh", onRefresh);
      window.removeEventListener("workspace-switched", onRefresh);
    };
  }, [fetchFirst]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await listAccounts({ ...filters, cursor: nextCursor, limit: pageSize });
      setAccounts((prev) => [...prev, ...res.items]);
      setNextCursor(res.nextCursor);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load more accounts");
    } finally {
      setLoadingMore(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, pageSize, loadingMore, nextCursor]);

  return {
    accounts,
    total,
    hasMore: !!nextCursor,
    loading,
    loadingMore,
    refetch: fetchFirst,
    loadMore,
  };
}
