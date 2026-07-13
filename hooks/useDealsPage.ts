"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { listDeals } from "@/lib/deal/api";
import type { Deal } from "@/lib/deal/types";

interface Filters {
  q?: string;
  stage_id?: string;
  pipeline_id?: string;
  owner_user_id?: string;
  priority?: string;
  source?: string;
  tag?: string;
  close_date_from?: string;
  close_date_to?: string;
  won_from?: string;
  won_to?: string;
}

/**
 * Numbered-page pagination for the deals list (the project standard — pages,
 * not load-more; mirrors useLeadsPage). Fetches one page at a time via `offset`
 * and REPLACES the rows. Any filter change resets to page 1.
 */
export function useDealsPage(filters: Filters, pageSize: number) {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const filtersKey = JSON.stringify(filters);

  // Reset to page 1 whenever the filter set changes (render-time guard rather
  // than an effect, to avoid a double fetch).
  const [prevKey, setPrevKey] = useState(filtersKey);
  if (filtersKey !== prevKey) {
    setPrevKey(filtersKey);
    setPage(1);
  }

  const fetchPage = useCallback(
    async (targetPage: number) => {
      setLoading(true);
      try {
        const res = await listDeals({
          ...filters,
          offset: (targetPage - 1) * pageSize,
          limit: pageSize,
        });
        setDeals(res.items);
        setTotal(res.total);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load deals");
      } finally {
        setLoading(false);
      }
    },
    // Keyed on filtersKey (a stable JSON string) rather than the `filters`
    // object, so a new object identity with unchanged values doesn't refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtersKey, pageSize]
  );

  useEffect(() => {
    fetchPage(page);
  }, [fetchPage, page]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return {
    deals,
    total,
    page,
    totalPages,
    loading,
    setPage,
    refetch: () => fetchPage(page),
  };
}
