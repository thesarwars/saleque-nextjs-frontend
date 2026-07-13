"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { listLeads } from "@/lib/lead/api";
import type { LeadSort } from "@/lib/lead/api";
import type { Lead } from "@/lib/lead/types";

interface Filters {
  status?: string;
  source?: string;
  q?: string;
  sort?: LeadSort;
  createdFrom?: string;
  createdTo?: string;
}

export function useLeadsPagination(filters: Filters, pageSize: number) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const cursorRef = useRef<string | null>(null);
  cursorRef.current = nextCursor;

  const filtersKey = JSON.stringify(filters);

  const fetchFirst = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listLeads({ ...filters, limit: pageSize });
      setLeads(res.items);
      setTotal(res.total);
      setNextCursor(res.nextCursor);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, pageSize]);

  useEffect(() => {
    fetchFirst();
  }, [fetchFirst]);

  // Re-fetch when a lead is created anywhere (AddLeadModal dispatches "data-refresh").
  useEffect(() => {
    const handler = () => fetchFirst();
    window.addEventListener("data-refresh", handler);
    return () => window.removeEventListener("data-refresh", handler);
  }, [fetchFirst]);

  const loadMore = useCallback(async () => {
    const cursor = cursorRef.current;
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await listLeads({ ...filters, cursor, limit: pageSize });
      setLeads((prev) => [...prev, ...res.items]);
      setNextCursor(res.nextCursor);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load more leads");
    } finally {
      setLoadingMore(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, pageSize, loadingMore]);

  return {
    leads,
    total,
    hasMore: !!nextCursor,
    loading,
    loadingMore,
    refetch: fetchFirst,
    loadMore,
  };
}
